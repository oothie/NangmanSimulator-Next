/* VIP detection adapted from yy-sim 2026-12-27 daily panel.
 * GoldStep is not a VIP level. Evidence without a direct value is an estimate. */
(function(root){
'use strict';
const thresholds=[0,200,1000,5000,20000,50000],refresh=[3,9,12,16,21,27],bag=[200,250,300,350,400,500],dungeon=[3,3,4,4,5,6];
function number(v,depth=0){
 if(v==null||v===''||depth>5)return null;
 if(typeof v==='object')return number(v.val??v.Val??v.n??v.N??v.Two??v.two??v[1]??v[0],depth+1);
 if(typeof v==='boolean')return null;
 const n=Number(v);return Number.isFinite(n)&&n>=0?n:null;
}
function detect(save,player){
 const s=save||{};
 for(const key of ['VIP','Vip','vip','VipLevel','VIPLevel']){
  const n=number(s[key]);if(Number.isInteger(n)&&n>=0&&n<=5)return {vip:n,exact:true,via:'세이브 VIP'};
 }
 if(typeof player==='string'){try{player=JSON.parse(player)}catch{player=null}}
 if(typeof s.player==='string'&&!player){try{player=JSON.parse(s.player)}catch{}}
 const gold=number(s.GoldSum??s.goldsum??s.goldSum??s._server?.goldsum??s._server?.GoldSum??player?.goldsum??player?.GoldSum??s.player?.goldsum??s.player?.GoldSum);
 let vip=gold===null?0:thresholds.filter(x=>gold>=x).length-1,via=gold===null?'미확인':'누적 충전액',exact=gold!==null;
 const fresh=number(s.RandShop?.Fresh)||0;
 const items=Array.isArray(s.Items)?s.Items.filter(x=>!x?.ForTop).length:0;
 const occupied=Math.max(0,items-(number(s.BagMore)||0));
 const fuben=number((s.globalVariable||s.GlobalVariable||{}).num_fuben)||0;
 // num_fuben is total remaining runs, not VIP bonus runs (base 3).
 // Infer the minimum level whose total cap can accommodate the observed count.
 for(const [test,name] of [[i=>fresh>refresh[i-1],'암시장 갱신 횟수'],[i=>occupied>bag[i-1],'가방 슬롯'],[i=>fuben>dungeon[i-1],'관문 횟수']]){
  for(let i=1;i<=5;i++)if(test(i)&&i>vip){vip=i;exact=false;via=name+' 최소 등급 추정'}
 }
 return {vip,exact,via,known:gold!==null||vip>0};
}
root.NangmanSaveVip={detect};
if(typeof module!=='undefined')module.exports={detect};
})(typeof window!=='undefined'?window:globalThis);
