import {test} from 'node:test';import assert from 'node:assert/strict';
test('Danh mục mẫu được tạo',async()=>{const {get}=await import('../db.mjs');assert.ok(get('SELECT count(*) n FROM users').n>=8);assert.ok(get('SELECT count(*) n FROM rooms').n>0)});
test('Quy tắc mặc định',async()=>{const {setting}=await import('../db.mjs');assert.equal(setting('vehicle_approval_mode'),'2_LEVEL');assert.equal(setting('vehicle_buffer_minutes'),15)});
