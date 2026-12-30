import {db,run,get,migrate,hash,dataDir} from './db.mjs';
import fs from 'node:fs';import path from 'node:path';
import {createHash,randomBytes,createCipheriv,createDecipheriv,scryptSync} from 'node:crypto';
const command=process.argv[2];migrate();
if(command==='seed'){
 if(get('SELECT count(*) n FROM users').n){console.log('Đã có dữ liệu mẫu');process.exit()}
 const deps=['Ban giám đốc','Kinh doanh','Vận hành','Công nghệ'];deps.forEach(n=>run('INSERT INTO departments(name) VALUES(?)',n));
 const users=[['admin','Quản trị hệ thống',3,['SYS_ADMIN']],['bod','Giám đốc',1,['BOD']],['manager','Trưởng kinh doanh',2,['DEPT_MGR','EMPLOYEE']],['office','Điều phối hành chính',3,['OFFICE_ADMIN','EMPLOYEE']],['reviewer','Hội đồng cải tiến',4,['IDEA_REVIEWER','EMPLOYEE']],['employee','Nguyễn Minh Anh',2,['EMPLOYEE']],['tech','Trần Hoàng Nam',4,['EMPLOYEE']],['driver','Lê Văn Hùng',3,['DRIVER']],['manager2','Trưởng công nghệ',4,['DEPT_MGR','EMPLOYEE']]];
 for(const [email,name,dept,roles] of users)run('INSERT INTO users(email,name,dept,roles,password_hash,must_change) VALUES(?,?,?,?,?,0)',email+'@officehub.local',name,dept,JSON.stringify(roles),hash(process.env.DEMO_PASSWORD || 'OfficeHub123!'));
 run("INSERT INTO rooms(name,location,seats,equipment,vip) VALUES('Hướng Dương','Tầng 2',8,'Màn hình, bảng',0),('Ban Mai','Tầng 3',16,'Hội nghị trực tuyến',1),('Sông Xanh','Tầng 1',6,'Màn hình',0)");
 run("INSERT INTO vehicles(plate,model,seats) VALUES('51A-123.45','Toyota Innova',8),('51B-456.78','Ford Transit',16)");
 run("INSERT INTO drivers(name,user_id) VALUES('Lê Văn Hùng',8),('Phạm Quốc Bình',NULL)");
 run("INSERT INTO categories(name) VALUES('Quy trình'),('Công nghệ'),('Môi trường'),('Trải nghiệm nhân viên')");
 const due=new Date(Date.now()+3*86400000).toISOString().slice(0,10);
 run("INSERT INTO tasks(title,description,assignee,dept,creator,status,progress,due) VALUES(?,?,?,?,?,'IN_PROGRESS',50,?),(?,?,?,?,?,'TODO',0,?)",'Chuẩn bị báo cáo kinh doanh','Tổng hợp kết quả tháng',6,2,3,due,'Rà soát kế hoạch quý','Cập nhật các đầu việc',7,4,9,due);
 run("INSERT INTO ideas(author,dept,title,description,category,anonymous,status) VALUES(6,2,'Số hóa quy trình đề xuất','Tạo biểu mẫu chung cho các đề xuất nội bộ.',1,0,'SUBMITTED')");
 console.log('Đã tạo 9 tài khoản mẫu');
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
