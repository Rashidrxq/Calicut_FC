export function environment(env: NodeJS.ProcessEnv = process.env) {
 const port = Number(env.PORT ?? '3001');
 const host = env.HOST ?? '127.0.0.1';
 const mode = env.NODE_ENV ?? 'development';
 if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid PORT');
 if (!['development','test','production'].includes(mode)) throw new Error('Invalid NODE_ENV');
 if (!host.trim() || /\s/.test(host)) throw new Error('Invalid HOST');
 if (env.DATABASE_URL) {
  const url = new URL(env.DATABASE_URL);
  if (!['postgresql:','postgres:'].includes(url.protocol) || !url.hostname || !url.pathname.slice(1)) throw new Error('Invalid DATABASE_URL');
 } else if(mode==='production') throw new Error('DATABASE_URL required');
 return {port,host,mode};
}
