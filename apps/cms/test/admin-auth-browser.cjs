const {chromium}=require('../../../node_modules/playwright');
const {spawn,execFileSync}=require('node:child_process');
const {randomBytes,createHash}=require('node:crypto');
const {resolve}=require('node:path');
const assert=require('node:assert/strict');
const {PrismaClient}=require('../../api/dist/generated/prisma/client.js');
const {PrismaPg}=require('../../api/node_modules/@prisma/adapter-pg');
const origin='http://127.0.0.1:5174';
const api=resolve(__dirname,'../../api'),cms=resolve(__dirname,'..');
const digest=v=>createHash('sha256').update(v).digest('hex');
async function ready(url,child){for(let i=0;i<100;i++){if(child.exitCode!==null)throw Error('Server exited');try{if((await fetch(url)).ok)return}catch{}await new Promise(r=>setTimeout(r,250))}throw Error('Server readiness timeout')}
async function stop(child){if(!child||child.exitCode!==null)return;await new Promise(r=>{child.once('exit',r);child.kill()})}
(async()=>{
 if(process.env.NODE_ENV!=='test'||!process.env.DATABASE_URL)throw Error('Requires isolated test database and NODE_ENV=test');
 const database=new URL(process.env.DATABASE_URL);if(!['localhost','127.0.0.1'].includes(database.hostname))throw Error('Browser test requires loopback test database');
 const db=new PrismaClient({adapter:new PrismaPg({connectionString:process.env.DATABASE_URL})});
 const email='browser-qa-'+randomBytes(12).toString('hex')+'@example.invalid',password=randomBytes(24).toString('base64url');
 let backend,frontend,browser;
 try{
  const invitation=execFileSync(process.execPath,['prisma/invite-admin.cjs',email],{cwd:api,encoding:'utf8',env:process.env}).trim();assert.match(invitation,/^[A-Za-z0-9_-]{43}$/);
  backend=spawn(process.execPath,['dist/main.js'],{cwd:api,env:{...process.env,HOST:'127.0.0.1',PORT:'3001',ADMIN_ORIGIN:origin},stdio:'inherit'});
  await ready('http://127.0.0.1:3001/api/v1/health/ready',backend);
  frontend=spawn(process.execPath,['node_modules/vite/bin/vite.js','--mode','cms-admin'],{cwd:cms,stdio:'inherit'});
  await ready(origin,frontend);
  browser=await chromium.launch();
  const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const login=()=>page.getByRole('heading',{name:'Welcome back',exact:true});
  const nav=()=>page.getByRole('navigation',{name:'CMS modules'});
  const session=()=>context.request.get(origin+'/api/v1/admin/auth/session');
  await page.goto(origin+'/squad');await login().waitFor();assert.equal(await nav().count(),0);assert.equal((await session()).status(),401);
  await page.getByRole('button',{name:'Use an invitation',exact:true}).click();
  await page.getByLabel('Email',{exact:true}).fill(email.toUpperCase());
  await page.getByLabel('Password',{exact:true}).fill(password);
  await page.getByLabel('Confirm password',{exact:true}).fill(password+'x');
  await page.getByLabel('Invitation code',{exact:true}).fill(invitation);
  await page.getByRole('button',{name:'Create administrator password'}).click();
  await page.getByRole('alert').filter({hasText:'Passwords do not match'}).waitFor();
  await page.getByLabel('Confirm password',{exact:true}).fill(password);
  await page.getByRole('button',{name:'Create administrator password'}).click();
  await nav().waitFor();await page.getByRole('heading',{name:'Squad & staff',exact:true}).waitFor();assert.equal((await session()).status(),200);
  const first=(await context.cookies()).find(c=>c.name==='cfc-session');assert.ok(first?.httpOnly);assert.equal(first.sameSite,'Strict');assert.equal(first.path,'/');assert.ok(first.expires-Date.now()/1000>28700);
  const admin=await db.admin.findUniqueOrThrow({where:{email}});assert.match(admin.passwordHash,/^scrypt:v1:/);assert.equal(admin.inviteHash,null);
  assert.equal((await db.adminSession.findUnique({where:{digest:digest(first.value)}})).adminId,admin.id);
  await page.reload();await nav().waitFor();assert.equal((await session()).status(),200);
  await page.getByRole('button',{name:'Sign out',exact:true}).click();await login().waitFor();assert.equal((await session()).status(),401);assert.equal(await nav().count(),0);
  assert.equal(await db.adminSession.findUnique({where:{digest:digest(first.value)}}),null);
  await page.getByLabel('Email',{exact:true}).fill(email);
  await page.getByLabel('Password',{exact:true}).fill('incorrect password');
  await page.getByRole('button',{name:'Sign in',exact:true}).click();await page.getByRole('alert').waitFor();assert.equal(await nav().count(),0);
  await page.getByLabel('Password',{exact:true}).fill(password);
  await page.getByRole('button',{name:'Sign in',exact:true}).click();await nav().waitFor();
  const second=(await context.cookies()).find(c=>c.name==='cfc-session');assert.notEqual(first.value,second.value);
  await page.getByRole('button',{name:'Overview',exact:true}).click();await page.getByRole('heading',{name:'Club overview',exact:true}).waitFor();
  await page.reload();await nav().waitFor();assert.equal((await session()).status(),200);
  await db.admin.update({where:{id:admin.id},data:{disabled:true}});await page.reload();await login().waitFor();assert.equal((await session()).status(),401);assert.equal(await nav().count(),0);
  assert.deepEqual(errors,[]);await context.close();console.log('AUTH-05: real invitation, browser enrollment, password login, dashboard, reload persistence, logout and disabled account passed');
 }finally{if(browser)await browser.close();await stop(frontend);await stop(backend);await db.admin.deleteMany({where:{email}});await db.adminPasswordAttempt.deleteMany({where:{key:{in:['login:','enroll:'].map(p=>digest(p+email))}}});await db.$disconnect()}
})().catch(e=>{console.error('AUTH-05 browser verification failed:',e.message);process.exitCode=1});
