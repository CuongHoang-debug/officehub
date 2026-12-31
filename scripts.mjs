import {db,run,get,migrate,hash,dataDir} from './db.mjs';
import fs from 'node:fs';import path from 'node:path';
import {createHash,randomBytes,createCipheriv,createDecipheriv,scryptSync} from 'node:crypto';
const command=process.argv[2];migrate();
if(command==='seed'){
 if(get('SELECT count(*) n FROM users').n){console.log('Đã có dữ liệu mẫu');process.exit()}
 const deps=['Ban giám đốc','Kinh doanh','Vận hành','Công nghệ'];deps.forEach(n=>run('INSERT INTO departments(name) VALUES(?)',n));
 const users=[['admin','Phạm Huy Hoàng',3,['SYS_ADMIN']],['bod','Nguyễn Đức Minh',1,['BOD']],['manager','Lê Thị Thu Hà',2,['DEPT_MGR','EMPLOYEE']],['office','Vũ Thị Lan Anh',3,['OFFICE_ADMIN','EMPLOYEE']],['reviewer','Đặng Quang Huy',4,['IDEA_REVIEWER','EMPLOYEE']],['employee','Nguyễn Minh Anh',2,['EMPLOYEE']],['tech','Trần Hoàng Nam',4,['EMPLOYEE']],['driver','Lê Văn Hùng',3,['DRIVER']],['manager2','Hoàng Tuấn Kiệt',4,['DEPT_MGR','EMPLOYEE']]];
 for(const [email,name,dept,roles] of users)run('INSERT INTO users(email,name,dept,roles,password_hash,must_change) VALUES(?,?,?,?,?,0)',email+'@officehub.local',name,dept,JSON.stringify(roles),hash(process.env.DEMO_PASSWORD || 'OfficeHub123!'));
 run("INSERT INTO rooms(name,location,seats,equipment,vip) VALUES('Hướng Dương','Tầng 2',8,'Màn hình, bảng',0),('Ban Mai','Tầng 3',16,'Hội nghị trực tuyến',1),('Sông Xanh','Tầng 1',6,'Màn hình',0)");
 run("INSERT INTO vehicles(plate,model,seats) VALUES('51A-123.45','Toyota Innova',8),('51B-456.78','Ford Transit',16)");
 run("INSERT INTO drivers(name,user_id) VALUES('Lê Văn Hùng',8),('Phạm Quốc Bình',NULL)");
 run("INSERT INTO categories(name) VALUES('Quy trình'),('Công nghệ'),('Môi trường'),('Trải nghiệm nhân viên')");
 const isoDay=(offsetDays=0)=>new Date(Date.now()+offsetDays*86400000).toISOString().slice(0,10);
 const isoAt=(offsetDays,hh,mm)=>`${isoDay(offsetDays)}T${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')}`;
 const taskRows=[
  ['Việc 1','Mô tả việc 1',1,3,2,'IN_PROGRESS',50,isoDay(2)],
  ['Việc 2','Mô tả việc 2',1,3,2,'TODO',0,isoDay(4)],
  ['Việc 3','Mô tả việc 3',6,2,3,'IN_PROGRESS',50,isoDay(3)],
  ['Việc 4','Mô tả việc 4',7,4,9,'IN_REVIEW',100,isoDay(1)],
  ['Việc 5','Mô tả việc 5',7,4,9,'TODO',0,isoDay(-1)],
  ['Việc 6','Mô tả việc 6',6,2,3,'DONE',100,isoDay(-3)],
  ['Việc 7','Mô tả việc 7',4,3,2,'IN_PROGRESS',33,isoDay(5)],
  ['Việc 8','Mô tả việc 8',8,3,4,'TODO',0,isoDay(6)],
 ];
 for(const r of taskRows)run('INSERT INTO tasks(title,description,assignee,dept,creator,status,progress,due) VALUES(?,?,?,?,?,?,?,?)',...r);
 run("INSERT INTO checklist(task,label,done) VALUES(1,'Đầu việc 1',1),(1,'Đầu việc 2',0),(3,'Đầu việc 1',1),(3,'Đầu việc 2',0),(4,'Đầu việc 1',1),(4,'Đầu việc 2',1)");
 run("INSERT INTO comments(task,author,body) VALUES(1,2,'Bình luận mẫu 1'),(3,3,'Bình luận mẫu 2'),(4,9,'Bình luận mẫu 3')");
 const meetingRows=[
  [1,2,'Cuộc họp 1','Mô tả cuộc họp 1','[1,3,4,9]',isoAt(0,9,0),isoAt(0,10,30),0,'Ghi chú 1','APPROVED'],
  [2,3,'Cuộc họp 2','Mô tả cuộc họp 2','[2,3,6]',isoAt(0,14,0),isoAt(0,15,30),1,'Ghi chú 2','APPROVED'],
  [2,9,'Cuộc họp 3','Mô tả cuộc họp 3','[7,9]',isoAt(0,16,0),isoAt(0,17,0),0,'','PENDING'],
  [3,6,'Cuộc họp 4','Mô tả cuộc họp 4','[3,6]',isoAt(1,10,0),isoAt(1,11,30),0,'','APPROVED'],
  [1,4,'Cuộc họp 5','Mô tả cuộc họp 5','[4,8]',isoAt(2,13,30),isoAt(2,15,0),0,'','APPROVED'],
  [2,7,'Cuộc họp 6','Mô tả cuộc họp 6','[7,9]',isoAt(3,9,30),isoAt(3,11,0),0,'','REJECTED'],
 ];
 for(const m of meetingRows)run('INSERT INTO meetings(room,owner,title,description,people,start,end,private,logistics,status) VALUES(?,?,?,?,?,?,?,?,?,?)',...m);
 const tripRows=[
  [6,2,'Chuyến đi 1','Nguyễn Minh Anh, Lê Thị Thu Hà',2,isoAt(0,13,30),isoAt(0,17,0),'ASSIGNED',1,1,null],
  [3,2,'Chuyến đi 2','Lê Thị Thu Hà',2,isoAt(1,8,30),isoAt(1,11,30),'PENDING_OFFICE',null,null,null],
  [7,4,'Chuyến đi 3','Trần Hoàng Nam, Hoàng Tuấn Kiệt',2,isoAt(2,9,0),isoAt(2,12,0),'PENDING_MANAGER',null,null,null],
  [1,3,'Chuyến đi 4','Phạm Huy Hoàng, Vũ Thị Lan Anh',2,isoAt(1,14,0),isoAt(1,16,30),'PENDING_OFFICE',null,null,null],
  [6,2,'Chuyến đi 5','Nguyễn Minh Anh',1,isoAt(-2,8,0),isoAt(-2,11,30),'COMPLETED',1,1,45230],
 ];
 for(const t of tripRows)run('INSERT INTO trips(owner,dept,purpose,passengers,count,start,end,status,vehicle,driver,odo) VALUES(?,?,?,?,?,?,?,?,?,?,?)',...t);
 const ideaRows=[
  [6,2,'Ý tưởng 1','Mô tả ý tưởng 1',1,0,'SUBMITTED',''],
  [7,4,'Ý tưởng 2','Mô tả ý tưởng 2',2,0,'APPROVED','Phản hồi ý tưởng 2'],
  [3,2,'Ý tưởng 3','Mô tả ý tưởng 3',3,0,'UNDER_REVIEW','Phản hồi ý tưởng 3'],
  [4,3,'Ý tưởng 4','Mô tả ý tưởng 4',1,0,'IMPLEMENTING','Phản hồi ý tưởng 4'],
  [7,4,'Ý tưởng 5','Mô tả ý tưởng 5',4,1,'IMPLEMENTED','Phản hồi ý tưởng 5'],
 ];
 for(const i of ideaRows)run('INSERT INTO ideas(author,dept,title,description,category,anonymous,status,feedback) VALUES(?,?,?,?,?,?,?,?)',...i);
 console.log('Đã tạo 9 tài khoản và dữ liệu mẫu đầy đủ');
}
const sha=b=>createHash('sha256').update(b).digest('hex');
if(command==='backup'){
 const target=path.resolve(process.argv[3]||'backups');fs.mkdirSync(target,{recursive:true});
 const stamp=Date.now();const tmp=path.join(target,'snapshot-'+stamp+'.sqlite');
 db.exec("VACUUM INTO '"+tmp.replaceAll("'","''")+"'");
 const uploads=path.join(dataDir,'uploads');let files={};
 if(fs.existsSync(uploads))for(const f of fs.readdirSync(uploads))if(fs.statSync(path.join(uploads,f)).isFile())files[f]=fs.readFileSync(path.join(uploads,f)).toString('base64');
 let payload=Buffer.from(JSON.stringify({database:fs.readFileSync(tmp).toString('base64'),uploads:files}));fs.unlinkSync(tmp);
 if(process.env.BACKUP_ENCRYPTION_KEY){const salt=randomBytes(16),iv=randomBytes(12),c=createCipheriv('aes-256-gcm',scryptSync(process.env.BACKUP_ENCRYPTION_KEY,salt,32),iv);payload=Buffer.concat([Buffer.from('ENC1'),salt,iv,c.getAuthTag(),Buffer.concat([c.update(payload),c.final()])])}
 const out=path.join(target,'officehub-'+stamp+'.backup');fs.writeFileSync(out,payload);fs.writeFileSync(out+'.sha256',sha(payload));console.log(out);
}
if(command==='restore'){
 const file=process.argv[3];if(!file)throw Error('Cần đường dẫn bản sao lưu');let p=fs.readFileSync(file);if(sha(p)!==fs.readFileSync(file+'.sha256','utf8').trim())throw Error('Checksum không đúng');
 if(p.subarray(0,4).toString()==='ENC1'){const d=createDecipheriv('aes-256-gcm',scryptSync(process.env.BACKUP_ENCRYPTION_KEY||'',p.subarray(4,20),32),p.subarray(20,32));d.setAuthTag(p.subarray(32,48));p=Buffer.concat([d.update(p.subarray(48)),d.final()])}
 const obj=JSON.parse(p);const target=path.resolve(process.env.RESTORE_DIR||'restored');fs.mkdirSync(target,{recursive:true});const f=path.join(target,'officehub.sqlite');if(fs.existsSync(f))throw Error('Thư mục đích đã có cơ sở dữ liệu');fs.writeFileSync(f,Buffer.from(obj.database,'base64'));
 const {DatabaseSync}=await import('node:sqlite');const check=new DatabaseSync(f);const ok=check.prepare('PRAGMA integrity_check').get();check.close();if(ok.integrity_check!=='ok')throw Error('Cơ sở dữ liệu không hợp lệ');
 fs.mkdirSync(path.join(target,'uploads'),{recursive:true});for(const [n,b] of Object.entries(obj.uploads))fs.writeFileSync(path.join(target,'uploads',path.basename(n)),Buffer.from(b,'base64'));console.log('Đã khôi phục vào '+target);
}
if(command==='recover'){const email=process.argv[3];const u=get('SELECT * FROM users WHERE email=?',email||'');if(!u)throw Error('Cần email tài khoản hiện có');const roles=[...new Set([...JSON.parse(u.roles),'SYS_ADMIN'])];run('UPDATE users SET roles=?,active=1 WHERE id=?',JSON.stringify(roles),u.id);console.log('Đã khôi phục quyền quản trị');}
