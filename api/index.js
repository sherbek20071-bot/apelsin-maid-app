const{Pool}=require('pg');
const pg=new Pool({connectionString:process.env.DATABASE_URL||process.env.POSTGRES_URL,max:3});
const pool={query:(s,p)=>pg.query(s,p),tx:async f=>{const c=await pg.connect();try{await c.query('begin');const r=await f(c);await c.query('commit');return r}catch(e){await c.query('rollback').catch(()=>{});throw e}finally{c.release()}}};
const box=process.env.OWNER_EMAIL||'hello@apelsinmaid.com',send=require('../lib/mail').resend({key:process.env.RESEND_API_KEY,from:process.env.MAIL_FROM||'Apelsin Maid <hello@apelsinmaid.com>'});
module.exports=require('../lib/server')({pool,setupCode:process.env.SETUP_CODE,send,box});
