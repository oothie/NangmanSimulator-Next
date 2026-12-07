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

 const orderStats={normal:{matched:0,wasmCorrect:0,originalCorrect:0,mismatches:[]},
   white:{matched:0,wasmCorrect:0,originalCorrect:0,mismatches:[]}};
 const chooseItem=(white,roll,boost)=>{
   const entries=white?[[3088,200],[3921,150],[3065,350*boost],[3922,300]]
     :[[3065,300*boost],[3088,250],[3922,150],[3921,200]];
   let remain=roll;for(const [id,weight] of entries){remain-=weight;if(remain<=0)return id;}return 0;
 };
 const legacyItem=(white,roll,boost)=>{
   const entries=white?[[3088,200],[3921,150],[3065,350*boost],[3922,300]]
     :[[3065,300*boost],[3088,250],[3921,200],[3922,150]];
   let remain=roll;for(const [id,weight] of entries){remain-=weight;if(remain<=0)return id;}return 0;
 };
 for(let seed=1;seed<=500;seed++){
  const res=await context.NangmanTigerEngine.wildPreview({
    target:'tiger',bait:'tiger_meat',count:1,
    seeds:{seed_32601:seed*1777+19,seed_32600:seed*437+29,seed_hssbz_tiger:0},
    values:{no_drop_3065:0,hss_bz_cf:0,read_2442:0,'2443_tiger':0}
  });
  if(res.ok===false)throw Error(JSON.stringify(res));
  const x=(res.value||res).runs[0],white=x.encounter.tiger.includes('白虎');
  const record=orderStats[white?'white':'normal'];record.matched++;
  const got=x.items.find(it=>[3065,3088,3921,3922].includes(it.id))?.id||0;
  const oldItem=chooseItem(white,x.audit.dropRoll,1);
  const wasmItem=legacyItem(white,x.audit.dropRoll,1);
  record.originalCorrect+=Number(got===oldItem);
  record.wasmCorrect+=Number(got===wasmItem);
  if(got!==oldItem&&record.mismatches.length<5)record.mismatches.push({
    roll:x.audit.dropRoll,got,expected:oldItem,wasmTable:wasmItem});
 }
 console.log('TIGER_REWARD_ORDER_AUDIT',JSON.stringify(orderStats));



 if(stats.raw_meat.total<100||stats.tiger_meat.total<100)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
