import { BadRequestException, Body, CanActivate, Controller, ExecutionContext, ForbiddenException, Get, Header, Injectable, Module, Post, Req, Res, ServiceUnavailableException, UnauthorizedException, UseGuards, HttpException, HttpStatus } from '@nestjs/common';
import { Throttle, ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { generateRegistrationOptions, generateAuthenticationOptions, verifyRegistrationResponse, verifyAuthenticationResponse, type RegistrationResponseJSON, type AuthenticationResponseJSON } from '@simplewebauthn/server';
import { createHash, randomBytes } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import {normalizeEmail,validEmail,validPassword,hashPassword,verifyPassword,boundedPasswordWork} from './password';
import { DatabaseModule, DatabaseService } from '../database/database.module';

const digest = (value: string) => createHash('sha256').update(value).digest('hex');
const token = () => randomBytes(32).toString('base64url');
const minutes = (n: number) => new Date(Date.now() + n * 60000);

function origin() {
  const value = process.env.ADMIN_ORIGIN;
  if (!value) throw new ServiceUnavailableException();
  const url = new URL(value);
  const local = ['127.0.0.1', 'localhost'].includes(url.hostname) && process.env.NODE_ENV !== 'production';
  if (url.origin !== value || !(url.protocol === 'https:' || (local && url.protocol === 'http:')))
    throw new ServiceUnavailableException();
  return url;
}
function cookieName(kind: string) {
  return (origin().protocol === 'https:' ? '__Host-' : '') + 'cfc-' + kind;
}
function cookie(req: IncomingMessage, kind: string) {
  const prefix = cookieName(kind) + '=';
  return req.headers.cookie?.split(';').map(item => item.trim()).find(item => item.startsWith(prefix))?.slice(prefix.length) || '';
}
function setCookie(res: ServerResponse, kind: string, value: string, seconds: number) {
  const secure = origin().protocol === 'https:' ? '; Secure' : '';
  res.setHeader('Set-Cookie', cookieName(kind) + '=' + value + '; Path=/; HttpOnly; SameSite=Strict; Max-Age=' + seconds + secure);
}
function requireOrigin(req: IncomingMessage) {
  if (req.headers.origin !== origin().origin) throw new UnauthorizedException();
}

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly db: DatabaseService) {}
  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<IncomingMessage & { adminId?: string; adminRole?: string; adminEmail?: string }>();
    if (!['HEAD','GET','OPTIONS'].includes(request.method || '')) requireOrigin(request);
    const session = await this.db.adminSession.findFirst({
      where:{ digest:digest(cookie(request,'session')), expires:{gt:new Date()}, admin:{disabled:false} },
      include:{ admin:{ select:{ role:true, email:true } } },
    });
    if (!session) throw new UnauthorizedException();
    request.adminId = session.adminId;
    request.adminRole = session.admin.role;
    request.adminEmail = session.admin.email;
    return true;
  }
}

@Injectable()
export class SuperAdminGuard extends AdminGuard {
  override async canActivate(context: ExecutionContext) {
    await super.canActivate(context);
    const request = context.switchToHttp().getRequest<IncomingMessage & { adminRole?: string }>();
    if (request.adminRole !== 'SUPER_ADMIN') throw new ForbiddenException('Super admin role required');
    return true;
  }
}

@Controller({path:'admin/auth', version:'1'})
@UseGuards(ThrottlerGuard)
class AdminController {
  constructor(private readonly db: DatabaseService) {}

  // Atomic fixed-window account throttle shared by every API instance.
  private async passwordAttempt(key:string,limit:number){
    const now=new Date(),cutoff=new Date(now.getTime()-15*60000);
    const rows=await this.db.$queryRaw<{count:number}[]>`INSERT INTO "AdminPasswordAttempt" ("key","windowStart","count") VALUES (${digest(key)},${now},1) ON CONFLICT ("key") DO UPDATE SET "count"=CASE WHEN "AdminPasswordAttempt"."windowStart"<=${cutoff} THEN 1 ELSE LEAST("AdminPasswordAttempt"."count"+1,1000000) END,"windowStart"=CASE WHEN "AdminPasswordAttempt"."windowStart"<=${cutoff} THEN ${now} ELSE "AdminPasswordAttempt"."windowStart" END RETURNING "count"`;
    if(rows[0].count>limit)throw new HttpException('Too many attempts',HttpStatus.TOO_MANY_REQUESTS);
  }
  private async passwordWork<T>(work:()=>Promise<T>){
    try{return await boundedPasswordWork(work)}catch{throw new ServiceUnavailableException()}
  }
  @Post('password/login')
  @Throttle({default:{limit:10,ttl:60000}})
  @Header('Cache-Control','no-store')
  async passwordLogin(@Req() req:IncomingMessage,@Res({passthrough:true}) res:ServerResponse,@Body() body:{email?:unknown,password?:unknown}){
    requireOrigin(req);
    const email=normalizeEmail(body?.email),password=body?.password;
    if(!validEmail(email)||typeof password!=='string'||!password.length||Buffer.byteLength(password,'utf8')>256)throw new UnauthorizedException();
    await this.passwordAttempt('login:'+email,5);
    const admin=await this.db.admin.findUnique({where:{email}});
    const verified=await this.passwordWork(()=>verifyPassword(password,admin?.disabled?null:admin?.passwordHash));
    if(!verified||!admin||admin.disabled||!admin.passwordHash)throw new UnauthorizedException();
    const session=token();
    await this.db.$transaction(async tx=>{
      // Row lock through guarded update prevents a concurrent disable/reset from issuing a fresh session.
      const result=await tx.admin.updateMany({where:{id:admin.id,disabled:false,passwordHash:admin.passwordHash,authVersion:admin.authVersion},data:{passwordHash:admin.passwordHash}});
      if(!result.count)throw new UnauthorizedException();
      await tx.adminSession.deleteMany({where:{OR:[{digest:digest(cookie(req,'session'))},{expires:{lte:new Date()}}]}});
      await tx.adminSession.create({data:{digest:digest(session),adminId:admin.id,expires:minutes(480)}});
      await tx.adminPasswordAttempt.deleteMany({where:{key:digest('login:'+email)}});
    });
    setCookie(res,'session',session,28800);return {authenticated:true};
  }
  @Post('password/enroll')
  @Throttle({default:{limit:5,ttl:60000}})
  @Header('Cache-Control','no-store')
  async passwordEnroll(@Req() req:IncomingMessage,@Res({passthrough:true}) res:ServerResponse,@Body() body:{email?:unknown,password?:unknown,invite?:unknown}){
    requireOrigin(req);
    const email=normalizeEmail(body?.email),password=body?.password,invite=body?.invite;
    if(!validEmail(email)||!validPassword(password)||typeof invite!=='string'||!/^[A-Za-z0-9_-]{43}$/.test(invite))throw new BadRequestException();
    await this.passwordAttempt('enroll:'+email,5);
    const admin=await this.db.admin.findFirst({where:{email,disabled:false,passwordHash:null,credentialId:null,inviteHash:digest(invite),inviteExpires:{gt:new Date()}}});
    if(!admin)throw new UnauthorizedException();
    const passwordHash=await this.passwordWork(()=>hashPassword(password)),session=token();
    await this.db.$transaction(async tx=>{
      const change=await tx.admin.updateMany({where:{id:admin.id,disabled:false,passwordHash:null,credentialId:null,inviteHash:digest(invite),inviteExpires:{gt:new Date()}},data:{passwordHash,inviteHash:null,inviteExpires:null}});
      if(!change.count)throw new UnauthorizedException();
      await tx.adminSession.deleteMany({where:{adminId:admin.id}});
      await tx.adminSession.create({data:{digest:digest(session),adminId:admin.id,expires:minutes(480)}});
      await tx.adminPasswordAttempt.deleteMany({where:{key:digest('enroll:'+email)}});
    });
    setCookie(res,'session',session,28800);return {authenticated:true};
  }

  @Post('password/change')
  @UseGuards(AdminGuard)
  @Throttle({default:{limit:5,ttl:60000}})
  @Header('Cache-Control','no-store')
  async passwordChange(@Req() req:IncomingMessage,@Res({passthrough:true}) res:ServerResponse,@Body() body:{currentPassword?:unknown,newPassword?:unknown}){
    requireOrigin(req);
    const current=body?.currentPassword,next=body?.newPassword;
    if(typeof current!=='string'||!current.length||Buffer.byteLength(current,'utf8')>256||!validPassword(next)||current===next)throw new BadRequestException();
    const sessionDigest=digest(cookie(req,'session'));
    const session=await this.db.adminSession.findFirst({where:{digest:sessionDigest,expires:{gt:new Date()},admin:{disabled:false}},include:{admin:true}});
    if(!session)throw new UnauthorizedException();
    const admin=session.admin;
    await this.passwordAttempt('change:'+admin.email,5);
    if(!await this.passwordWork(()=>verifyPassword(current,admin.passwordHash)))throw new UnauthorizedException();
    const passwordHash=await this.passwordWork(()=>hashPassword(next));
    await this.db.$transaction(async tx=>{
      const updated=await tx.admin.updateMany({where:{id:admin.id,disabled:false,passwordHash:admin.passwordHash,authVersion:admin.authVersion},data:{passwordHash,resetHash:null,resetExpires:null,authVersion:{increment:1}}});
      if(!updated.count)throw new UnauthorizedException();
      const active=await tx.adminSession.findFirst({where:{digest:sessionDigest,adminId:admin.id,expires:{gt:new Date()}}});
      if(!active)throw new UnauthorizedException();
      await tx.adminSession.deleteMany({where:{adminId:admin.id}});
      await tx.adminPasswordAttempt.deleteMany({where:{key:digest('change:'+admin.email)}});
    });
    setCookie(res,'session','',0);return {authenticated:false};
  }

  @Post('password/reset')
  @Throttle({default:{limit:5,ttl:60000}})
  @Header('Cache-Control','no-store')
  async passwordReset(@Req() req:IncomingMessage,@Res({passthrough:true}) res:ServerResponse,@Body() body:{email?:unknown,password?:unknown,code?:unknown}){
    requireOrigin(req);
    const email=normalizeEmail(body?.email),password=body?.password,code=body?.code;
    if(!validEmail(email)||!validPassword(password)||typeof code!=='string'||!/^[A-Za-z0-9_-]{43}$/.test(code))throw new BadRequestException();
    await this.passwordAttempt('reset:'+email,5);
    const admin=await this.db.admin.findFirst({where:{email,disabled:false,passwordHash:{not:null},resetHash:digest(code),resetExpires:{gt:new Date()}}});
    if(!admin)throw new UnauthorizedException();
    const passwordHash=await this.passwordWork(()=>hashPassword(password));
    await this.db.$transaction(async tx=>{
      const changed=await tx.admin.updateMany({where:{id:admin.id,disabled:false,authVersion:admin.authVersion,resetHash:digest(code),resetExpires:{gt:new Date()}},data:{passwordHash,resetHash:null,resetExpires:null,authVersion:{increment:1}}});
      if(!changed.count)throw new UnauthorizedException();
      await tx.adminSession.deleteMany({where:{adminId:admin.id}});
      await tx.adminPasswordAttempt.deleteMany({where:{key:{in:['reset:','login:','change:'].map(p=>digest(p+email))}}});
    });
    setCookie(res,'session','',0);return {authenticated:false};
  }

  @Post('options')
  @Header('Cache-Control','no-store')
  async options(@Req() req: IncomingMessage, @Res({passthrough:true}) res: ServerResponse,
                @Body() body: {invite?:string}) {
    requireOrigin(req);
    const rpID = origin().hostname;
    const invite = body?.invite;
    let admin;
    if (invite !== undefined) {
      if (typeof invite !== 'string' || invite.length !== 43) throw new UnauthorizedException();
      admin = await this.db.admin.findFirst({where:{inviteHash:digest(invite),inviteExpires:{gt:new Date()},disabled:false,passwordHash:null,credentialId:null}});
      if (!admin) throw new UnauthorizedException();
    }
    const options = admin ? await generateRegistrationOptions({
      rpID,rpName:'Calicut FC CMS',userName:admin.email,userID:new TextEncoder().encode(admin.id),
      authenticatorSelection:{residentKey:'required',userVerification:'required'},attestationType:'none'
    }) : await generateAuthenticationOptions({rpID,userVerification:'required'});
    const secret = token();
    await this.db.$transaction([
      this.db.adminChallenge.deleteMany({where:{expires:{lte:new Date()}}}),
      this.db.adminSession.deleteMany({where:{expires:{lte:new Date()}}}),
      this.db.adminPasswordAttempt.deleteMany({where:{windowStart:{lt:minutes(-60)}}}),
      this.db.adminChallenge.create({data:{digest:digest(secret),purpose:admin?.inviteHash || 'login',
        adminId:admin?.id, challenge:options.challenge, expires:minutes(5)}})
    ]);
    setCookie(res,'challenge',secret,300);
    return options;
  }

  @Post('verify')
  @Header('Cache-Control','no-store')
  async verify(@Req() req: IncomingMessage, @Res({passthrough:true}) res: ServerResponse,
               @Body() response: RegistrationResponseJSON | AuthenticationResponseJSON) {
    requireOrigin(req);
    if (typeof response?.id !== 'string') throw new BadRequestException();
    const secretHash = digest(cookie(req,'challenge'));
    const pending = await this.db.adminChallenge.findUnique({where:{digest:secretHash}});
    const consumed = await this.db.adminChallenge.deleteMany({where:{digest:secretHash}});
    if (!consumed.count) throw new UnauthorizedException();
    if (!pending || pending.expires <= new Date()) throw new UnauthorizedException();
    const expected = {expectedChallenge:pending.challenge, expectedOrigin:origin().origin, expectedRPID:origin().hostname, requireUserVerification:true};
    const session = token();
    if (pending.adminId) {
      const verification = await verifyRegistrationResponse({...expected,response:response as RegistrationResponseJSON}).catch(()=>null);
      if (!verification?.verified || !verification.registrationInfo) throw new UnauthorizedException();
      const key = verification.registrationInfo.credential;
      await this.db.$transaction(async tx => {
        const change = await tx.admin.updateMany({where:{id:pending.adminId!,disabled:false,passwordHash:null,credentialId:null,
          inviteHash:pending.purpose,inviteExpires:{gt:new Date()}},data:{credentialId:key.id,
          publicKey:Buffer.from(key.publicKey),counter:key.counter,inviteHash:null,inviteExpires:null}});
        if (!change.count) throw new UnauthorizedException();
        await tx.adminSession.create({data:{digest:digest(session),adminId:pending.adminId!,expires:minutes(480)}});
      });
    } else {
      const admin = await this.db.admin.findUnique({where:{credentialId:response.id}});
      if (!admin?.publicKey || admin.disabled) throw new UnauthorizedException();
      const verification = await verifyAuthenticationResponse({...expected,response:response as AuthenticationResponseJSON,
        credential:{id:response.id,publicKey:new Uint8Array(admin.publicKey),counter:Number(admin.counter)}}).catch(()=>null);
      if (!verification?.verified) throw new UnauthorizedException();
      await this.db.$transaction(async tx => {
        const change = await tx.admin.updateMany({where:{id:admin.id,disabled:false,counter:admin.counter,authVersion:admin.authVersion},data:{counter:verification.authenticationInfo.newCounter}});
        if (!change.count) throw new UnauthorizedException();
        await tx.adminSession.create({data:{digest:digest(session),adminId:admin.id,expires:minutes(480)}});
      });
    }
    setCookie(res,'session',session,28800);
    return {authenticated:true};
  }

  @Get('session')
  @UseGuards(AdminGuard)
  @Header('Cache-Control','no-store')
  session(@Req() req: IncomingMessage & { adminId?: string; adminRole?: string; adminEmail?: string }) {
    return {authenticated:true, adminId: req.adminId, role: req.adminRole, email: req.adminEmail};
  }

  @Post('logout')
  async logout(@Req() req: IncomingMessage, @Res({passthrough:true}) res: ServerResponse) {
    requireOrigin(req);
    await this.db.adminSession.deleteMany({where:{digest:digest(cookie(req,'session'))}});
    setCookie(res,'session','',0);
    return {authenticated:false};
  }
}

@Module({imports:[DatabaseModule,ThrottlerModule.forRoot([{ttl:60000,limit:60}])],controllers:[AdminController],providers:[AdminGuard,SuperAdminGuard],exports:[AdminGuard,SuperAdminGuard]})
export class AdminAuthModule {}
