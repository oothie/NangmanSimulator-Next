/* Sanbujin original wild-core tiger reward adapter.
 * Source of truth: ../vendor/sanbujin/drops/wild-core.js
 * Keep the original bait kinds and drop weight order; do not use drop_engine.wasm
 * for tiger-bone predictions. No save data or seed is embedded here.
 */
(function (root) {
  'use strict';

  const ID_NAME = Object.freeze({
    3065: '호골',
    3088: '호랑이 가죽',
    3921: '호랑이 고기',
    3922: '호편'
  });

  function originalBait(bait) {
    if (bait === 'raw_meat') return 'raw';
    if (bait === 'tiger_meat') return 'tiger';
    throw Error('지원하지 않는 먹이 종류입니다.');
  }

  function checkSeed(seed, name) {
    if (!Number.isSafeInteger(seed) || seed <= 0) {
      throw Error(name + ' 세이브 난수값을 확인할 수 없습니다.');
    }
  }

  function simulate(input) {
    const engine = root.SBJWildDrop;
    if (!engine || typeof engine.predictWithState !== 'function' || typeof engine.draw !== 'function') {
      throw Error('산부진 원본 호골 계산 엔진을 불러오지 못했습니다.');
    }
    if (input.target !== 'tiger') {
      throw Error('이 계산 엔진은 호골 드랍에만 사용합니다.');
    }
    const bait = originalBait(input.bait);
    const count = Number(input.count);
    if (!Number.isInteger(count) || count < 1 || count > 500) {
      throw Error('호골 계산 횟수는 1~500회로 지정하세요.');
    }
    const seeds = { ...(input.seeds || {}) };
    const values = { ...(input.values || {}) };
    checkSeed(seeds.seed_32600, '보상');
    checkSeed(seeds.seed_32601, '호랑이 종류');
    const drought = Number(values.no_drop_3065 ?? 0);
    if (!Number.isSafeInteger(drought) || drought < 0) {
      throw Error('호골 미획득 누적 횟수가 올바르지 않습니다.');
    }
    const initial = {
      seed: seeds.seed_32600,
      tigerSeed: seeds.seed_32601,
      drought,
      sds: { ...seeds },
      eds: {}
    };

    const result = engine.predictWithState(
      initial,
      { kind: 'tigerbone' },
      { count, pad: 0, bait },
      {}
    );

    let rewardSeed = initial.seed;
    let tigerSeed = initial.tigerSeed;
    const runs = result.rows.map((row, index) => {
      const before = row.droughtBefore;
      const bound = bait === 'tiger' ? 3 : 5;
      const kind = engine.draw(tigerSeed, bound);
      tigerSeed = kind.seed;
      const white = row.tiger === '백호' || row.tiger === '白虎';
      const boost = before >= 5 ? 1000 : 1;
      const dropMaximum = white ? 650 + 350 * boost : 600 + 300 * boost;
      const reward = engine.draw(rewardSeed, dropMaximum);
      rewardSeed = reward.seed;
      const itemId = row.itemId;

      return {
        index: index + 1,
        encounter: {
          bait: bait === 'tiger' ? '虎肉' : '普通生肉',
          enraged: bait === 'tiger',
          tiger: row.tiger
        },
        items: itemId ? [{
          id: itemId,
          name: ID_NAME[itemId] || row.itemName || ('아이템 ' + itemId),
          quantity: 1,
          deterministic: true
        }] : [],
        audit: {
          tigerRoll: kind.value,
          tigerRollMaximum: bound,
          dropRoll: reward.value,
          dropMaximum,
          boneMissesBefore: before,
          boneMissesAfter: row.droughtAfter
        },
        uncertain: []
      };
    });

    if (rewardSeed !== result.final.seed || tigerSeed !== result.final.tigerSeed) {
      throw Error('산부진 드랍 계산 후 난수 상태 검증에 실패했습니다.');
    }

    return {
      ok: true,
      value: {
        runs,
        nextSeeds: {
          ...seeds,
          seed_32600: result.final.seed,
          seed_32601: result.final.tigerSeed
        },
        nextValues: {
          ...values,
          no_drop_3065: result.final.drought
        }
      }
    };
  }

  root.NangmanTigerEngine = {
    ensure: () => Promise.resolve(root.SBJWildDrop),
    wildPreview: async input => simulate(input)
  };
})(window);
