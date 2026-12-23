// The emails customers and Bek get, and the call to Resend that sends them.
const Core=require('./core');
const SITE='https://www.apelsinmaid.com';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const isEmail=e=>/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(e||'');
const day=d=>new Intl.DateTimeFormat('en-US',{timeZone:'UTC',weekday:'long',month:'long',day:'numeric'}).format(new Date(d+'T12:00:00Z'));
const when=j=>j.date?`${day(j.date)} at ${Core.nice(j.start)}`:'';
// Anyone can type anything into the booking form, so only something that looks like a name is repeated back in an email.
const first=j=>{const n=String(j.name||'').split(' ')[0];return/^[\p{L}\p{M}'’-]{1,30}$/u.test(n)?n:'there'};
const service=(j,s)=>s.services.find(x=>x.id===j.service)?.name||'Clean';
const place=j=>[[j.address,j.apt].filter(Boolean).join(', '),j.city,[j.state,j.zip].filter(Boolean).join(' ')].filter(Boolean).join(', ');

const row=([k,v])=>`<tr><td style="padding:8px 12px 8px 0;border-top:1px solid #cfe3d6;color:#47614f;vertical-align:top">${esc(k)}</td><td style="padding:8px 0;border-top:1px solid #cfe3d6;font-weight:bold">${esc(v)}</td></tr>`;
const para=x=>`<p style="margin:0 0 14px">${esc(x)}</p>`;
const page=({title,lines=[],rows=[],after=[],button})=>{
 const r=rows.filter(x=>x[1]);
 const text=[title,...lines,r.map(([k,v])=>`${k}: ${v}`).join('\n'),...after,button&&`${button[0]}: ${button[1]}`].filter(Boolean).join('\n\n');
 const table=r.length?`<table style="width:100%;border-collapse:collapse;margin:0 0 16px">${r.map(row).join('')}</table>`:'';
 const link=button?`<p style="margin:20px 0 0"><a href="${esc(button[1])}" style="background:#ff7a14;color:#2b1200;padding:12px 20px;border-radius:99px;text-decoration:none;font-weight:bold;display:inline-block">${esc(button[0])}</a></p>`:'';
 const html=`<!DOCTYPE html><html lang="en"><body style="margin:0;background:#cdeedb;padding:24px 12px;font-family:Arial,sans-serif;color:#03381b"><div style="max-width:520px;margin:auto;background:#fff;border-radius:16px;overflow:hidden"><div style="background:#03381b;color:#fff;padding:18px 24px;font-size:20px;font-weight:bold">Apelsin Maid</div><div style="padding:24px;font-size:16px;line-height:1.5"><h1 style="font-size:24px;line-height:1.2;margin:0 0 14px">${esc(title)}</h1>${lines.map(para).join('')}${table}${after.map(para).join('')}${link}</div></div></body></html>`;
 return{text,html}};

const LETTERS={
 // straight after someone books on the website
 received:(j,s)=>({subject:'We got your cleaning request',...page({
  title:`Hi ${first(j)}, we got your request.`,
  lines:[`${s.owner} is checking it now and will come back with your price, usually within a couple of hours. Your clean isn’t confirmed until you hear from us.`],
  rows:[['Clean',service(j,s)],['When',when(j)||'We’ll pick a time together']],
  after:[`Questions? Call or text ${s.phone}, or just reply to this email.`]})}),
 // to Bek, at the same moment. Door codes stay in the admin.
 alert:(j,s)=>({subject:`New booking: ${j.name}, ${when(j)||'no day picked'}`.replace(/\s+/g,' '),...page({
  title:'New booking request',
  rows:[['Name',j.name],['Phone',j.phone],['Email',j.email],['Clean',service(j,s)],['When',when(j)||'No day picked'],['Address',place(j)],['Your price list says',j.price?`$${j.price}`:''],['They wrote',j.customerNote],['Texts okay',j.sms?'Yes':'No']],
  button:['Open the admin',SITE+'/admin']})}),
 // when Bek marks the job Booked, and again if the day, time or address changes
 confirmed:(j,s,changed)=>({subject:changed?`Your clean has changed: ${when(j)}`:`You’re booked: ${when(j)}`,...page({
  title:changed?`Hi ${first(j)}, here are your new details.`:`You’re booked, ${first(j)}!`,
  rows:[['Clean',service(j,s)],['When',when(j)],['Where',place(j)],['Price',j.price?`$${j.price}, paid after the clean`:'']],
  after:[s.policy[0],`Need to change something? Call or text ${s.phone}, or reply to this email.`].filter(Boolean),
  button:['Read our terms',SITE+'/terms']})})};

// What to send for one job. box is Bek's own address. Anyone without a working email is skipped.
const letters=(job,s,{kinds,changed},box)=>kinds.map(kind=>{
 const mine=kind==='alert',to=mine?box:job.email,replyTo=mine?job.email:box;
 return isEmail(to)?{kind,to,...(isEmail(replyTo)?{replyTo}:{}),...LETTERS[kind](job,s,changed)}:null}).filter(Boolean);

// No key means emails are switched off.
const resend=({key,from})=>key?async m=>{
 const r=await fetch('https://api.resend.com/emails',{method:'POST',signal:AbortSignal.timeout(5000),headers:{authorization:'Bearer '+key,'content-type':'application/json'},body:JSON.stringify({from,to:[m.to],subject:m.subject,html:m.html,text:m.text,reply_to:m.replyTo})});
 if(!r.ok)throw Error(`Resend ${r.status}: ${(await r.text()).slice(0,200)}`)}:null;
module.exports={letters,resend};
