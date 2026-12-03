const {randomBytes,createHash}=require('node:crypto');
const {PrismaClient}=require('../dist/generated/prisma/client.js');
const {PrismaPg}=require('@prisma/adapter-pg');
async function main(){
 const email=process.argv[2]?.trim().toLowerCase();
 if(process.argv[3]!=='--identity-verified'||!email||email.length>254||!process.env.DATABASE_URL)throw Error('Supply admin email, DATABASE_URL and --identity-verified after independently verifying identity');
 const db=new PrismaClient({adapter:new PrismaPg({connectionString:process.env.DATABASE_URL})});
 try{const code=randomBytes(32).toString('base64url');
 const changed=await db.admin.updateMany({where:{email,disabled:false,passwordHash:{not:null}},data:{resetHash:createHash('sha256').update(code).digest('hex'),resetExpires:new Date(Date.now()+15*60000)}});
 if(!changed.count)throw Error('Recovery unavailable for account');
 console.log(code);
 }finally{await db.$disconnect()}
}
main().catch(e=>{console.error(e.code||e.message);process.exitCode=1});
