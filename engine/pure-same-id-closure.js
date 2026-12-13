/* Pure-purple native same-ID exchange-only supplement. No paid wash or
 * slot changes; original quick/padded/AWASH searches remain independent. */
(function(root){'use strict';
function run({desiredIds,talents,getState,setState,exchangeTalent,guard,maxDepth=6,maxStates=96}={}){
 const goals=(desiredIds||[]).map(Number),grade=id=>Number(talents?.[id]?.pinzhi);
 if(!goals.length||goals.length>4||new Set(goals).size!==goals.length||goals.some(id=>grade(id)!==4))return {routes:[],attempted:0};
 const clone=x=>JSON.parse(JSON.stringify(x)),key=guard.canonicalJson,original=clone(getState()),originalKey=key(original);
 const hasGoals=s=>goals.every(id=>s.talents.some(t=>Number(t.id)===id));
 const startPills=Number(original.total_pills),startWash=Number(original.total_wash);
 const restore=s=>{if(!setState(clone(s))||key(getState())!==key(s))throw Error('원본 WASM 동일 치환 상태 복원 실패');};
 const actualTo=(before,after,result,index)=>{
  const from=Number(before.talents[index].id),report=String(result?.exchanged_to??'');
  const matches=[...new Set(after.talents.map(t=>Number(t.id)))].filter(id=>String(id)===report||String(talents[id]?.name||'')===report);
  if(matches.length===1)return matches[0];
  const beforeIds=before.talents.map(t=>Number(t.id)),added=after.talents.map(t=>Number(t.id)).filter(id=>!beforeIds.includes(id)&&grade(id)===4);
  if(added.length===1)return added[0];
  if(added.length===0&&after.talents.some(t=>Number(t.id)===from))return from;
  return null;
 };
 let attempted=0,sameIdTransitions=0,verified=0;const queue=[{s:original,actions:[],same:false}],seen=new Set([originalKey+':false']);
 const result=route=>({routes:route?[route]:[],attempted,sameIdTransitions,verified,limited:queue.length>0});
 try{
  if(hasGoals(original))return result(null);
  for(let cursor=0;cursor<queue.length&&cursor<maxStates;cursor++){
   const n=queue[cursor];if(n.actions.length>=maxDepth)continue;
   for(let i=0;i<n.s.talents.length;i++){
    if(grade(Number(n.s.talents[i].id))!==4||attempted>=maxStates*4)continue;
    restore(n.s);attempted++;
    const ret=exchangeTalent(i),after=clone(getState());
    if(!ret||ret.error||key(after)===key(n.s)||Number(after.total_pills)!==startPills||Number(after.total_wash)!==startWash)continue;
    const from=Number(n.s.talents[i].id),to=actualTo(n.s,after,ret,i);
    if(to==null)continue;const same=n.same||from===to;if(from===to)sameIdTransitions++;
    const actions=n.actions.concat({kind:'exchange',from_id:from,to_id:to,from_index:i,from:talents[from]?.name||String(from),to:talents[to]?.name||String(to),wash_no:0,pills_after:0});
    if(hasGoals(after)){
     // Verify the entire path against the original state, including the
     // otherwise invisible luck-state transition, before returning it.
     restore(original);let valid=true;
     for(const a of actions){const before=clone(getState());if(Number(before.talents[a.from_index]?.id)!==a.from_id){valid=false;break;}
      const out=exchangeTalent(a.from_index),next=clone(getState());if(!out||out.error||key(next)===key(before)||actualTo(before,next,out,a.from_index)!==a.to_id||Number(next.total_pills)!==startPills||Number(next.total_wash)!==startWash){valid=false;break;}}
     const final=clone(getState());if(valid&&hasGoals(final)&&key(final)===key(after)){
      verified++;return result({order_ids:goals,actions,final_slots:clone(final.talents),pills:0,washes:0,exchanges:actions.length,pad:0,native_verified:true,optimal:true,strategy:same?'원본 WASM 동일 재능 연쇄 치환':'원본 WASM 무료 연쇄 치환'});
     }
    }
    const signature=key(after)+':'+same;if(!seen.has(signature)&&queue.length<maxStates){seen.add(signature);queue.push({s:after,actions,same});}
   }
  }
  return result(null);
 }finally{restore(original);}
}
root.YYPureSameIdClosure={run};})(typeof self!=='undefined'?self:globalThis);
