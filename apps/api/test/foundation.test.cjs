const {test}=require('node:test');
const assert=require('node:assert/strict');
const {environment}=require('../dist/config/environment');
const {createApp}=require('../dist/bootstrap');
test('environment defaults and rejects invalid values',()=>{
 assert.equal(environment({}).port,3001);
 for(const PORT of ['0','65536','abc','1.5','']) assert.throws(()=>environment({PORT}));
 assert.throws(()=>environment({NODE_ENV:'invalid'}));
 assert.throws(()=>environment({HOST:'bad host'}));
});
test('versioned health and sanitized errors',async()=>{
 const app=await createApp();
 try{
 await app.listen(0,'127.0.0.1');
 const url=await app.getUrl();
 for(const path of ['live','ready']){
 const res=await fetch(url+'/api/v1/health/'+path);
 assert.equal(res.status,200);
 assert.equal((await res.json()).status,'ok');
 }
 const res=await fetch(url+'/api/v1/missing');
 assert.equal(res.status,404);
 assert.deepEqual(await res.json(),{statusCode:404,message:'Not found'});
 }finally{await app.close();}
});

test('database outage affects readiness but liveness stays available', async () => {
  const { createServer } = require('node:net');
  const unavailable = createServer(socket => socket.destroy());
  await new Promise(resolve => unavailable.listen(0, '127.0.0.1', resolve));
  const original = process.env.DATABASE_URL;
  let app;
  try {
    process.env.DATABASE_URL = 'postgresql://cfc@127.0.0.1:' + unavailable.address().port + '/cfc';
    app = await createApp();
    await app.listen(0, '127.0.0.1');
    const base = (await app.getUrl()) + '/api/v1/health';
    const ready = await fetch(base + '/ready');
    assert.equal(ready.status, 503);
    assert.deepEqual(await ready.json(), { statusCode: 503, message: 'Internal server error' });
    assert.equal((await fetch(base + '/live')).status, 200);
  } finally {
    if (original === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = original;
    if (app) await app.close();
    await new Promise(resolve => unavailable.close(resolve));
  }
});
