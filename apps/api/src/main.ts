import { createApp } from './bootstrap';
import { provisionFirstAdmin } from './auth/first-admin';
import { DatabaseService } from './database/database.module';
import { environment } from './config/environment';
async function main(){
 const config=environment();
 const app=await createApp();
 try { await provisionFirstAdmin(app.get(DatabaseService), process.env); }
 catch { await app.close(); throw new Error('Administrator provisioning failed'); }
 await app.listen(config.port,config.host);
}
main().catch(()=>{console.error('API startup failed');process.exitCode=1;});
