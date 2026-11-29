// 星穹貨幣戰爭・連線對弈 — 共用遊戲資料
// 角色 / 羈絆 / 裝備 / 經濟常數。伺服器與前端共用同一份定義。
// 本作是粉絲創作，非官方遊戲；角色名稱與世界觀屬於米哈遊。

export const GAME = {
  version: '2.0.0',
  startHp: 100,
  startGold: 8,
  startLevel: 3,
  maxLevel: 9,
  minPlayers: 2,
  maxPlayers: 8,
  shopSize: 5,
  benchSize: 9,
  boardRows: 2,
  boardCols: 7,
  rerollCost: 2,
  xpBuyCost: 4,
  xpBuyAmount: 4,
  xpPerRound: 2,
  prepMs: 45000,
  startMs: 4000,
  combatMaxMs: 26000,
  resultMs: 5000,
  maxRounds: 24,
  itemRounds: [3, 6, 9, 12, 15, 18],
  itemSlots: 2,
  interestCap: 5,
  boardSize: 14,
  pveRounds: [1, 2, 6, 10, 14, 18]
};

// 升到下一級所需經驗（索引 = 目前等級）
export const XP_TO_NEXT = { 3: 6, 4: 10, 5: 20, 6: 36, 7: 56, 8: 80, 9: 0 };

// 各等級商店費用機率（1~5 費，總和 100）
export const SHOP_ODDS = {
  3: [70, 30, 0, 0, 0],
  4: [55, 35, 10, 0, 0],
  5: [45, 35, 18, 2, 0],
  6: [35, 35, 25, 5, 0],
  7: [22, 35, 30, 12, 1],
  8: [15, 25, 35, 20, 5],
  9: [10, 15, 30, 30, 15]
};

// 每個費用角色的共用牌池數量
export const POOL_SIZE = { 1: 22, 2: 18, 3: 15, 4: 12, 5: 8 };

// 升星倍率（星級 1→2→3）
export const STAR_MULT = { hp: 1.8, atk: 1.8, def: 1.4 };
export const SELL_MULT = [0, 1, 3, 9];

export const ELEMENTS = {
  physical: { name: '物理', color: '#e8e4f2' },
  fire: { name: '火', color: '#ff8a5b' },
  ice: { name: '冰', color: '#7fdcff' },
  lightning: { name: '雷', color: '#c49bff' },
  wind: { name: '風', color: '#7ef0c0' },
  quantum: { name: '量子', color: '#8f8bff' },
  imaginary: { name: '虛數', color: '#ffd76a' }
};

export const COST_COLOR = {
  1: '#b9c3d6',
  2: '#6fdc8c',
  3: '#64b5ff',
  4: '#c08bff',
  5: '#ffc14d'
};

export const COST_NAME = { 1: '白', 2: '綠', 3: '藍', 4: '紫', 5: '金' };

export const TRAITS = {
  express: {
    name: '星穹列車',
    icon: '🚄',
    color: '#7fd7ff',
    thresholds: [3, 5],
    desc: ['全隊生命 +12%', '全隊生命 +25%，終結技傷害 +20%']
  },
  belobog: {
    name: '貝洛伯格',
    icon: '❄️',
    color: '#8fd8ff',
    thresholds: [3, 5],
    desc: ['全隊防禦 +25%，開場護盾 8%', '全隊防禦 +50%，開場護盾 15%']
  },
  xianzhou: {
    name: '仙舟',
    icon: '⚡',
    color: '#c49bff',
    thresholds: [3, 5],
    desc: ['神君每 3.5 秒攻擊 2 名敵人', '神君每 3.2 秒攻擊 3 名敵人，傷害提高']
  },
  hunter: {
    name: '星核獵手',
    icon: '🎯',
    color: '#ff7f9e',
    thresholds: [2, 4],
    desc: ['全隊暴擊率 +20%，暴擊傷害 +20%', '全隊暴擊率 +35%，暴擊傷害 +45%']
  },
  ranger: {
    name: '巡海遊俠',
    icon: '🏴‍☠️',
    color: '#7ef0c0',
    thresholds: [2, 4],
    desc: ['全隊攻擊速度 +15%', '全隊攻擊速度 +30%']
  },
  break: {
    name: '擊破',
    icon: '💥',
    color: '#ffb45b',
    thresholds: [2, 4],
    desc: ['無視 20% 防禦，對半血以下敵人 +15% 傷害', '無視 40% 防禦，對半血以下敵人 +30% 傷害']
  },
  harmony: {
    name: '同諧',
    icon: '🎵',
    color: '#ffd76a',
    thresholds: [2, 3],
    desc: ['全隊攻擊力 +12%', '全隊攻擊力 +25%']
  },
  abundance: {
    name: '豐饒',
    icon: '🌿',
    color: '#7ef0a0',
    thresholds: [2, 3],
    desc: ['全隊每秒回復 1.5% 生命', '全隊每秒回復 3% 生命']
  },
  preservation: {
    name: '存護',
    icon: '🛡️',
    color: '#9ec7ff',
    thresholds: [2, 3],
    desc: ['開場獲得 10% 生命護盾', '開場獲得 18% 生命護盾']
  },
  nihility: {
    name: '虛無',
    icon: '🌀',
    color: '#b18cff',
    thresholds: [2, 3],
    desc: ['敵方防禦 -15%，每秒流失 1% 生命', '敵方防禦 -30%，每秒流失 2% 生命']
  },
  destruction: {
    name: '毀滅',
    icon: '🔥',
    color: '#ff8a5b',
    thresholds: [2, 3],
    desc: ['普攻濺射 25% 傷害', '普攻濺射 40% 傷害']
  },
  elation: {
    name: '歡愉',
    icon: '🎭',
    color: '#ff9ed2',
    thresholds: [2],
    desc: ['攻擊時 30% 機率追加一次 60% 傷害']
  },
  erudition: {
    name: '智識',
    icon: '📚',
    color: '#8f8bff',
    thresholds: [2],
    desc: ['每第 5 次攻擊對全體造成 90% 攻擊力傷害']
  }
};

// 羈絆校正：分成「陣營」與「流派」，並把角色放回正確的陣營／命途。
// 舊資料的角色羈絆有許多錯配（例如希兒被放進星核獵手、馭空被放進星穹列車），這裡統一覆蓋。
Object.assign(TRAITS, {
  express: {
    name: '星穹列車', icon: '🚄', color: '#7fd7ff', group: 'faction',
    thresholds: [2, 3],
    desc: ['全隊生命 +12%，終結技傷害 +10%', '全隊生命 +25%，終結技傷害 +20%']
  },
  belobog: {
    name: '貝洛伯格', icon: '❄️', color: '#8fd8ff', group: 'faction',
    thresholds: [3, 5],
    desc: ['全隊防禦 +25%，開場護盾 8%', '全隊防禦 +50%，開場護盾 15%']
  },
  xianzhou: {
    name: '仙舟', icon: '⚡', color: '#c49bff', group: 'faction',
    thresholds: [3, 5],
    desc: ['神君每 3.5 秒攻擊 2 名敵人', '神君每 3.2 秒攻擊 3 名敵人，傷害提高']
  },
  hunter: {
    name: '星核獵手', icon: '🎯', color: '#ff7f9e', group: 'faction',
    thresholds: [2, 3],
    desc: ['全隊攻擊力 +12%', '全隊攻擊力 +22%']
  },
  ranger: {
    name: '巡海遊俠', icon: '🏴‍☠️', color: '#7ef0c0', group: 'faction',
    thresholds: [2, 3],
    desc: ['全隊攻擊速度 +15%', '全隊攻擊速度 +30%']
  },
  ipc: {
    name: '星際和平公司', icon: '🏢', color: '#ffd76a', group: 'faction',
    thresholds: [2, 3],
    desc: ['全隊攻擊力 +10%，暴擊傷害 +10%', '全隊攻擊力 +18%，暴擊傷害 +20%']
  },
  space: {
    name: '太空站', icon: '🛰️', color: '#7fdcff', group: 'faction',
    thresholds: [2],
    desc: ['全隊開場能量 +30']
  },
  genius: {
    name: '天才俱樂部', icon: '🧠', color: '#c49bff', group: 'faction',
    thresholds: [2],
    desc: ['全隊終結技傷害 +25%']
  },
  penacony: {
    name: '匹諾康尼', icon: '🎠', color: '#ff9ed2', group: 'faction',
    thresholds: [2],
    desc: ['全隊攻擊力 +15%，開場能量 +20']
  },
  masked: {
    name: '假面愚者', icon: '🎭', color: '#ff9ed2', group: 'faction',
    thresholds: [2],
    desc: ['攻擊時 35% 機率追加一次 70% 傷害']
  },
  hunt: {
    name: '巡獵', icon: '🏹', color: '#8fd8ff', group: 'path',
    thresholds: [2, 4],
    desc: ['全隊暴擊率 +20%，暴擊傷害 +20%', '全隊暴擊率 +35%，暴擊傷害 +45%']
  },
  break: {
    name: '擊破', icon: '💥', color: '#ffb45b', group: 'path',
    thresholds: [2, 3],
    desc: ['無視 20% 防禦，對半血以下敵人 +15% 傷害', '無視 40% 防禦，對半血以下敵人 +30% 傷害']
  },
  harmony: {
    name: '同諧', icon: '🎵', color: '#ffd76a', group: 'path',
    thresholds: [2, 4],
    desc: ['全隊攻擊力 +12%', '全隊攻擊力 +25%']
  },
  abundance: {
    name: '豐饒', icon: '🌿', color: '#7ef0a0', group: 'path',
    thresholds: [2, 3],
    desc: ['全隊每秒回復 1.5% 生命', '全隊每秒回復 3% 生命']
  },
  preservation: {
    name: '存護', icon: '🛡️', color: '#9ec7ff', group: 'path',
    thresholds: [2, 3],
    desc: ['開場獲得 10% 生命護盾', '開場獲得 18% 生命護盾']
  },
  nihility: {
    name: '虛無', icon: '🌀', color: '#b18cff', group: 'path',
    thresholds: [2, 4],
    desc: ['敵方防禦 -15%，每秒流失 1% 生命', '敵方防禦 -30%，每秒流失 2% 生命']
  },
  destruction: {
    name: '毀滅', icon: '🔥', color: '#ff8a5b', group: 'path',
    thresholds: [2, 3],
    desc: ['普攻濺射 25% 傷害', '普攻濺射 40% 傷害']
  },
  erudition: {
    name: '智識', icon: '📚', color: '#8f8bff', group: 'path',
    thresholds: [2, 4],
    desc: ['每第 5 次攻擊對全體造成 90% 攻擊力傷害', '每第 5 次攻擊對全體造成 150% 攻擊力傷害']
  }
});
delete TRAITS.elation;

// 每個角色：cost 費用、traits 羈絆、element 屬性、pos 建議站位、stats 一星數值、ult 終結技型態
export const UNITS = [
  // ── 1 費 ─────────────────────────────────────────────
  {
    id: 'march7th', name: '三月七', title: '星穹列車・禦寒衛士', cost: 1,
    traits: ['preservation', 'express'], element: 'ice', emoji: '🛡️', pos: 'front',
    stats: { hp: 660, atk: 50, def: 48, spd: 0.70 },
    ult: 'shield', ultName: '冰刻箭雨', skill: '為全隊附上冰晶護盾，吸收傷害。'
  },
  {
    id: 'danheng', name: '丹恆', title: '星穹列車・冷面槍手', cost: 1,
    traits: ['destruction', 'express'], element: 'wind', emoji: '🐉', pos: 'front',
    stats: { hp: 600, atk: 62, def: 30, spd: 0.80 },
    ult: 'blast', ultName: '雲雷破', skill: '凝聚風雷，對單體與另一名敵人造成重擊。'
  },
  {
    id: 'hook', name: '虎克', title: '地火・孩子王', cost: 1,
    traits: ['destruction', 'belobog'], element: 'fire', emoji: '🔥', pos: 'front',
    stats: { hp: 620, atk: 65, def: 26, spd: 0.78 },
    ult: 'aoe', ultName: '好戲開場！', skill: '引爆全場，對所有敵人造成火焰傷害。'
  },
  {
    id: 'natasha', name: '娜塔莎', title: '地火・醫生', cost: 1,
    traits: ['abundance', 'belobog'], element: 'physical', emoji: '🩺', pos: 'back',
    stats: { hp: 580, atk: 46, def: 32, spd: 0.75 },
    ult: 'heal', ultName: '愛與療癒', skill: '治療生命最低的隊友，並小幅治療全隊。'
  },
  {
    id: 'pela', name: '佩拉', title: '銀鬃鐵衛・情報官', cost: 1,
    traits: ['nihility', 'belobog'], element: 'ice', emoji: '📋', pos: 'back',
    stats: { hp: 560, atk: 52, def: 28, spd: 0.82 },
    ult: 'aoe', ultName: '情報封鎖', skill: '以冰彈轟炸敵陣，全體受傷。'
  },
  {
    id: 'asta', name: '艾絲妲', title: '星穹列車・領航員', cost: 1,
    traits: ['harmony', 'express'], element: 'fire', emoji: '✨', pos: 'back',
    stats: { hp: 600, atk: 48, def: 30, spd: 0.85 },
    ult: 'buff', ultName: '星幕華彩', skill: '點亮星幕，全隊攻擊力大幅提升。'
  },
  {
    id: 'tingyun', name: '停雲', title: '仙舟羅浮・商會代表', cost: 1,
    traits: ['harmony', 'xianzhou'], element: 'lightning', emoji: '🦊', pos: 'back',
    stats: { hp: 570, atk: 50, def: 26, spd: 0.88 },
    ult: 'buff', ultName: '雷雲聚勢', skill: '引雷入陣，全隊攻擊力提升。'
  },
  {
    id: 'sushang', name: '素裳', title: '雲騎軍・新兵', cost: 1,
    traits: ['break', 'xianzhou'], element: 'physical', emoji: '🗡️', pos: 'front',
    stats: { hp: 610, atk: 60, def: 24, spd: 0.80 },
    ult: 'blast', ultName: '雲騎破陣', skill: '雲騎劍法，對兩名敵人造成擊破傷害。'
  },

  // ── 2 費 ─────────────────────────────────────────────
  {
    id: 'seele', name: '希兒', title: '地火・蝴蝶', cost: 2,
    traits: ['hunter', 'ranger'], element: 'quantum', emoji: '🦋', pos: 'front',
    stats: { hp: 680, atk: 72, def: 28, spd: 0.95 },
    ult: 'drain', ultName: '亂蝶', skill: '瞬身突刺，重創目標並回復自身生命。'
  },
  {
    id: 'guinaifen', name: '桂乃芬', title: '仙舟羅浮・街頭藝人', cost: 2,
    traits: ['nihility', 'xianzhou'], element: 'fire', emoji: '🧨', pos: 'back',
    stats: { hp: 650, atk: 66, def: 30, spd: 0.82 },
    ult: 'aoe', ultName: '熱烈歡迎', skill: '煙火齊放，全體敵人受到火焰傷害。'
  },
  {
    id: 'qingque', name: '青雀', title: '太卜司・占卜師', cost: 2,
    traits: ['erudition', 'xianzhou'], element: 'quantum', emoji: '🀄', pos: 'back',
    stats: { hp: 640, atk: 70, def: 26, spd: 0.84 },
    ult: 'aoe', ultName: '四幺暗刻', skill: '牌局成立，對全體敵人造成量子傷害。'
  },
  {
    id: 'sampo', name: '桑博', title: '假面愚者・商人', cost: 2,
    traits: ['elation', 'belobog'], element: 'wind', emoji: '🎭', pos: 'back',
    stats: { hp: 660, atk: 64, def: 32, spd: 0.86 },
    ult: 'aoe', ultName: '有啥賣啥', skill: '丟出所有存貨，對全體敵人造成風傷害。'
  },
  {
    id: 'xueyi', name: '雪衣', title: '十王司・判官', cost: 2,
    traits: ['break', 'belobog'], element: 'quantum', emoji: '⚙️', pos: 'front',
    stats: { hp: 700, atk: 74, def: 30, spd: 0.78 },
    ult: 'blast', ultName: '破魔', skill: '索命鐵鏈，對兩名敵人造成擊破傷害。'
  },
  {
    id: 'yukong', name: '馭空', title: '仙舟羅浮・天舶司', cost: 2,
    traits: ['harmony', 'xianzhou'], element: 'imaginary', emoji: '🏹', pos: 'back',
    stats: { hp: 640, atk: 62, def: 28, spd: 0.90 },
    ult: 'buff', ultName: '拉弓滿弦', skill: '號令全隊，攻擊力提升。'
  },

  // ── 3 費 ─────────────────────────────────────────────
  {
    id: 'yanqing', name: '彥卿', title: '雲騎軍・劍首', cost: 3,
    traits: ['hunter', 'xianzhou'], element: 'ice', emoji: '⚔️', pos: 'front',
    stats: { hp: 780, atk: 88, def: 36, spd: 0.92 },
    ult: 'blast', ultName: '萬劍歸一', skill: '萬劍齊發，對兩名敵人造成冰霜重擊。'
  },
  {
    id: 'luocha', name: '羅剎', title: '化外行商・棺槨', cost: 3,
    traits: ['abundance', 'xianzhou'], element: 'imaginary', emoji: '⚰️', pos: 'back',
    stats: { hp: 760, atk: 72, def: 34, spd: 0.85 },
    ult: 'heal', ultName: '榮枯一瞬', skill: '綻放生機，大量治療生命最低的隊友。'
  },
  {
    id: 'kafka', name: '卡芙卡', title: '星核獵手・命運', cost: 3,
    traits: ['nihility', 'hunter'], element: 'lightning', emoji: '🕷️', pos: 'back',
    stats: { hp: 740, atk: 84, def: 32, spd: 0.88 },
    ult: 'aoe', ultName: '月光摩利', skill: '雷網展開，對全體敵人造成持續傷害。'
  },
  {
    id: 'silverwolf', name: '銀狼', title: '星核獵手・駭客', cost: 3,
    traits: ['hunter', 'ranger'], element: 'quantum', emoji: '🐺', pos: 'back',
    stats: { hp: 760, atk: 82, def: 30, spd: 0.95 },
    ult: 'blast', ultName: '帳號封禁', skill: '植入病毒，對兩名敵人造成量子重擊。'
  },
  {
    id: 'clara', name: '克拉拉', title: '地火・守護者', cost: 3,
    traits: ['destruction', 'belobog'], element: 'physical', emoji: '🤖', pos: 'front',
    stats: { hp: 880, atk: 80, def: 48, spd: 0.72 },
    ult: 'shield', ultName: '因為我弱', skill: '呼喚史瓦羅，為全隊張開護盾。'
  },
  {
    id: 'huohuo', name: '藿藿', title: '十王司・見習判官', cost: 3,
    traits: ['abundance', 'xianzhou'], element: 'wind', emoji: '🧧', pos: 'back',
    stats: { hp: 720, atk: 66, def: 30, spd: 0.92 },
    ult: 'heal', ultName: '尾巴大爺', skill: '驅邪祈福，治療全隊並解除恐懼。'
  },
  {
    id: 'boothill', name: '波提歐', title: '巡海遊俠・牛仔', cost: 3,
    traits: ['ranger', 'break'], element: 'physical', emoji: '🤠', pos: 'front',
    stats: { hp: 800, atk: 90, def: 30, spd: 0.90 },
    ult: 'blast', ultName: '一槍一個', skill: '拔出左輪，對兩名敵人造成擊破重擊。'
  },

  // ── 4 費 ─────────────────────────────────────────────
  {
    id: 'acheron', name: '黃泉', title: '巡海遊俠・無', cost: 4,
    traits: ['nihility', 'hunter'], element: 'lightning', emoji: '🌸', pos: 'front',
    stats: { hp: 950, atk: 118, def: 40, spd: 0.88 },
    ult: 'blast', ultName: '殘夢', skill: '一刀兩斷，對兩名敵人造成毀滅性的雷傷害。'
  },
  {
    id: 'sparkle', name: '花火', title: '假面愚者・導演', cost: 4,
    traits: ['elation', 'harmony'], element: 'quantum', emoji: '🎪', pos: 'back',
    stats: { hp: 900, atk: 95, def: 34, spd: 1.0 },
    ult: 'buff', ultName: '假面遊戲', skill: '上演一場鬧劇，全隊攻擊力大幅提升。'
  },
  {
    id: 'firefly', name: '流螢', title: '星核獵手・螢火', cost: 4,
    traits: ['break', 'hunter'], element: 'fire', emoji: '🦋', pos: 'front',
    stats: { hp: 980, atk: 108, def: 38, spd: 0.92 },
    ult: 'blast', ultName: '完全燃燒', skill: '點燃生命，對兩名敵人造成高額擊破傷害。'
  },
  {
    id: 'aventurine', name: '砂金', title: '戰略投資部・總監', cost: 4,
    traits: ['preservation', 'express'], element: 'imaginary', emoji: '🎲', pos: 'front',
    stats: { hp: 1050, atk: 90, def: 56, spd: 0.80 },
    ult: 'shield', ultName: '賭上一切', skill: '擲出籌碼，為全隊附上厚實的護盾。'
  },
  {
    id: 'jingliu', name: '鏡流', title: '雲騎軍・劍首', cost: 4,
    traits: ['destruction', 'xianzhou'], element: 'ice', emoji: '🌙', pos: 'front',
    stats: { hp: 940, atk: 120, def: 34, spd: 0.95 },
    ult: 'aoe', ultName: '月光', skill: '月華傾瀉，對全體敵人造成寒冰傷害。'
  },
  {
    id: 'ruanmei', name: '阮・梅', title: '天才俱樂部・學者', cost: 4,
    traits: ['erudition', 'express'], element: 'ice', emoji: '🎻', pos: 'back',
    stats: { hp: 880, atk: 100, def: 32, spd: 0.90 },
    ult: 'buff', ultName: '生死寂滅', skill: '撥動琴弦，全隊攻擊力大幅提升。'
  },

  // ── 5 費 ─────────────────────────────────────────────
  {
    id: 'jade', name: '翡翠', title: '戰略投資部・主管', cost: 5,
    traits: ['preservation', 'express'], element: 'quantum', emoji: '💎', pos: 'back',
    stats: { hp: 1150, atk: 125, def: 50, spd: 0.85 },
    ult: 'shield', ultName: '典當未來', skill: '以未來為抵押，為全隊附上巨額護盾。'
  },
  {
    id: 'topaz', name: '托帕', title: '戰略投資部・專員', cost: 5,
    traits: ['hunter', 'ranger'], element: 'fire', emoji: '🐷', pos: 'back',
    stats: { hp: 1100, atk: 140, def: 36, spd: 0.95 },
    ult: 'strike', ultName: '帳帳出擊', skill: '帳帳連環衝撞，隨機對敵人造成三次重擊。'
  },
  {
    id: 'robin', name: '知更鳥', title: '匹諾康尼・歌者', cost: 5,
    traits: ['harmony', 'express'], element: 'physical', emoji: '🎶', pos: 'back',
    stats: { hp: 1080, atk: 115, def: 32, spd: 0.92 },
    ult: 'heal', ultName: '共鳴', skill: '歌聲迴盪，大幅治療全隊。'
  },
  {
    id: 'rappa', name: '亂破', title: '巡海遊俠・忍者', cost: 5,
    traits: ['ranger', 'break'], element: 'imaginary', emoji: '🥁', pos: 'front',
    stats: { hp: 1200, atk: 130, def: 40, spd: 0.90 },
    ult: 'aoe', ultName: '忍法・亂破', skill: '忍法捲起風暴，對全體敵人造成擊破傷害。'
  },

  // ── 校正後補齊的陣營角色 ─────────────────────────────
  {
    id: 'gepard', name: '傑帕德', title: '銀鬃鐵衛・戍衛', cost: 3,
    traits: ['preservation', 'belobog'], element: 'ice', emoji: '🛡️', pos: 'front',
    stats: { hp: 900, atk: 72, def: 54, spd: 0.72 },
    ult: 'shield', ultName: '不屈者的姿態', skill: '展開寒冰護盾，為全隊吸收傷害。'
  },
  {
    id: 'herta', name: '黑塔', title: '天才俱樂部・主人', cost: 4,
    traits: ['erudition', 'space'], element: 'ice', emoji: '🧊', pos: 'back',
    stats: { hp: 860, atk: 112, def: 32, spd: 0.84 },
    ult: 'aoe', ultName: '變成冰雕吧！', skill: '召喚冰錐，對全體敵人造成冰傷害。'
  },
  {
    id: 'ratio', name: '真理醫生', title: '天才俱樂部・學者', cost: 4,
    traits: ['hunt', 'genius'], element: 'imaginary', emoji: '🗿', pos: 'front',
    stats: { hp: 900, atk: 122, def: 36, spd: 0.96 },
    ult: 'blast', ultName: '智識的敵人', skill: '擲出石膏像，對兩名敵人造成虛數重擊。'
  },
  {
    id: 'himeko', name: '姬子', title: '星穹列車・領航員', cost: 5,
    traits: ['erudition', 'express'], element: 'fire', emoji: '☕', pos: 'back',
    stats: { hp: 1040, atk: 136, def: 38, spd: 0.88 },
    ult: 'aoe', ultName: '軌道轟擊', skill: '衛星炮火覆蓋全場，對全體敵人造成火傷害。'
  },
  {
    id: 'sunday', name: '星期日', title: '匹諾康尼・秩序', cost: 5,
    traits: ['harmony', 'penacony'], element: 'imaginary', emoji: '🕊️', pos: 'back',
    stats: { hp: 1080, atk: 102, def: 42, spd: 0.90 },
    ult: 'buff', ultName: '讚美太陽', skill: '展開秩序光環，大幅提升全隊攻擊力。'
  }
];

// 角色 → 正確的「陣營／命途」羈絆（覆蓋舊資料中的錯配）。
const UNIT_TRAITS = {
  march7th: ['preservation', 'express'],
  danheng: ['hunt', 'express'],
  hook: ['destruction', 'belobog'],
  natasha: ['abundance', 'belobog'],
  pela: ['nihility', 'belobog'],
  asta: ['harmony', 'space'],
  tingyun: ['harmony', 'xianzhou'],
  sushang: ['break', 'xianzhou'],
  seele: ['hunt', 'belobog'],
  guinaifen: ['nihility', 'xianzhou'],
  qingque: ['erudition', 'xianzhou'],
  sampo: ['nihility', 'masked'],
  xueyi: ['break', 'xianzhou'],
  yukong: ['harmony', 'xianzhou'],
  yanqing: ['hunt', 'xianzhou'],
  luocha: ['abundance', 'xianzhou'],
  kafka: ['nihility', 'hunter'],
  silverwolf: ['nihility', 'hunter'],
  clara: ['destruction', 'belobog'],
  huohuo: ['abundance', 'xianzhou'],
  boothill: ['hunt', 'ranger'],
  acheron: ['nihility', 'ranger'],
  sparkle: ['harmony', 'masked'],
  firefly: ['break', 'hunter'],
  aventurine: ['preservation', 'ipc'],
  jingliu: ['destruction', 'xianzhou'],
  ruanmei: ['harmony', 'genius'],
  jade: ['erudition', 'ipc'],
  topaz: ['hunt', 'ipc'],
  robin: ['harmony', 'penacony'],
  rappa: ['erudition', 'ranger'],
  gepard: ['preservation', 'belobog'],
  herta: ['erudition', 'space'],
  ratio: ['hunt', 'genius'],
  himeko: ['erudition', 'express'],
  sunday: ['harmony', 'penacony']
};
for (const unit of UNITS) {
  if (UNIT_TRAITS[unit.id]) unit.traits = UNIT_TRAITS[unit.id];
}

export const ITEMS = {
  starblade: {
    id: 'starblade', name: '星軌長刀', icon: '🗡️',
    desc: '攻擊力 +25%', mods: { atkPct: 0.25 }
  },
  aegis: {
    id: 'aegis', name: '不朽戰衣', icon: '🥋',
    desc: '生命上限 +30%', mods: { hpPct: 0.30 }
  },
  windboots: {
    id: 'windboots', name: '疾行靴', icon: '👢',
    desc: '攻擊速度 +25%', mods: { spdPct: 0.25 }
  },
  quantumchip: {
    id: 'quantumchip', name: '量子晶片', icon: '💠',
    desc: '暴擊率 +20%', mods: { crit: 0.20 }
  },
  voidcore: {
    id: 'voidcore', name: '湮滅核心', icon: '🕳️',
    desc: '攻擊力 +20%，吸血 15%', mods: { atkPct: 0.20, lifesteal: 0.15 }
  },
  bulwark: {
    id: 'bulwark', name: '築城者之盾', icon: '🏰',
    desc: '開場獲得 20% 生命護盾', mods: { startShield: 0.20 }
  },
  harmonica: {
    id: 'harmonica', name: '同諧音叉', icon: '🎵',
    desc: '開場能量 +40，終結技傷害 +15%', mods: { startEnergy: 40, ultPower: 0.15 }
  },
  seed: {
    id: 'seed', name: '豐饒之種', icon: '🌱',
    desc: '每秒回復 2% 生命', mods: { regen: 0.02 }
  }
};

// 牌位：A1 最低、A8 最高（對應崩鐵貨幣戰爭的職級感）
// A0～A8，每個大段位再細分小段位（A1-1、A1-2…）。
// step = 每個小段位需要的分數；min 由下面累加計算。
export const RANKS = [
  { id: 'A0', name: '黑鐵', subCount: 3, step: 40 },
  { id: 'A1', name: '青銅', subCount: 3, step: 50 },
  { id: 'A2', name: '翡翠鋼', subCount: 3, step: 60 },
  { id: 'A3', name: '鈷藍銀', subCount: 5, step: 70 },
  { id: 'A4', name: '冰鈦', subCount: 7, step: 80 },
  { id: 'A5', name: '紫金', subCount: 9, step: 100 },
  { id: 'A6', name: '投資大師', subCount: 9, step: 120 },
  { id: 'A7', name: '資本君主', subCount: 9, step: 150 },
  { id: 'A8', name: '財富造物主', subCount: 20, step: 200 }
];
{
  let min = 0;
  for (const rank of RANKS) {
    rank.min = min;
    rank.max = min + rank.subCount * rank.step;
    min = rank.max;
  }
}

export function rankForScore(score) {
  const s = Math.max(0, Math.floor(Number(score) || 0));
  let idx = 0;
  for (let i = 0; i < RANKS.length; i++) if (s >= RANKS[i].min) idx = i;
  const major = RANKS[idx];
  const sub = Math.min(major.subCount, Math.floor((s - major.min) / major.step) + 1);
  const subMin = major.min + (sub - 1) * major.step;
  const nextMajor = RANKS[idx + 1] || null;
  let nextMin = null;
  let nextId = null;
  let nextName = null;
  if (sub < major.subCount) {
    nextMin = subMin + major.step;
    nextId = `${major.id}-${sub + 1}`;
    nextName = major.name;
  } else if (nextMajor) {
    nextMin = nextMajor.min;
    nextId = `${nextMajor.id}-1`;
    nextName = nextMajor.name;
  }
  return {
    id: `${major.id}-${sub}`,
    major: major.id,
    name: major.name,
    sub,
    subCount: major.subCount,
    step: major.step,
    index: idx + 1,
    score: s,
    min: major.min,
    subMin,
    nextMin,
    nextId,
    nextName,
    progress: nextMin ? Math.min(1, Math.max(0, (s - subMin) / Math.max(1, nextMin - subMin))) : 1
  };
}

// 多人名次 → 基礎分數變化。總人數 2~8。
export function placementDelta(placement, total) {
  const n = Math.max(2, total);
  if (n === 2) return placement === 1 ? 50 : -15;
  if (placement === 1) return 60;
  if (placement <= Math.ceil(n / 2)) return 25;
  if (placement === n) return -30;
  return -15;
}

// 依「名次 + 與其他有牌位玩家的平均分差」動態調整增減分。
// 分數低的人贏得多、輸得少；分數高的人贏得少、輸得多。
// entries: [{ id, accountId, score, placement }]，total 是含遊客的總人數。
export function matchDeltas(entries, total) {
  const list = (entries || []).filter((e) => e && e.accountId);
  const n = Math.max(2, Number(total) || list.length || 2);
  return list.map((entry) => {
    const score = Math.max(0, Number(entry.score) || 0);
    const others = list.filter((x) => x.id !== entry.id);
    const avg = others.length
      ? others.reduce((sum, x) => sum + Math.max(0, Number(x.score) || 0), 0) / others.length
      : score;
    const gap = avg - score;
    const base = placementDelta(entry.placement, n);
    const factor = base > 0
      ? 1 + Math.max(-0.6, Math.min(1, gap / 1000))
      : 1 + Math.max(-0.6, Math.min(1, -gap / 1000));
    let delta = Math.round(base * factor);
    if (entry.placement === 1) delta = Math.max(5, delta);
    if (entry.placement === n) delta = Math.min(-5, delta);
    return {
      ...entry,
      delta,
      gap: Math.round(gap),
      avgOpponent: Math.round(avg),
      factor: Math.round(factor * 100) / 100
    };
  });
}

export const UNIT_MAP = Object.fromEntries(UNITS.map((u) => [u.id, u]));
export const ITEM_LIST = Object.values(ITEMS);

export function unitById(id) {
  return UNIT_MAP[id] || null;
}

export function traitTier(trait, count) {
  const t = TRAITS[trait];
  if (!t) return 0;
  let tier = 0;
  for (const n of t.thresholds) if (count >= n) tier++;
  return tier;
}

export function nextTraitThreshold(trait, count) {
  const t = TRAITS[trait];
  if (!t) return null;
  for (const n of t.thresholds) if (count < n) return n;
  return null;
}

export function shopOdds(level) {
  return SHOP_ODDS[Math.max(3, Math.min(9, level))] || SHOP_ODDS[3];
}

export function xpToNext(level) {
  return XP_TO_NEXT[level] || 0;
}

export function sellValue(unit) {
  const def = UNIT_MAP[unit.unitId];
  if (!def) return 0;
  return def.cost * SELL_MULT[unit.star];
}
