import { DatabaseService } from '../database/database.module';

// Operator-only startup configuration. Never accept a raw invitation or
// expose a provisioning HTTP route. Expiry is absolute, not restart-relative.
export async function provisionFirstAdmin(db: DatabaseService, env: NodeJS.ProcessEnv, now = new Date()) {
 const email = env.FIRST_ADMIN_EMAIL?.trim().toLowerCase();
 const hash = env.FIRST_ADMIN_INVITE_HASH;
 const expiry = env.FIRST_ADMIN_INVITE_EXPIRES;
 if (!email && !hash && !expiry) return 'unconfigured';
 if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !hash || !/^[a-f0-9]{64}$/.test(hash) || !expiry)
   throw new Error('Invalid first administrator configuration');
 const expires = new Date(expiry);
 if (!Number.isFinite(expires.getTime()) || expires.toISOString() !== expiry || expires.getTime() - now.getTime() > 3600000)
   throw new Error('Invalid first administrator expiry');
 if (expires <= now) return 'expired';
 const result = await db.$transaction(async tx => {
   const existing = await tx.admin.findUnique({where:{email}});
   if (existing) {
     if (!existing.disabled && !existing.passwordHash && !existing.credentialId &&
         existing.inviteHash === hash && existing.inviteExpires?.getTime() === expires.getTime()) return 'already-issued';
     return 'blocked';
   }
   if (await tx.admin.count() !== 0) return 'blocked';
   await tx.admin.create({data:{email,inviteHash:hash,inviteExpires:expires}});
   return 'issued';
 }, {isolationLevel:'Serializable'});
 // Status only. Never log email, digest, token or database credentials.
 console.info('First administrator provisioning: '+result);
 return result;
}
