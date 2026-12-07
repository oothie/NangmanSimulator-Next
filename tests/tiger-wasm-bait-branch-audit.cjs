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

 const side={sameSpecies:0,sameDropState:0,sameValues:0,sameDropItems:0,
  rawEncounter:null,tigerEncounter:null,rawNextValues:null,tigerNextValues:null};
 for(let seed=1;seed<=125;seed++){
  const base={target:'tiger',count:1,seeds:{seed_32601:seed,
   seed_32600:7654321,seed_hssbz_tiger:0},
   values:{no_drop_3065:0,hss_bz_cf:0,read_2442:0,'2443_tiger':0}};
  const ra=await context.NangmanTigerEngine.wildPreview({...base,bait:'raw_meat'});
  const ti=await context.NangmanTigerEngine.wildPreview({...base,bait:'tiger_meat'});
  const a=ra.value||ra,b=ti.value||ti;
  if(seed===1){side.rawEncounter=a.runs[0].encounter;side.tigerEncounter=b.runs[0].encounter;
   side.rawNextValues=a.nextValues;side.tigerNextValues=b.nextValues;}
  if(a.runs[0].encounter.tiger===b.runs[0].encounter.tiger){
   side.sameSpecies++;
   if(a.nextSeeds.seed_32600===b.nextSeeds.seed_32600)side.sameDropState++;
   if(JSON.stringify(a.nextValues)===JSON.stringify(b.nextValues))side.sameValues++;
   if(JSON.stringify(a.runs[0].items)===JSON.stringify(b.runs[0].items))side.sameDropItems++;
  }
 }
 console.log('TIGER_BAIT_SIDE_EFFECT_AUDIT',JSON.stringify(side));

 const flagsAudit=[];
 for(const values of [
   {no_drop_3065:0,hss_bz_cf:1,read_2442:0,'2443_tiger':0},
   {no_drop_3065:4,hss_bz_cf:1,read_2442:1,'2443_tiger':0},
   {no_drop_3065:5,hss_bz_cf:0,read_2442:0,'2443_tiger':1}
 ]){
  let matched=0,dropMatch=0,valuesMatch=0,errors=0,whiteAudit=null;
  for(let seed=1;seed<=125;seed++){
   const base={target:'tiger',count:1,seeds:{seed_32601:seed,
     seed_32600:7654321,seed_hssbz_tiger:1234},values};
   const ra=await context.NangmanTigerEngine.wildPreview({...base,bait:'raw_meat'});
   const ti=await context.NangmanTigerEngine.wildPreview({...base,bait:'tiger_meat'});
   if(ra.ok===false||ti.ok===false){errors++;continue;}
   const a=ra.value||ra,b=ti.value||ti;
   if(a.runs[0].encounter.tiger!==b.runs[0].encounter.tiger)continue;
   matched++;
   if(JSON.stringify(a.runs[0].items)===JSON.stringify(b.runs[0].items)&&
      a.nextSeeds.seed_32600===b.nextSeeds.seed_32600)dropMatch++;
   if(JSON.stringify(a.nextValues)===JSON.stringify(b.nextValues))valuesMatch++;
   if(!whiteAudit&&a.runs[0].encounter.tiger.includes('白虎'))
     whiteAudit={dropMax:a.runs[0].audit.dropMaximum,items:a.runs[0].items};
  }
  flagsAudit.push({flags:values,matched,dropMatch,valuesMatch,errors,whiteAudit});
 }
 console.log('TIGER_BAIT_QUEST_FLAGS_AUDIT',JSON.stringify(flagsAudit));


 if(stats.raw_meat.total<100||stats.tiger_meat.total<100)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
