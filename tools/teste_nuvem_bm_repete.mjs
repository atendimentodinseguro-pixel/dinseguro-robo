import fs from 'fs';
const s=fs.readFileSync(process.argv[2],'utf8'); const src=s.match(/async function bmApi\(env[^\n]*/)[0];
const bmTok=async()=>'x'.repeat(30); let seq=[]; let n=0;
globalThis.fetch=async()=>{const st=seq[n++]; return {status:st, text:async()=>'{"ok":1}'};};
const bmApiF=eval('('+src.replace(/^async function bmApi/,'async function')+')');
let ok=0,err=0; const t=async(nome,s0,env,esp,chamadas,metodo='GET')=>{seq=s0;n=0;const r=await bmApiF(env,metodo,'/chats');const c=r.http===esp&&n===chamadas;c?ok++:err++;console.log(c?'ok':'ERRO',nome,r.http,n);};
await t('401 depois 200 → passa na 2ª',[401,200],{},200,2);
await t('200 direto → 1 chamada',[200],{},200,1);
await t('401 duas vezes → 401',[401,401],{},401,2);
await t('404 não repete',[404],{},404,1);
await t('BM_REPETE=0 não repete',[401,200],{BM_REPETE:'0'},401,1);
await t('POST 500 não repete (não duplicar)',[500,200],{},500,1,'POST');
await t('POST 401 repete',[401,200],{},200,2,'POST');
console.log(ok+' certos · '+err+' errados');
// uso: node tools/teste_nuvem_bm_repete.mjs nuvem/worker.js
