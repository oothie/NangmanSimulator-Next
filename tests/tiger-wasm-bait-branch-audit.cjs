/* Synthetic-only tiger WASM bait mapping audit; no real save or seed. */
'use strict';
const fs=require('fs'),vm=require('vm');
const context={window:{},WebAssembly,Uint8Array,Uint32Array,TextEncoder,TextDecoder,
  atob,fetch,Promise,BigInt,console};
context.window=context;
vm.runInNewContext(fs.readFileSync('engine/tiger-wasm-b64.js','utf8'),context);
vm.runInNewContext(fs.readFileSync('engine/tiger-wasm-loader.js','utf8'),context);
const draw=(seed,bound)=>{
 const raw=BigInt.asUintN(64,(BigInt(seed)+BigInt(bound))*245109059551232n+48083817484545n);
 const next=Number((raw>>17n)&2147483647n)%2047483645+1;
 return next%bound+1;
};
(async()=>{
 await context.NangmanTigerEngine.ensure();
 const stats={};
 for(const bait of ['raw_meat','tiger_meat']){
  let v3=0,v5=0,total=0,errors=0,sample=null;
  for(let seed=1;seed<=125;seed++){
   const res=await context.NangmanTigerEngine.wildPreview({
    target:'tiger',bait,count:1,
    seeds:{seed_32601:seed,seed_32600:7654321,seed_hssbz_tiger:0},
    values:{no_drop_3065:0,hss_bz_cf:0,read_2442:0,'2443_tiger':0}
   });
   if(!res||res.ok===false){if(errors++===0)console.log('ERROR_SAMPLE',bait,JSON.stringify(res).slice(0,650));continue;}
   const data=res.value||res,run=data.runs?.[0];
   if(!run){if(errors++===0)console.log('NO_RUN',bait,JSON.stringify(data).slice(0,650));continue;}
   if(!sample)sample=JSON.stringify(run).slice(0,600);
   const white=String(run.encounter?.tiger||run.tiger||'').includes('白虎');
   v3+=Number(white===(draw(seed,3)===3));
   v5+=Number(white===(draw(seed,5)===5));
   total++;
  }
  stats[bait]={total,errors,matchBound3:v3,matchBound5:v5,sample};
 }
 console.log('TIGER_BAIT_WASM_AUDIT',JSON.stringify(stats));
 if(stats.raw_meat.total<100||stats.tiger_meat.total<100)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
