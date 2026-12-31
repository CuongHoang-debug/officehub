import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import {scryptSync, randomBytes, timingSafeEqual} from 'node:crypto';
export const dataDir=path.resolve(process.env.OFFICEHUB_DATA || 'data');
fs.mkdirSync(dataDir,{recursive:true});
export const db=new DatabaseSync(path.join(dataDir,'officehub.sqlite'));
db.exec('PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000');
export const get=(sql,...p)=>db.prepare(sql).get(...p);
export const all=(sql,...p)=>db.prepare(sql).all(...p);
export const run=(sql,...p)=>db.prepare(sql).run(...p);
export function transaction(fn){db.exec('BEGIN IMMEDIATE');try{const v=fn();db.exec('COMMIT');return v}catch(e){db.exec('ROLLBACK');throw e}}
export function hash(p){const s=randomBytes(16).toString('hex');return s+':'+scryptSync(p,s,64).toString('hex')}
export function verify(p,h){try{const [s,k]=h.split(':');return timingSafeEqual(Buffer.from(k,'hex'),scryptSync(p,s,64))}catch{return false}}
export const defaults={vehicle_approval_mode:'2_LEVEL',vehicle_buffer_minutes:15,vehicle_require_odo:false,room_max_advance_days:30,room_max_duration_hours:4,task_cross_dept_mode:'MANAGER_ONLY',task_require_review:true,idea_allow_anonymous:true,session_timeout_hours:8};
export function migrate(){db.exec(`
CREATE TABLE IF NOT EXISTS departments(id INTEGER PRIMARY KEY,name TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,email TEXT UNIQUE,name TEXT,dept INTEGER REFERENCES departments(id),roles TEXT,password_hash TEXT,active INTEGER DEFAULT 1,must_change INTEGER DEFAULT 1,failures INTEGER DEFAULT 0,locked_until INTEGER DEFAULT 0,preferences TEXT DEFAULT '{}');
CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY,user_id INTEGER REFERENCES users(id),expires INTEGER);
CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY,value TEXT);
CREATE TABLE IF NOT EXISTS audit(id INTEGER PRIMARY KEY,actor INTEGER,action TEXT,entity TEXT,created TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TRIGGER IF NOT EXISTS audit_no_update BEFORE UPDATE ON audit BEGIN SELECT RAISE(ABORT,'immutable'); END;
CREATE TRIGGER IF NOT EXISTS audit_no_delete BEFORE DELETE ON audit BEGIN SELECT RAISE(ABORT,'immutable'); END;
CREATE TABLE IF NOT EXISTS tasks(id INTEGER PRIMARY KEY,title TEXT,description TEXT,assignee INTEGER REFERENCES users(id),dept INTEGER,creator INTEGER,status TEXT DEFAULT 'TODO',progress INTEGER DEFAULT 0,due TEXT,idea INTEGER);
CREATE TABLE IF NOT EXISTS watchers(task INTEGER,user INTEGER,PRIMARY KEY(task,user));
CREATE TABLE IF NOT EXISTS checklist(id INTEGER PRIMARY KEY,task INTEGER,label TEXT,done INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS comments(id INTEGER PRIMARY KEY,task INTEGER,author INTEGER,body TEXT,created TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS rooms(id INTEGER PRIMARY KEY,name TEXT,location TEXT,seats INTEGER,equipment TEXT,vip INTEGER DEFAULT 0,status TEXT DEFAULT 'ACTIVE');
CREATE TABLE IF NOT EXISTS meetings(id INTEGER PRIMARY KEY,room INTEGER,owner INTEGER,title TEXT,description TEXT,people TEXT,start TEXT,end TEXT,private INTEGER DEFAULT 0,logistics TEXT,status TEXT);
CREATE TABLE IF NOT EXISTS vehicles(id INTEGER PRIMARY KEY,plate TEXT,model TEXT,seats INTEGER,status TEXT DEFAULT 'ACTIVE');
CREATE TABLE IF NOT EXISTS drivers(id INTEGER PRIMARY KEY,name TEXT,user_id INTEGER,status TEXT DEFAULT 'ACTIVE');
CREATE TABLE IF NOT EXISTS trips(id INTEGER PRIMARY KEY,owner INTEGER,dept INTEGER,purpose TEXT,passengers TEXT,count INTEGER,start TEXT,end TEXT,status TEXT,vehicle INTEGER,driver INTEGER,odo INTEGER);
CREATE TABLE IF NOT EXISTS categories(id INTEGER PRIMARY KEY,name TEXT);
CREATE TABLE IF NOT EXISTS ideas(id INTEGER PRIMARY KEY,author INTEGER,dept INTEGER,title TEXT,description TEXT,category INTEGER,anonymous INTEGER DEFAULT 0,status TEXT,feedback TEXT);
CREATE TABLE IF NOT EXISTS attachments(id INTEGER PRIMARY KEY,entity_type TEXT NOT NULL,entity_id INTEGER NOT NULL,filename TEXT NOT NULL,mime TEXT,size INTEGER,data BLOB,uploader INTEGER REFERENCES users(id),created TEXT DEFAULT CURRENT_TIMESTAMP);
`);try{db.exec("ALTER TABLE users ADD COLUMN preferences TEXT DEFAULT '{}'")}catch{}for(const [k,v] of Object.entries(defaults))run('INSERT OR IGNORE INTO settings VALUES(?,?)',k,JSON.stringify(v))}
export const setting=k=>JSON.parse(get('SELECT value FROM settings WHERE key=?',k)?.value ?? JSON.stringify(defaults[k]));
export function audit(actor,action,entity=''){run('INSERT INTO audit(actor,action,entity) VALUES(?,?,?)',actor,action,String(entity))}
