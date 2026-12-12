/* Read-only wild drop projection from the saved random streams. */
(function (root) {
  'use strict';
  const PROP_ORDER = 'atk_add hit_add def_add hp_add speed_add dodge_add parry_add def_ign unarmed_add sword_add blade_add stick_add hp_back mp_back mp_f dmg_off dmg_ref blood renxing po_parry po_dodge atk_extend xx_prob xx_crit'.split(' ');
  const AFFIX_RANGES = [[75, 95], [95, 110], [110, 120], [120, 125]];
  const asNumber = value => value==null||value===''?NaN:Number(value?.Value ?? value?.value ?? value?.V ?? value?.v ?? value?.Num ?? value?.num ?? value);
  const usable = value => Number.isSafeInteger(value) && value > 0;
  const raw = state => BigInt.asUintN(64, state * 245109059551232n + 48083817484545n);
  const output = state => Number((state >> 17n) & 2147483647n);

  function draw(seed, bound) {
    if (!usable(seed) || !usable(bound)) throw Error('세이브의 드랍 순서를 사용할 수 없습니다');
    const next = output(raw(BigInt(seed) + BigInt(bound))) % 2047483645 + 1;
    return {seed: next, value: next % bound + 1};
  }

  function choose(seed, weights) {
    const hit = draw(seed, weights.reduce((sum, weight) => sum + weight, 0));
    let remaining = hit.value;
    const index = weights.findIndex(weight => (remaining -= weight) <= 0);
    return {seed: hit.seed, index};
  }

// 60014 sfj_enemy: the spear-training battle is selected AFTER the encounter roll.
// GetWuGongId uses the active Taolu; GetWeaponType uses the first equipped type 1..4.
function shifangTraining(role,equipment,remaining){
 if(remaining<=0)return 0;
 const list=v=>Array.isArray(v)?v:v&&typeof v==='object'?Object.values(v):null;
 const number=v=>Number(v?.Value??v?.value??v?.V??v?.v??v);
 const gong=number(role?.GongLi);
 if(Number.isFinite(gong)&&(gong<=0||gong>=80))return 0;
 const skills=list(role?.Taolus);
 if(skills){const active=skills.find(x=>x?.Active===true||x?.Active===1);if(number(active?.ID??0)!==21680)return 0;}
 const gear=list(role?.Equips);
 let weapon=0,unknown=!gear;
 for(const e of gear||[]){
  const type=number(equipment?.[String(e?.ID)]?.type);
  if(!Number.isFinite(type)){unknown=true;continue;}
  if(type>=1&&type<=4){weapon=type;break;}
 }
 if(weapon!==4&&!unknown)return 0;
 if(!skills||!Number.isFinite(gong)||unknown)throw Error('십방집 파랑창 수련 조건을 확인할 장착 무학·무기·공력 데이터가 없습니다.');
 return remaining;
}

/* Normalize only known save representations, without inventing RNG state.
 * Keep the caller's object and nested collections unchanged. */
function normalizeDropSave(input){
 const candidates=[input?.data,input?.save,input].flatMap(v=>Array.isArray(v)?v:[v]);
 const isRecord=v=>v&&typeof v==='object'&&!Array.isArray(v);
 const findRnds=v=>v?.Rnds??v?.rnds??v?.m_tRands??v?.RandData??v?.randData;
 const source=candidates.find(v=>isRecord(v)&&isRecord(findRnds(v)));
 if(!source)return null;
 const unwrap=v=>isRecord(v)?v.Value??v.value??v.V??v.v??v.Num??v.num??v.S??v.s??v.seed:v;
 const scalar=v=>{const x=unwrap(v);return x==null||x===''?undefined:x;};
 const normalizeMap=v=>{
  if(!v||typeof v!=='object')return {};
  const entries=Array.isArray(v)?v.filter(isRecord).map(x=>[x.Key??x.key??x.Name??x.name,x]):Object.entries(v);
  return Object.fromEntries(entries.filter(([k])=>k!=null).map(([k,x])=>[String(k),scalar(x)]));
 };
 const rng=findRnds(source),sds=rng.Sds??rng.sds??rng.Seeds??rng.seeds,eds=rng.Eds??rng.eds;
 const global=source.globalVariable??source.GlobalVariable??source.GlobalVariables??source.GlobalVars;
 const items=source.Items;
 const branch=source.Branch;
 return {...source,Rnds:{...rng,Sds:normalizeMap(sds),Eds:normalizeMap(eds)},globalVariable:normalizeMap(global),
  ...(isRecord(items)?{Items:Object.values(items)}:{}),
  ...(isRecord(branch)?{Branch:Object.fromEntries(Object.entries(branch).map(([key,v])=>[key,isRecord(v)?{...v,step:scalar(v.step??v.Step)}:v]))}:{})};
}
  function open(archive, target) {return openPrepared(normalizeDropSave(archive),target);}
  function openPrepared(top, target) {
    const rnd = top?.Rnds ?? top?.rnds ?? top?.m_tRands ?? top?.RandData ?? top?.randData ?? {};
    const sds = rnd.Sds ?? rnd.sds ?? rnd.Seeds ?? rnd.seeds ?? {};
    const eds = rnd.Eds ?? rnd.eds ?? {};
    const counters = top?.globalVariable ?? top?.GlobalVariable ?? top?.GlobalVariables ?? top?.GlobalVars ?? {};
    const drought = Array.isArray(counters)
      ? counters.find(entry => (entry?.Key ?? entry?.key ?? entry?.Name ?? entry?.name) === 'no_drop_3065')
      : counters.no_drop_3065;
    const flags = Array.isArray(counters) ? Object.fromEntries(counters.map(x => [x?.Key ?? x?.key, asNumber(x)])) : counters;
    const encounter = target.encounter;
    // 60014 sfj_enemy: the hawk event jumps past the normal encounter.
    // In pre-Byeokyu step 20 an encounter is NPC 35206, not 32224.
    const step=key=>asNumber(top?.Branch?.[key]?.step??top?.Branch?.[key]?.Step);
    const shifang=target.npcId===32224?{
      bypass:asNumber(flags?.hawk_out)===5&&step('cl_dragonspear')===99,
      substitute:step('sfj_byjpre')===20,
      mayAdvance:(asNumber(flags?.get_reward_byj)||0)===0,
      trainingRemaining:step('cl_plq')===3?Math.max(0,3-(asNumber(flags?.plq_sfj)||0)):0,
      trainingRole:step('cl_plq')===3?top?.MainRole:null
    }:null;
    return {shifang,roleLevel:asNumber(top?.MainRole?.Level??top?.MainRole?.level),seed: asNumber(sds[target.seedKey]), tigerSeed: asNumber(sds[target.tigerTypeSeedKey]),
      encounterSeed: encounter ? asNumber(sds[encounter.seedKey]) : null,
      encounterScore: encounter ? asNumber(flags?.[encounter.counterKey]) : null,
      // An absent eat_2659 flag means no encounter-boost medicine was used.
      // Only the optional boost defaults to zero; encounter RNG and score must exist.
      encounterBoost: encounter ? (flags?.eat_2659 == null ? 0 : asNumber(flags.eat_2659)) : null,
      drought: Math.max(0, Math.floor(asNumber(drought) || 0)), sds, eds};
  }

  function tiger(state, bait) {
    const bound = bait === 'tiger' ? 3 : 5;
    const kind = draw(state.tigerSeed, bound);
    state.tigerSeed = kind.seed;
    const white = kind.value === bound;
    const boost = state.drought >= 5 ? 1000 : 1;
    const drops = white ? [[3088, 200], [3921, 150], [3065, 350 * boost], [3922, 300]]
      : [[3065, 300 * boost], [3088, 250], [3922, 150], [3921, 200]];
    const hit = choose(state.seed, drops.map(entry => entry[1]));
    state.seed = hit.seed;
    const itemId = drops[hit.index][0], before = state.drought;
    state.drought = itemId === 3065 ? 0 : before + 1;
    return {itemId, itemName: ({3065: '호골', 3088: '호피', 3921: '호랑이 고기', 3922: '호편'})[itemId],
      tiger: white ? '백호' : '맹호', droughtBefore: before, droughtAfter: state.drought};
  }

  function loot(state, target) {
    if (target.kind === 'aidrop') {
      const weights = target.drop.map(entry => entry.weight);
      const hit = choose(state.seed, weights.concat(100 - weights.reduce((a, b) => a + b, 0)));
      state.seed = hit.seed;
      const item = target.drop[hit.index];
      if (!item) return {};
      if (!item.isEquip) return {itemId: item.id, itemName: item.name};
      const quality = choose(state.seed, [1000, 100, 10, 1]);
      state.seed = quality.seed;
      return {itemId: item.id, itemName: item.name, color: quality.index + 1};
    }
    const hit = choose(state.seed, target.branches.map(branch => branch.weight));
    state.seed = hit.seed;
    const branch = target.branches[hit.index];
    if (!branch.equipIds.length) return {};
    const quality = choose(state.seed, branch.colors.map(entry => entry[1]));
    const equip = draw(quality.seed, branch.equipIds.length);
    state.seed = equip.seed;
    return {itemId: branch.equipIds[equip.value - 1], color: branch.colors[quality.index][0]};
  }

  // A normal field battle is NOT a special-NPC reward invocation.
  // Only a successful encounter advances the special NPC's seed lane.
  // Korean 60014 event source: normal stamina-consuming hunts. Nanyang has two role-level branches; other fields use their own saved counter and RNG lane.
  function encounterRoll(state, target) {
    const rule = target.encounter;
    if (!rule || !usable(state.encounterSeed) ||
      !Number.isFinite(state.encounterScore) || !Number.isFinite(state.encounterBoost))
      throw Error('일반 사냥 조우 시드 또는 누적 판정값이 없습니다.');
    const rolled = draw(state.encounterSeed, 1000);
    state.encounterSeed = rolled.seed;
    // nyz_enemy record 2528: >=14 uses no medicine boost and -750/+250.
    const highNanyang=rule.levelSplit!=null&&state.roleLevel>=rule.levelSplit;
    const encounter = rolled.value - (highNanyang?0:state.encounterBoost*10) <= state.encounterScore;
    const scoreBefore = state.encounterScore;
    state.encounterScore += encounter ? (highNanyang?-750:rule.hit??-750) : (highNanyang?250:rule.miss??250);
    return {encounter, encounterRoll: rolled.value, scoreBefore, scoreAfter: state.encounterScore};
  }

  function equipmentSeed(state, cfg, id) {
    // Normal battle rewards without a preconstructed object use Eds or mdrop.
    const perItem = Number(cfg.type) < 10 && Number(cfg.lv) > 80;
    const map = perItem ? state.eds : state.sds;
    const key = perItem ? String(id) : 'mdrop';
    const seed = asNumber(map[key]);
    if (!usable(seed)) return null;
    // Five Korean save receipts (5009 x2, 4609 x2, 5420 x1)
    // confirm one shared per-ID Eds advance for every equipment generation,
    // including non-purple colors. This is still NOT a complete final
    // refinement/mangjeong predictor.
    const next = draw(seed, 99999999);
    map[key] = next.seed;
    return next.value;
  }

// Korean 60014 JHEquipData.initWithID proto12: normal reward with explicit grade.
function generateDropEquipment(cfg,color,initial,roll){
 if(!cfg||!Number.isSafeInteger(initial)||initial<=0||![1,2,3,4].includes(color))return null;
 const keysInOrder='atk_add hit_add def_add hp_add speed_add dodge_add parry_add def_ign unarmed_add sword_add blade_add stick_add hp_back mp_back mp_f dmg_off dmg_ref blood renxing po_parry po_dodge atk_extend xx_prob xx_crit'.split(' ');
 const ranges=[[75,95],[95,110],[110,120],[120,125]],slotPct=[100,75,50],basePct=[0,100,102,105,108];
 let seed=initial;const trace=[],slots=[],base={};
 const next=(bound,kind,key)=>{const r=roll(seed,bound);seed=r.seed??r.after;trace.push({kind,key,bound,value:r.value});return r.value;};
 const pick=(weights,kind)=>{let v=next(weights.reduce((a,b)=>a+b,0),kind);for(let i=0;i<weights.length;i++)if((v-=weights[i])<=0)return i;throw Error('드랍 옵션 가중치 순회 오류');};
 pick([74,20,5,1],'grade'); // Explicit color remains unchanged; original consumes the draw.
 for(const key of ['atk','def','hit','hp','speed','dodge','parry','neijin','gangqi']){
  const aliases=key==='neijin'?['nj_base','neijin','neij']:key==='gangqi'?['gq_base','gangqi']:[key];
  const v=Number(aliases.map(k=>cfg.base?.[k]??cfg[k]).find(x=>x!=null)??0);
  if(v>0){next(1,'base',key);base[key]=Math.floor(v*basePct[color]/100);}
 }
 const keys=keysInOrder.filter(key=>Array.isArray(cfg.exts?.[key])),weights=keys.map(key=>Number(cfg.exts[key][1])||0);
 if(color>1&&!weights.some(w=>w>0))return null;
 for(let i=0;i<color-1;i++){
  const key=keys[pick(weights,'property')],v=Number(cfg.exts[key][0]);
  if(!Number.isFinite(v))throw Error('드랍 옵션 원본 수치 누락');
  const q=pick([70,25,4,1],'quality'),[lo,hi]=ranges[q],factor=lo+next(hi-lo+1,'factor',key)-1;
  const pct=factor*slotPct[i]/100; // PC593–594; multiply/divide again at PC615–616.
  const fixed=v>1&&v<2||v===1&&(key==='mp_f'||key==='mp_back');
  const val=fixed?v:v>1?Math.max(1,v*pct/100):v*pct/100;
  slots.push({position:i+1,key,value:val>1?Math.floor(val):val,quality:q+1,S:null});
 }
 // The parent __RandSeed is assigned by battleResult, then advanced by initWithID.
 // Child JHPropData constructors have independent state; their S remains unknown.
 return {base,slots,trace,seedAfter:seed,equipmentS:seed};
}
  function affixes(cfg,color,initial){return (generateDropEquipment(cfg,color,initial,draw)?.slots||[]).map(x=>({prop:x.key,value:x.value}));}

  function predictWithState(input, target, options, equipment) {
    if (!usable(input.seed) || target.kind === 'tigerbone' && !usable(input.tigerSeed) ||
      target.encounter && (!usable(input.encounterSeed) || !Number.isFinite(input.encounterScore) ||
        !Number.isFinite(input.encounterBoost)))
      throw Error('현재 세이브에 해당 대상의 드랍 또는 특수몹 조우 순서가 없습니다');
    if(target.encounter?.levelSplit!=null&&!Number.isFinite(input.roleLevel))throw Error('남양도 등장 판정에 주인공 레벨 정보가 필요합니다.');
    const state = {...input, sds: {...input.sds}, eds: {...input.eds}};
    if(state.shifang?.bypass)throw Error('십방집 특수 임무 전투가 진행 중입니다. 일반 사냥으로 복귀한 최신 세이브가 필요합니다.');
    let training=shifangTraining(state.shifang?.trainingRole,equipment,state.shifang?.trainingRemaining||0);
    const rows = [];
    for (let index = 0; index < options.pad + options.count; index++) {
      let encounterInfo = null;
      if (target.kind === 'story' && target.encounter) encounterInfo = encounterRoll(state, target);
      const trainingBattle=training>0;
      if(trainingBattle)training--;
      const substituted=!trainingBattle&&encounterInfo?.encounter&&state.shifang?.substitute;
      if(substituted&&state.shifang.mayAdvance&&index+1<options.pad+options.count)
        throw Error('십방집 임무 몬스터 출현 이후 임무 단계가 달라질 수 있습니다. 해당 사냥까지 예측하고 최신 세이브로 다시 계산하세요.');
      const row = trainingBattle||substituted||encounterInfo && !encounterInfo.encounter ? {} :
        target.kind === 'tigerbone' ? tiger(state, options.bait) : loot(state, target);
      if (encounterInfo) Object.assign(row, {spawn: encounterInfo.encounter&&!substituted&&!trainingBattle,
        questSubstitution:!!substituted,questTraining:trainingBattle,
        encounterRoll: encounterInfo.encounterRoll, encounterScoreBefore: encounterInfo.scoreBefore,
        encounterScoreAfter: encounterInfo.scoreAfter});
      // Game table equipment[7200] has appearance data and no combat affixes.
      const cfg = equipment[String(row.itemId)] || (row.itemId === 7200 ? {} : null);
      if (row.color) {
        row.itemName = row.itemName || cfg?.name || '장비 ' + row.itemId;
        if (cfg) {
          const seed = equipmentSeed(state, cfg, row.itemId);
          if (seed != null && options.includeAffixes!==false) row.affixes = affixes(cfg, row.color, seed);
        }
      }
      rows.push({...row, serial: index + 1, padding: index < options.pad});
    }
    return {rows,final:{
      seed:state.seed,tigerSeed:state.tigerSeed,drought:state.drought,
      // Return copied streams only for verification; never mutate archive.
      sds:{...state.sds, ...(target.encounter ? {[target.encounter.seedKey]:state.encounterSeed}: {})},
      encounterScore:state.encounterScore,eds:{...state.eds}
    }};
  }
  function predict(input,target,options,equipment){
    return predictWithState(input,target,options,equipment).rows;
  }

  root.SBJWildDrop = {open,prepare:normalizeDropSave,openPrepared,predict,predictWithState,usable,draw,choose,generateAffixes:affixes,generateDropEquipment:(cfg,color,initial)=>generateDropEquipment(cfg,color,initial,draw)};
})(window);
