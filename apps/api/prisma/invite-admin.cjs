const { randomBytes, createHash } = require('node:crypto');
const { PrismaClient } = require('../dist/generated/prisma/client.js');
const { PrismaPg } = require('@prisma/adapter-pg');
async function invite() {
  const email = process.argv[2]?.trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !process.env.DATABASE_URL)
    throw new Error('Supply an email and DATABASE_URL');
  const db = new PrismaClient({adapter:new PrismaPg({connectionString:process.env.DATABASE_URL})});
  try {
    const token = randomBytes(32).toString('base64url');
    const fields = {inviteHash:createHash('sha256').update(token).digest('hex'), inviteExpires:new Date(Date.now()+3600000)};
    await db.$transaction(async tx => {
      const admin = await tx.admin.upsert({where:{email}, create:{email}, update:{}});
      const changed = await tx.admin.updateMany({where:{id:admin.id,credentialId:null,passwordHash:null,disabled:false},data:fields});
      if (!changed.count) throw new Error('Account already enrolled or disabled');
    });
    console.log(token);
  } finally { await db.$disconnect(); }
}
invite().catch(error => { console.error(error.code || error.message); process.exitCode=1; });
