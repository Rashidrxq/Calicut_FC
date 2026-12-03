import {randomBytes,scrypt,timingSafeEqual} from 'node:crypto';
const N=131072,r=8,p=1,maxmem=160*1024*1024;
const derive=(password:string,salt:Buffer)=>new Promise<Buffer>((resolve,reject)=>scrypt(password,salt,64,{N,r,p,maxmem},(error,key)=>error?reject(error):resolve(key)));
export const normalizeEmail=(value:unknown)=>typeof value==='string'&&value.length<=254?value.trim().toLowerCase():'';
export const validEmail=(value:string)=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
export const validPassword=(value:unknown):value is string=>typeof value==='string'&&value.length>=15&&Buffer.byteLength(value,'utf8')<=256;
export async function hashPassword(password:string){if(!validPassword(password))throw new Error('Invalid password length');const salt=randomBytes(16);return 'scrypt:v1:'+salt.toString('hex')+':'+(await derive(password,salt)).toString('hex')}
export async function verifyPassword(password:string,stored:string|null|undefined){const match=stored?.match(/^scrypt:v1:([0-9a-f]{32}):([0-9a-f]{128})$/);const salt=match?Buffer.from(match[1],'hex'):Buffer.alloc(16);const expected=match?Buffer.from(match[2],'hex'):Buffer.alloc(64);const actual=await derive(password,salt);return timingSafeEqual(actual,expected)&&!!match}
let running=0;
export async function boundedPasswordWork<T>(work:()=>Promise<T>):Promise<T>{if(running>=2)throw new Error('Password worker busy');running++;try{return await work()}finally{running--}}
