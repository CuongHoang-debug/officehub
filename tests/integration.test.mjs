import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'officehub-int-'));
process.env.OFFICEHUB_DATA = tmpDir;
process.env.NODE_ENV = 'test';

let server;
let baseUrl;

async function jsonReq(p, { method, body, cookie } = {}) {
  const res = await fetch(baseUrl + p, {
    method: method || (body ? 'POST' : 'GET'),
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const setCookie = res.headers.get('set-cookie');
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data, cookie: setCookie ? setCookie.split(';')[0] : cookie };
}

async function loginAs(prefix) {
  const res = await jsonReq('/api/login', {
    body: { email: `${prefix}@officehub.local`, password: 'OfficeHub123!' },
  });
  assert.equal(res.status, 200, `Login failed for ${prefix}`);
  assert.ok(res.cookie, `Missing session cookie for ${prefix}`);
  return res.cookie;
}

before(async () => {
  const { migrate, run, hash } = await import('../db.mjs');
  migrate();

  // Seed departments, users, rooms, vehicles, drivers, categories directly into isolated tmpDir
  const deptA = Number(run("INSERT INTO departments(name) VALUES('Kỹ thuật')").lastInsertRowid);
  const deptB = Number(run("INSERT INTO departments(name) VALUES('Kinh doanh')").lastInsertRowid);
  const pw = hash('OfficeHub123!');

  const addUser = (email, name, dept, roles) =>
    Number(
      run(
        'INSERT INTO users(email,name,dept,roles,password_hash,must_change) VALUES(?,?,?,?,?,0)',
        email,
        name,
        dept,
        JSON.stringify(roles),
        pw
      ).lastInsertRowid
    );

  addUser('admin@officehub.local', 'Admin', deptA, ['SYS_ADMIN']);
  addUser('bod@officehub.local', 'Giám đốc', deptA, ['BOD']);
  addUser('manager@officehub.local', 'Trưởng phòng KT', deptA, ['DEPT_MGR']);
  addUser('office@officehub.local', 'Hành chính', deptA, ['OFFICE_ADMIN']);
  addUser('reviewer@officehub.local', 'Đánh giá', deptA, ['IDEA_REVIEWER']);
  addUser('employee@officehub.local', 'Nhân viên KT', deptA, ['EMPLOYEE']);
  addUser('sales@officehub.local', 'Nhân viên KD', deptB, ['EMPLOYEE']);
  const driverUserId = addUser('driver@officehub.local', 'Tài xế A', deptA, ['DRIVER']);

  run("INSERT INTO rooms(name,location,seats,equipment,vip) VALUES('Phòng A','Tầng 2',10,'TV',0)");
  run("INSERT INTO rooms(name,location,seats,equipment,vip) VALUES('Phòng VIP','Tầng 5',20,'Projector',1)");
  run("INSERT INTO vehicles(plate,model,seats) VALUES('30A-12345','Innova',7)");
  run('INSERT INTO drivers(name,user_id) VALUES(?,?)', 'Tài xế A', driverUserId);
  run("INSERT INTO categories(name) VALUES('Quy trình')");

  const { app } = await import('../server.mjs');
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
  const { db } = await import('../db.mjs');
  db.close();
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

test('Auth: chặn truy cập chưa đăng nhập và sai mật khẩu', async () => {
  const unauth = await jsonReq('/api/data');
  assert.equal(unauth.status, 401);

  const bad = await jsonReq('/api/login', {
    body: { email: 'employee@officehub.local', password: 'WrongPassword!' },
  });
  assert.equal(bad.status, 401);
});

test('Tasks RBAC: chặn nhân viên tạo việc, chặn giao chéo phòng ban, tự đưa về IN_REVIEW', async () => {
  const empCookie = await loginAs('employee');
  const mgrCookie = await loginAs('manager');
  const bodCookie = await loginAs('bod');

  const empData = await jsonReq('/api/data', { cookie: empCookie });
  const empUser = empData.data.users.find((u) => u.name === 'Nhân viên KT');
  const salesUser = empData.data.users.find((u) => u.name === 'Nhân viên KD');

  // Employee cannot create task
  const forbidCreate = await jsonReq('/api/tasks', {
    cookie: empCookie,
    body: { title: 'Việc trái phép', assignee: empUser.id },
  });
  assert.equal(forbidCreate.status, 403);

  // DEPT_MGR cannot assign outside own department
  const crossDept = await jsonReq('/api/tasks', {
    cookie: mgrCookie,
    body: { title: 'Việc chéo phòng', assignee: salesUser.id },
  });
  assert.equal(crossDept.status, 403);

  // DEPT_MGR creates task in same department with checklist
  const okCreate = await jsonReq('/api/tasks', {
    cookie: mgrCookie,
    body: {
      title: 'Kiểm thử API',
      assignee: empUser.id,
      checklist: ['Bước 1', 'Bước 2'],
    },
  });
  assert.equal(okCreate.status, 200);

  const listRes = await jsonReq('/api/data', { cookie: empCookie });
  const task = listRes.data.tasks.find((t) => t.title === 'Kiểm thử API');
  assert.ok(task);

  // Employee tries to set DONE -> becomes IN_REVIEW because task_require_review=true
  const empDone = await jsonReq(`/api/tasks/${task.id}`, {
    method: 'PATCH',
    cookie: empCookie,
    body: { status: 'DONE', checklist: [{ id: task.checklist[0].id, done: true }] },
  });
  assert.equal(empDone.status, 200);

  const afterEmp = await jsonReq('/api/data', { cookie: empCookie });
  const updated = afterEmp.data.tasks.find((t) => t.id === task.id);
  assert.equal(updated.status, 'IN_REVIEW');
  assert.equal(updated.progress, 50);

  // BOD approves to DONE
  const bodDone = await jsonReq(`/api/tasks/${task.id}`, {
    method: 'PATCH',
    cookie: bodCookie,
    body: { status: 'DONE' },
  });
  assert.equal(bodDone.status, 200);
});

test('Rooms: chống trùng lịch và ẩn tiêu đề họp kín với người ngoài', async () => {
  const empCookie = await loginAs('employee');
  const salesCookie = await loginAs('sales');
  const bodCookie = await loginAs('bod');

  const d = await jsonReq('/api/data', { cookie: empCookie });
  const normalRoom = d.data.rooms.find((r) => !r.vip);

  const start = new Date(Date.now() + 86400000).toISOString().slice(0, 16);
  const end = new Date(Date.now() + 86400000 + 3600000).toISOString().slice(0, 16);

  const m1 = await jsonReq('/api/meetings', {
    cookie: empCookie,
    body: { title: 'Họp mật', room: normalRoom.id, start, end, private: true },
  });
  assert.equal(m1.status, 200);

  // Overlapping booking must return 409
  const conflict = await jsonReq('/api/meetings', {
    cookie: salesCookie,
    body: { title: 'Họp đè giờ', room: normalRoom.id, start, end },
  });
  assert.equal(conflict.status, 409);

  // Outsider sees masked title; BOD sees real title
  const salesView = await jsonReq('/api/data', { cookie: salesCookie });
  assert.equal(salesView.data.meetings[0].title, 'Phòng đang bận');

  const bodView = await jsonReq('/api/data', { cookie: bodCookie });
  assert.equal(bodView.data.meetings[0].title, 'Họp mật');
});

test('Vehicles: luồng duyệt 2 cấp, chống trùng lịch có buffer và tài xế hoàn tất', async () => {
  const empCookie = await loginAs('employee');
  const mgrCookie = await loginAs('manager');
  const officeCookie = await loginAs('office');
  const driverCookie = await loginAs('driver');

  const start = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 16);
  const end = new Date(Date.now() + 2 * 86400000 + 7200000).toISOString().slice(0, 16);

  const create = await jsonReq('/api/trips', {
    cookie: empCookie,
    body: { purpose: 'Gặp khách hàng', start, end, count: 3, passengers: 'A, B, C' },
  });
  assert.equal(create.status, 200);

  let dataRes = await jsonReq('/api/data', { cookie: empCookie });
  const trip = dataRes.data.trips.find((t) => t.purpose === 'Gặp khách hàng');
  assert.equal(trip.status, 'PENDING_MANAGER');

  // Employee cannot self-approve
  const selfApp = await jsonReq(`/api/trips/${trip.id}/action`, {
    cookie: empCookie,
    body: { action: 'APPROVE' },
  });
  assert.equal(selfApp.status, 403);

  // Manager approves -> PENDING_OFFICE
  const mgrApp = await jsonReq(`/api/trips/${trip.id}/action`, {
    cookie: mgrCookie,
    body: { action: 'APPROVE' },
  });
  assert.equal(mgrApp.status, 200);

  // Office assigns vehicle & driver -> ASSIGNED
  const vehicle = dataRes.data.vehicles[0];
  const driver = dataRes.data.drivers[0];
  const assign = await jsonReq(`/api/trips/${trip.id}/action`, {
    cookie: officeCookie,
    body: { action: 'ASSIGN', vehicle: vehicle.id, driver: driver.id },
  });
  assert.equal(assign.status, 200);

  // Second trip within 15-minute buffer -> 409 on ASSIGN
  const overlapStart = new Date(Date.now() + 2 * 86400000 + 7200000 + 5 * 60000).toISOString().slice(0, 16);
  const overlapEnd = new Date(Date.now() + 2 * 86400000 + 10800000).toISOString().slice(0, 16);
  await jsonReq('/api/trips', {
    cookie: empCookie,
    body: { purpose: 'Chuyến sát giờ', start: overlapStart, end: overlapEnd, count: 2 },
  });
  const d2 = await jsonReq('/api/data', { cookie: officeCookie });
  const trip2 = d2.data.trips.find((t) => t.purpose === 'Chuyến sát giờ');
  await jsonReq(`/api/trips/${trip2.id}/action`, { cookie: mgrCookie, body: { action: 'APPROVE' } });
  const conflictAssign = await jsonReq(`/api/trips/${trip2.id}/action`, {
    cookie: officeCookie,
    body: { action: 'ASSIGN', vehicle: vehicle.id, driver: driver.id },
  });
  assert.equal(conflictAssign.status, 409);

  // Driver completes first trip
  const complete = await jsonReq(`/api/trips/${trip.id}/action`, {
    cookie: driverCookie,
    body: { action: 'COMPLETE' },
  });
  assert.equal(complete.status, 200);
});

test('Ideas & Attachments: ẩn danh, chuyển ý tưởng thành công việc và tải tệp đính kèm', async () => {
  const empCookie = await loginAs('employee');
  const reviewerCookie = await loginAs('reviewer');
  const bodCookie = await loginAs('bod');

  const d = await jsonReq('/api/data', { cookie: empCookie });
  const cat = d.data.categories[0];
  const empUser = d.data.users.find((u) => u.name === 'Nhân viên KT');

  const createIdea = await jsonReq('/api/ideas', {
    cookie: empCookie,
    body: { title: 'Tự động hóa báo cáo', description: 'Giảm nhập tay', category: cat.id, anonymous: true },
  });
  assert.equal(createIdea.status, 200);

  const revData = await jsonReq('/api/data', { cookie: reviewerCookie });
  const idea = revData.data.ideas.find((i) => i.title === 'Tự động hóa báo cáo');
  assert.ok(idea);

  // Upload attachment to idea
  const contentB64 = Buffer.from('Hello OfficeHub attachment').toString('base64');
  const up = await jsonReq('/api/attachments', {
    cookie: empCookie,
    body: {
      entity_type: 'idea',
      entity_id: idea.id,
      filename: 'spec.txt',
      mime: 'text/plain',
      content_base64: contentB64,
    },
  });
  assert.equal(up.status, 200);

  const afterUp = await jsonReq('/api/data', { cookie: reviewerCookie });
  const att = afterUp.data.attachments.find((a) => a.entity_id === idea.id && a.filename === 'spec.txt');
  assert.ok(att);

  const dl = await fetch(`${baseUrl}/api/attachments/${att.id}`, {
    headers: { Cookie: reviewerCookie },
  });
  assert.equal(dl.status, 200);
  assert.equal(await dl.text(), 'Hello OfficeHub attachment');

  // Reviewer approves idea, then converts idea to task -> idea becomes IMPLEMENTING
  const appIdea = await jsonReq(`/api/ideas/${idea.id}/action`, {
    cookie: reviewerCookie,
    body: { action: 'APPROVED', feedback: 'Khả thi' },
  });
  assert.equal(appIdea.status, 200);

  const conv = await jsonReq('/api/tasks', {
    cookie: bodCookie,
    body: { title: 'Triển khai: Tự động hóa báo cáo', assignee: empUser.id, idea: idea.id },
  });
  assert.equal(conv.status, 200);

  const afterConv = await jsonReq('/api/data', { cookie: reviewerCookie });
  const updatedIdea = afterConv.data.ideas.find((i) => i.id === idea.id);
  assert.equal(updatedIdea.status, 'IMPLEMENTING');
});

test('Preferences: lưu font chữ, cỡ chữ và giao diện cố định theo từng tài khoản', async () => {
  const empCookie = await loginAs('employee');
  const mgrCookie = await loginAs('manager');

  const save = await jsonReq('/api/preferences', {
    method: 'PATCH',
    cookie: empCookie,
    body: { fontFamily: 'be-vietnam', fontScale: 18, theme: 'dark' },
  });
  assert.equal(save.status, 200);
  assert.equal(save.data.preferences.fontFamily, 'be-vietnam');
  assert.equal(save.data.preferences.fontScale, 18);

  // Re-login as employee -> preferences persist
  const empReloginCookie = await loginAs('employee');
  const empMe = await jsonReq('/api/me', { cookie: empReloginCookie });
  assert.equal(empMe.data.preferences.fontFamily, 'be-vietnam');
  assert.equal(empMe.data.preferences.fontScale, 18);
  assert.equal(empMe.data.preferences.theme, 'dark');

  // Manager's preferences remain untouched
  const mgrMe = await jsonReq('/api/me', { cookie: mgrCookie });
  assert.deepEqual(mgrMe.data.preferences, {});
});
