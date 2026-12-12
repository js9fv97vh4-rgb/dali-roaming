// Use a separate origin. Only expose the client and this single fixture.
import {mkdtemp,symlink,copyFile,mkdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {spawn} from 'node:child_process';
import path from 'node:path';
const root=await mkdtemp(path.join(tmpdir(),'atlas-test-'));
await symlink(path.resolve('web'),path.join(root,'web'),'junction');
await mkdir(path.join(root,'tests'));
await copyFile('tests/atlas-browser.html',path.join(root,'tests/atlas-browser.html'));
const proc=spawn(process.execPath,['scripts/serve.mjs',root,'--port','18768'],{stdio:'inherit'});
console.log('打开 http://127.0.0.1:18768/tests/atlas-browser.html 运行验收');
for(const s of ['SIGINT','SIGTERM'])process.once(s,()=>proc.kill(s));
proc.on('exit',async code=>{await rm(root,{recursive:true,force:true});process.exitCode=code||0;});
