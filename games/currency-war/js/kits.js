// 由 StarRailRes 4.7 角色資料產生；請勿手改，重新執行 scripts/build-kits.mjs。
export const KITS = {
  "welt": {
    "id": "welt",
    "name": "瓦爾特",
    "element": "imaginary",
    "ult": "aoe",
    "basicName": "重力压制",
    "basicDesc": "对指定敌方单体造成等同于瓦尔特X%攻击力的虚数属性伤害。",
    "ultName": "拟似黑洞",
    "skillName": "虚空断界",
    "talentName": "时空扭曲",
    "skillDesc": "对敌方全体造成等同于瓦尔特X%攻击力的虚数属性伤害，有X%的基础概率使受到攻击的敌方目标陷入禁锢状态，持续1回合。 禁锢状态下，敌方目标行动延后X%，速度降低X%。",
    "talentDesc": "击中处于减速状态的敌方目标时，额外造成1次等同于瓦尔特X%攻击力的虚数属性附加伤害。",
    "stats": {
      "hp": 622,
      "atk": 57,
      "def": 28,
      "spd": 0.827
    },
    "mods": {
      "spd": 1.03,
      "erudition": 1
    }
  },
  "topaz": {
    "id": "topaz",
    "name": "托帕",
    "element": "fire",
    "ult": "blast",
    "basicName": "赤字…",
    "basicDesc": "对指定敌方单体造成等同于托帕X%攻击力的火属性伤害。",
    "ultName": "扭亏为盈！",
    "skillName": "支付困难？",
    "talentName": "猪市？！",
    "skillDesc": "使账账进入【涨幅惊人！】状态，伤害倍率提高X%，暴击伤害提高X%，且当陷入【负债证明】状态下的敌方目标受到我方的普攻、战技或终结技的攻击时，账账行动提前X%。账账施放X次攻击后退出",
    "talentDesc": "战斗开始时召唤账账。账账初始拥有X点速度，行动时发动追加攻击，对陷入【负债证明】状态下的敌方单体造成等同于托帕X%攻击力的火属性伤害。 陷入【负债证明】状态下的敌方目标受到我方的追",
    "stats": {
      "hp": 546,
      "atk": 57,
      "def": 24,
      "spd": 0.95
    },
    "mods": {
      "follow": 0.12,
      "spd": 1.03,
      "crit": 0.05,
      "summon": 0.05
    }
  },
  "jingyuan": {
    "id": "jingyuan",
    "name": "景元",
    "element": "lightning",
    "ult": "aoe",
    "basicName": "石火流光",
    "basicDesc": "对指定敌方单体造成等同于景元X%攻击力的雷属性伤害。",
    "ultName": "吾身光明",
    "skillName": "紫霄震曜",
    "talentName": "斩勘神形",
    "skillDesc": "对敌方全体造成等同于景元X%攻击力的雷属性伤害。同时增加X段【神君】下回合的攻击段数。",
    "talentDesc": "战斗开始时召唤【神君】。【神君】初始拥有X点速度以及X段攻击段数，行动时发动追加攻击，每段攻击对随机敌方单体造成等同于景元攻击力X%的雷属性伤害，同时对其相邻目标造成等同于主目标X",
    "stats": {
      "hp": 637,
      "atk": 63,
      "def": 27,
      "spd": 0.781
    },
    "mods": {
      "follow": 0.12,
      "spd": 1.03,
      "erudition": 1,
      "summon": 0.05
    }
  },
  "guinaifen": {
    "id": "guinaifen",
    "name": "桂乃芬",
    "element": "fire",
    "ult": "aoe",
    "basicName": "劈头满堂彩",
    "basicDesc": "对指定敌方单体造成等同于桂乃芬X%攻击力的火属性伤害。",
    "ultName": "给您来段看家戏",
    "skillName": "迎面开门红",
    "talentName": "古来君子养艺人",
    "skillDesc": "对敌方全体造成等同于桂乃芬X%攻击力的火属性伤害，若目标处于灼烧状态，使其当前承受的灼烧状态立即产生相当于原伤害X%的伤害。",
    "talentDesc": "桂乃芬在场时，敌方受到的灼烧状态触发伤害后，有X%的基础概率陷入【吞火】状态，【吞火】状态下敌方目标受到的伤害提高X%，持续X回合，最多叠加X层。",
    "stats": {
      "hp": 527,
      "atk": 54,
      "def": 25,
      "spd": 0.888
    },
    "mods": {
      "poison": 0.006,
      "erudition": 1
    }
  },
  "lingsha": {
    "id": "lingsha",
    "name": "靈砂",
    "element": "fire",
    "ult": "heal",
    "basicName": "肃香",
    "basicDesc": "对指定敌方单体造成等同于灵砂X%攻击力的火属性伤害。",
    "ultName": "幔亭缭霞",
    "skillName": "识烟飞彩",
    "talentName": "烟斜雾横，氛氲化生",
    "skillDesc": "使敌方全体陷入【醇醉】状态，【醇醉】状态下，使目标受到的击破伤害提高X%，持续X回合。 对敌方全体造成等同于灵砂X%攻击力的火属性伤害，同时为我方全体回复等同于灵砂X%攻击力+X的",
    "talentDesc": "施放战技时召唤【浮元】，初始拥有X点速度以及X次行动次数。 【浮元】行动时发动追加攻击，对敌方全体造成等同于灵砂X%攻击力的火属性伤害。额外对随机敌方单体造成等同于灵砂X%攻击力的",
    "stats": {
      "hp": 713,
      "atk": 61,
      "def": 25,
      "spd": 0.765
    },
    "mods": {
      "follow": 0.12,
      "regen": 0.006,
      "spd": 1.03,
      "defIgnore": 0.1,
      "erudition": 1,
      "summon": 0.05
    }
  },
  "changyeyue": {
    "id": "changyeyue",
    "name": "長夜月",
    "element": "ice",
    "ult": "aoe",
    "basicName": "从此岁月朦胧",
    "basicDesc": "对指定敌方单体造成等同于长夜月X%生命上限的冰属性伤害。",
    "ultName": "晚安，全世界无眠",
    "skillName": "白昼悄然离去",
    "talentName": "今夜与我同行",
    "skillDesc": "召唤忆灵「长夜」，随后使忆灵「长夜」对敌方全体造成等同于「长夜」X%生命上限的冰属性伤害，并使长夜月进入【至暗之谜】状态，期间敌方全体受到的伤害提高X%，长夜月和忆灵「长夜」造成的",
    "talentDesc": "进入战斗时召唤忆灵「长夜」。忆灵「长夜」初始拥有X点速度，生命上限为长夜月的X%。长夜月或忆灵「长夜」每次生命降低时，使自身和忆灵「长夜」的暴击伤害提高X%，持续X回合，并获得X点",
    "stats": {
      "hp": 698,
      "atk": 51,
      "def": 30,
      "spd": 0.781
    },
    "mods": {
      "regen": 0.006,
      "spd": 1.03,
      "crit": 0.05,
      "erudition": 1,
      "summon": 0.05
    }
  },
  "sparkle": {
    "id": "sparkle",
    "name": "火花",
    "element": "fire",
    "ult": "aoe",
    "basicName": "哑火了吗",
    "basicDesc": "对指定敌方单体造成等同于火花X%攻击力的火属性伤害。",
    "ultName": "万我狂欢，镜头不要停",
    "skillName": "尖叫！火花花连线中",
    "talentName": "幕后花手",
    "skillDesc": "获得X个笑点。对敌方全体造成等同于火花（X*欢愉度+X%）攻击力的火属性伤害。",
    "talentDesc": "火花持有【好活当赏】时： 施放强化普攻可对指定敌方单体造成X%的火属性欢愉伤害，并对其相邻目标造成X%的火属性欢愉伤害。且每发动1次【互动陷阱】会使强化普攻攻击时，额外对随机1个受",
    "stats": {
      "hp": 592,
      "atk": 58,
      "def": 26,
      "spd": 0.904
    },
    "mods": {
      "erudition": 1
    }
  },
  "nakexia": {
    "id": "nakexia",
    "name": "那刻夏",
    "element": "wind",
    "ult": "aoe",
    "basicName": "楚痛，酿造实识",
    "basicDesc": "对指定敌方单体造成等同于那刻夏X%攻击力的风属性伤害。",
    "ultName": "生息破土，世界塑造",
    "skillName": "分形，驱逐虚知",
    "talentName": "四分明哲，三重至高",
    "skillDesc": "使敌方全体陷入【升华】状态，随后对敌方全体造成等同于那刻夏X%攻击力的风属性伤害。 【升华】状态下，目标同时被添加物理、火、冰、雷、风、量子、虚数属性弱点，持续至目标回合开始时。若",
    "talentDesc": "每当那刻夏击中1次敌方目标后，为目标添加1个随机属性弱点，持续X回合，优先添加目标尚未拥有的弱点。 那刻夏在场时，使拥有至少X个不同属性弱点的敌方目标陷入【质性揭露】状态。那刻夏对",
    "stats": {
      "hp": 561,
      "atk": 67,
      "def": 30,
      "spd": 0.75
    },
    "mods": {
      "erudition": 1
    }
  },
  "boothill": {
    "id": "boothill",
    "name": "波提歐",
    "element": "physical",
    "ult": "blast",
    "basicName": "蹄铁裂颅",
    "basicDesc": "对指定敌方单体造成等同于波提欧X%攻击力的物理属性伤害。",
    "ultName": "尘魔舞者的日落秀",
    "skillName": "炽砾舞者的探戈",
    "talentName": "轮中五豆",
    "skillDesc": "为指定敌方单体添加物理弱点，持续X回合。 对该目标造成等同于波提欧X%攻击力的物理属性伤害，并使其行动延后X%。",
    "talentDesc": "每层【优势口袋】使强化普攻的削韧值提高X%，最多叠加X层。 施放强化普攻期间，若目标处于弱点击破状态，基于【优势口袋】层数，对目标造成等同于波提欧X%/X%/X%物理属性击破伤害的",
    "stats": {
      "hp": 652,
      "atk": 57,
      "def": 25,
      "spd": 0.904
    },
    "mods": {
      "spd": 1.03,
      "defIgnore": 0.1,
      "energy": 10
    }
  },
  "march7th": {
    "id": "march7th",
    "name": "三月七",
    "element": "imaginary",
    "ult": "blast",
    "basicName": "荡涤妖邪琉璃剑",
    "basicDesc": "对指定敌方单体造成等同于三月七X%攻击力的虚数属性伤害，随后获得X点充能。",
    "ultName": "盖世女侠三月七",
    "skillName": "师父，请喝茶！",
    "talentName": "师父，我悟了！",
    "skillDesc": "对指定敌方单体造成等同于三月七X%攻击力的虚数属性伤害。 使下一次强化普攻的初始段数增加X段，额外造成伤害的固定概率提高X%。",
    "talentDesc": "【师父】施放攻击或终结技后，三月七每次获得最多1点充能。 充能大于等于X点时，三月七立即行动，造成的伤害提高X%，普攻得到强化且无法施放战技。施放强化普攻后，消耗X点充能。充能上限",
    "stats": {
      "hp": 596,
      "atk": 52,
      "def": 25,
      "spd": 0.827
    },
    "mods": {
      "spd": 1.03
    }
  },
  "wangguiren": {
    "id": "wangguiren",
    "name": "忘歸人",
    "element": "fire",
    "ult": "aoe",
    "basicName": "焕焕辰尾",
    "basicDesc": "对指定敌方单体造成等同于忘归人X%攻击力的火属性伤害。",
    "ultName": "阳极照世，离火满缀",
    "skillName": "有道祥见，衔书摇风",
    "talentName": "善盈后福，德气流布",
    "skillDesc": "对敌方全体造成等同于忘归人X%攻击力的火属性伤害，本次攻击无视弱点属性削减敌方全体的韧性，击破弱点时，触发火属性的弱点击破效果。",
    "talentDesc": "忘归人在场时，敌方目标会被额外附上等同于自身韧性上限X%的【云火昭】，在初始韧性被削减至0时可被继续削减【云火昭】，【云火昭】被削减至0时会再次受到弱点击破伤害。 忘归人在场时，我",
    "stats": {
      "hp": 622,
      "atk": 54,
      "def": 30,
      "spd": 0.827
    },
    "mods": {
      "defIgnore": 0.1,
      "erudition": 1
    }
  },
  "blackswan": {
    "id": "blackswan",
    "name": "黑天鵝",
    "element": "wind",
    "ult": "aoe",
    "basicName": "洞见，缄默的黎明",
    "basicDesc": "对指定敌方单体造成等同于黑天鹅X%攻击力的风属性伤害，有X%的基础概率使目标陷入1层【奥迹】，且攻击陷入风化、裂伤、灼烧、触电状态的目标后，分别各有X%的基础概率额外使目标陷入1层",
    "ultName": "沉醉于彼界的臂湾",
    "skillName": "失坠，伪神的黄昏",
    "talentName": "无端命运的机杼",
    "skillDesc": "使敌方全体陷入【揭露】状态，持续X回合。 【揭露】状态下，敌方目标自身回合内受到的伤害提高X%，且当敌方目标处于【奥迹】状态时，也会被视为同时陷入了风化、裂伤、灼烧、触电状态，并且",
    "talentDesc": "敌方目标每回合开始时每受到1次持续伤害，有X%的基础概率陷入1层【奥迹】。 【奥迹】状态下，敌方目标每回合开始时受到等同于黑天鹅X%攻击力的风属性持续伤害，每层【奥迹】使此伤害倍率",
    "stats": {
      "hp": 607,
      "atk": 60,
      "def": 27,
      "spd": 0.827
    },
    "mods": {
      "poison": 0.006,
      "erudition": 1
    }
  },
  "cerydra": {
    "id": "cerydra",
    "name": "刻律德菈",
    "element": "wind",
    "ult": "aoe",
    "basicName": "易位，兵贵神速",
    "basicDesc": "对指定敌方单体造成等同于刻律德菈X%攻击力的风属性伤害。",
    "ultName": "世事如棋，四步堪杀",
    "skillName": "升变，士皆可帅",
    "talentName": "荣光属于凯撒",
    "skillDesc": "获得X点充能。对敌方全体造成等同于刻律德菈X%攻击力的风属性伤害。若场上不存在持有【军功】的角色，优先使当前队伍中的第一位角色获得【军功】。",
    "talentDesc": "持有【军功】的角色攻击力提高，提高数值等同于刻律德菈攻击力的X%，施放普攻或战技时使刻律德菈获得X点充能，奇袭期间无法使刻律德菈获得充能。持有【军功】的角色施放攻击后刻律德菈额外造",
    "stats": {
      "hp": 713,
      "atk": 57,
      "def": 27,
      "spd": 0.781
    },
    "mods": {
      "crit": 0.05,
      "erudition": 1
    }
  },
  "pearl": {
    "id": "pearl",
    "name": "真珠",
    "element": "ice",
    "ult": "blast",
    "basicName": "行笔，临摹断水",
    "basicDesc": "对指定敌方单体造成等同于真珠X%防御力的冰属性伤害。",
    "ultName": "鉴映灵魂的底色",
    "skillName": "补缀生命的柔光",
    "talentName": "吞纳沙砾，重塑生机",
    "skillDesc": "获得X点【好活当赏】。【深度学习】除自身以外的指定我方单体角色，使目标成为【美学底本】。 队伍中「欢愉」命途角色数量等于1/2/3或以上时，使【美学底本】行动提前X%/X%/X%。",
    "talentDesc": "真珠可使用【好活当赏】作为抵御值，每点【好活当赏】等同于X点抵御值，我方目标受到伤害时，真珠可消耗抵御值为我方目标抵挡X%的伤害。真珠的【好活当赏】持续时间无限，且持有上限为X点。",
    "stats": {
      "hp": 652,
      "atk": 45,
      "def": 36,
      "spd": 0.781
    },
    "mods": {
      "regen": 0.006,
      "spd": 1.03
    }
  },
  "sunday": {
    "id": "sunday",
    "name": "星期日",
    "element": "imaginary",
    "ult": "blast",
    "basicName": "闪烁的劝诫",
    "basicDesc": "对指定敌方单体造成等同于星期日X%攻击力的虚数属性伤害。",
    "ultName": "轻与伤痕的赞颂",
    "skillName": "纸与仪典的恩赐",
    "talentName": "倾诉之肉身",
    "skillDesc": "为指定我方单体角色恢复等同于X%能量上限的能量，并使目标及其召唤物成为【蒙福者】，【蒙福者】的暴击伤害提高，提高数值等同于星期日X%暴击伤害+X%。 星期日自身每回合开始时【蒙福者",
    "talentDesc": "施放战技时，使目标的暴击率提高X%，持续X回合。",
    "stats": {
      "hp": 727,
      "atk": 75,
      "def": 35,
      "spd": 0.79
    },
    "mods": {
      "crit": 0.05,
      "energy": 10,
      "summon": 0.05
    }
  },
  "wanche": {
    "id": "wanche",
    "name": "萬敵",
    "element": "imaginary",
    "ult": "heal",
    "basicName": "踏破征途的誓言",
    "basicDesc": "对指定敌方单体造成等同于万敌X%生命上限的虚数属性伤害。",
    "ultName": "诛天焚骨的王座",
    "skillName": "万死无悔",
    "talentName": "以血还血",
    "skillDesc": "回复等同于万敌X%生命上限的生命值并积攒X点天赋充能。对指定敌方单体造成等同于万敌X%生命上限的虚数属性伤害，同时对其相邻目标造成等同于万敌X%生命上限的虚数属性伤害，并使目标与相",
    "talentDesc": "每损失1%生命值积攒1点充能，最多积攒200点。充能达到100时消耗100点充能进入【血仇】状态并回复等同于万敌X%生命上限的生命值，同时行动提前100%。【血仇】状态下生命上限提",
    "stats": {
      "hp": 816,
      "atk": 56,
      "def": 27,
      "spd": 0.77
    },
    "mods": {
      "regen": 0.006,
      "spd": 1.03
    }
  },
  "heiseyin": {
    "id": "heiseyin",
    "name": "海瑟音",
    "element": "physical",
    "ult": "aoe",
    "basicName": "小调，止水中回响",
    "basicDesc": "对指定敌方单体造成等同于海瑟音X%攻击力的物理属性伤害。",
    "ultName": "绝海回涛，噬魂舞曲",
    "skillName": "泛音，暗流后齐鸣",
    "talentName": "海妖在欢唱",
    "skillDesc": "海瑟音展开结界，使敌方目标攻击力降低X%，防御力降低X%，对敌方全体造成等同于海瑟音X%攻击力的物理属性伤害。 处于结界中的敌方目标每受到1次持续伤害，海瑟音对其造成等同于自身X%",
    "talentDesc": "我方目标攻击时，海瑟音有X%的基础概率使被击中的敌方目标陷入风化/裂伤/灼烧/触电其中1种状态，且会优先陷入不同的状态。 风化/灼烧/触电状态下，敌方目标每回合开始时受到等同于海瑟",
    "stats": {
      "hp": 716,
      "atk": 72,
      "def": 34,
      "spd": 0.91
    },
    "mods": {
      "poison": 0.006,
      "erudition": 1
    }
  },
  "feiying": {
    "id": "feiying",
    "name": "緋英",
    "element": "physical",
    "ult": "aoe",
    "basicName": "课业•突击检查",
    "basicDesc": "对指定敌方单体造成等同于绯英X%攻击力的物理属性伤害。",
    "ultName": "剑歌•神鬼无赦",
    "skillName": "风纪•尺出缭判",
    "talentName": "青春•韶华无限",
    "skillDesc": "对敌方全体造成等同于绯英X%攻击力的物理属性伤害，随后造成5次伤害，每次伤害对敌方随机单体造成等同于绯英X%攻击力的物理属性伤害。",
    "talentDesc": "绯英获得等同于暴击伤害X%的欢愉度。绯英获得能量时，将同步获得等值的【好活当赏】；绯英获得【好活当赏】时，将同步获得等值的能量，单次通过此方式计算的【好活当赏】不超过100点。 累",
    "stats": {
      "hp": 671,
      "atk": 84,
      "def": 33,
      "spd": 0.95
    },
    "mods": {
      "follow": 0.12,
      "crit": 0.05,
      "energy": 10,
      "erudition": 1,
      "summon": 0.05
    }
  },
  "robin_sun": {
    "id": "robin_sun",
    "name": "知更鳥‧晴歌",
    "element": "wind",
    "ult": "blast",
    "basicName": "音浪，为海风定调",
    "basicDesc": "对敌方单体造成等同于知更鸟•晴歌X%生命上限的风属性伤害。",
    "ultName": "跃入这片蔚蓝狂想",
    "skillName": "盛夏是灵魂的乐手",
    "talentName": "巡游在无界的天空",
    "skillDesc": "使除知更鸟•晴歌外的指定我方单体角色行动提前X%并固定恢复等同于X%能量上限的能量。随后使其获得【特邀嘉宾】效果，持有【特邀嘉宾】的角色及其召唤物攻击时额外使知更鸟•晴歌获得X点气",
    "talentDesc": "忆灵「晴空乐手」初始拥有等同于知更鸟•晴歌X%生命上限的生命上限和等同于知更鸟•晴歌X%速度的速度。我方目标施放攻击时，或在任意目标回合第一次提供治疗效果或护盾时，知更鸟•晴歌获得",
    "stats": {
      "hp": 716,
      "atk": 72,
      "def": 34,
      "spd": 0.77
    },
    "mods": {
      "shield": 0.05,
      "regen": 0.006,
      "spd": 1.03,
      "energy": 10,
      "summon": 0.05
    }
  },
  "yunli": {
    "id": "yunli",
    "name": "雲璃",
    "element": "physical",
    "ult": "aoe",
    "basicName": "翻风转日",
    "basicDesc": "对指定敌方单体造成等同于云璃X%攻击力的物理属性伤害。",
    "ultName": "剑为地纪，刃惊天宗",
    "skillName": "飞铗震赫",
    "talentName": "闪铄",
    "skillDesc": "消耗X点能量，云璃获得【格挡】并使敌方全体陷入嘲讽状态，持续至下一个我方或敌方回合结束时。并使云璃下一次反击造成的暴击伤害提高X%。触发天赋的反击效果时，将替换为发动反击【勘破•灭",
    "talentDesc": "当云璃受到敌方目标攻击后，额外恢复X点能量，并立即向攻击者发起反击，对其造成等同于云璃X%攻击力的物理属性伤害，对其相邻目标造成等同于云璃X%攻击力的物理属性伤害。 若不存在可反击",
    "stats": {
      "hp": 760,
      "atk": 79,
      "def": 33,
      "spd": 0.75
    },
    "mods": {
      "regen": 0.006,
      "counter": 0.1,
      "crit": 0.05,
      "energy": 10,
      "erudition": 1
    }
  },
  "hanabi": {
    "id": "hanabi",
    "name": "花火",
    "element": "quantum",
    "ult": "aoe",
    "basicName": "独角戏",
    "basicDesc": "对指定敌方单体造成等同于花火X%攻击力的量子属性伤害。",
    "ultName": "一人千役",
    "skillName": "梦游鱼",
    "talentName": "叙述性诡计",
    "skillDesc": "为我方恢复X个战技点，并使我方全体获得【谜诡】。持有【谜诡】的我方目标触发花火天赋造成的伤害提高效果每层额外提高X%，持续X回合。",
    "talentDesc": "花火在场时，战技点上限额外增加X点。当我方目标每消耗1点战技点，则使我方全体造成的伤害提高X%，该效果持续X回合，最多可叠加X层。",
    "stats": {
      "hp": 772,
      "atk": 65,
      "def": 34,
      "spd": 0.89
    },
    "mods": {
      "spd": 1.03,
      "crit": 0.05
    }
  },
  "robin": {
    "id": "robin",
    "name": "知更鳥",
    "element": "physical",
    "ult": "aoe",
    "basicName": "扑翼白声",
    "basicDesc": "对指定敌方单体造成等同于知更鸟X%攻击力的物理属性伤害。",
    "ultName": "千音迭奏，群星赋格",
    "skillName": "翎之咏叹调",
    "talentName": "调性合颂",
    "skillDesc": "知更鸟进入【协奏】状态，使除自身以外的队友立即行动。 处于【协奏】状态时，我方全体攻击力提高，提高数值等同于知更鸟攻击力的X%+X点，且我方目标每次施放攻击后，知更鸟会额外造成1次",
    "talentDesc": "使我方全体暴击伤害提高X%，且我方目标攻击敌方目标后，知更鸟额外为自身恢复X点能量。",
    "stats": {
      "hp": 738,
      "atk": 75,
      "def": 34,
      "spd": 0.91
    },
    "mods": {
      "spd": 1.03,
      "crit": 0.05,
      "energy": 10
    }
  },
  "firefly": {
    "id": "firefly",
    "name": "流螢",
    "element": "fire",
    "ult": "blast",
    "basicName": "指令-闪燃推进",
    "basicDesc": "对指定敌方单体造成等同于装甲「萨姆」X%攻击力的火属性伤害。",
    "ultName": "火萤Ⅳ型-完全燃烧",
    "skillName": "指令-天火轰击",
    "talentName": "茧式源火中枢",
    "skillDesc": "进入「完全燃烧」状态，自身行动提前100%并获得强化普攻和强化战技。「完全燃烧」状态下速度提高X点，且施放强化普攻、强化战技时自身弱点击破效率提高X%、使敌方目标受到装甲「萨姆」造",
    "talentDesc": "生命值越低受到的伤害越低，生命值小于等于X%时减伤效果达到最大值，最多降低X%。「完全燃烧」状态下减伤效果维持最大值，效果抵抗提高X%。 战斗开始时若能量不足X%则使其恢复至X%。",
    "stats": {
      "hp": 604,
      "atk": 65,
      "def": 41,
      "spd": 0.95
    },
    "mods": {
      "spd": 1.03,
      "defIgnore": 0.1,
      "energy": 10
    }
  },
  "herta_big": {
    "id": "herta_big",
    "name": "大黑塔",
    "element": "ice",
    "ult": "aoe",
    "basicName": "开窍了吗",
    "basicDesc": "对指定敌方单体造成等同于大黑塔X%攻击力的冰属性伤害。",
    "ultName": "早说了是魔法吧",
    "skillName": "格局打开",
    "talentName": "拿来吧你",
    "skillDesc": "将敌方全体的【解读】层数重新排序，较高层数的【解读】将优先转移到精英级别及以上的目标，并对敌方全体造成等同于大黑塔X%攻击力的冰属性伤害。终结技施放时，使大黑塔攻击力提高X%，持续",
    "talentDesc": "敌方目标进入战斗时，大黑塔对其施加1层【解读】。每个波次开始时，对一个随机敌方目标施加X层【解读】，优先施加给精英级别及以上的目标。强化战技的主目标持有【解读】时，造成的伤害倍率提",
    "stats": {
      "hp": 704,
      "atk": 79,
      "def": 34,
      "spd": 0.85
    },
    "mods": {
      "erudition": 1
    }
  },
  "natasha": {
    "id": "natasha",
    "name": "娜塔莎",
    "element": "physical",
    "ult": "heal",
    "basicName": "仁慈的背面",
    "basicDesc": "对指定敌方单体造成等同于娜塔莎X%攻击力的物理属性伤害。",
    "ultName": "新生之礼",
    "skillName": "爱，救护与抉择",
    "talentName": "生机焕发",
    "skillDesc": "立即为我方全体回复等同于娜塔莎X%生命上限+X的生命值。",
    "talentDesc": "为当前生命值百分比小于等于X%的我方目标提供治疗时，娜塔莎的治疗量提高X%，该效果对持续治疗效果也会生效。",
    "stats": {
      "hp": 704,
      "atk": 60,
      "def": 35,
      "spd": 0.83
    },
    "mods": {
      "regen": 0.006
    }
  },
  "bailu": {
    "id": "bailu",
    "name": "白露",
    "element": "lightning",
    "ult": "heal",
    "basicName": "望 、闻、问…蹴！",
    "basicDesc": "对指定敌方单体造成等同于白露X%攻击力的雷属性伤害。",
    "ultName": "匏蛟跃渊先雷音",
    "skillName": "云吟乍涌坠珠露",
    "talentName": "奔走悬壶济世长",
    "skillDesc": "立即为我方全体回复等同于白露X%生命上限+X的生命值。 对于没有【生息】的我方目标，白露使其附上【生息】，对于已拥有【生息】的我方目标，白露使其已有的【生息】持续时间延长1回合。 ",
    "talentDesc": "拥有【生息】的我方目标，在受到攻击后会回复等同于白露X%生命上限+X的生命值，该效果可以触发X次。 当白露的队友受到致命攻击时，不会陷入无法战斗状态，白露会立即为其提供治疗，回复等",
    "stats": {
      "hp": 749,
      "atk": 68,
      "def": 34,
      "spd": 0.83
    },
    "mods": {
      "regen": 0.006
    }
  },
  "luocha": {
    "id": "luocha",
    "name": "羅剎",
    "element": "imaginary",
    "ult": "aoe",
    "basicName": "黑渊的棘刺",
    "basicDesc": "对指定敌方单体造成等同于罗刹X%攻击力的虚数属性伤害。",
    "ultName": "归葬的遂愿",
    "skillName": "白花的祈望",
    "talentName": "生息的轮转",
    "skillDesc": "解除敌方全体X个增益效果，并对敌方全体造成等同于罗刹X%攻击力的虚数属性伤害，同时使罗刹获得1层【白花之刻】。",
    "talentDesc": "当【白花之刻】达到X层时，罗刹会消耗全部【白花之刻】展开结界。 处于结界中的任意敌方目标受到攻击后，施放攻击的我方目标立即回复等同于罗刹X%攻击力+X的生命值。 结界效果持续X回合",
    "stats": {
      "hp": 820,
      "atk": 103,
      "def": 30,
      "spd": 0.821
    },
    "mods": {
      "regen": 0.006,
      "erudition": 1
    }
  },
  "jingliu": {
    "id": "jingliu",
    "name": "鏡流",
    "element": "ice",
    "ult": "blast",
    "basicName": "流影方晖",
    "basicDesc": "对指定敌方单体造成等同于镜流X%攻击力的冰属性伤害。",
    "ultName": "昙华生灭，天河泻梦",
    "skillName": "无罅飞光",
    "talentName": "澹月转魄",
    "skillDesc": "对指定敌方单体造成等同于镜流X%攻击力的冰属性伤害，并对其相邻目标造成等同于镜流X%攻击力的冰属性伤害。攻击结束后获得X层【朔望】。",
    "talentDesc": "当拥有X层【朔望】时，镜流将进入【转魄】状态，并使行动提前X%、暴击率提高X%，随后战技【无罅飞光】强化为【寒川映月】且仅能使用该战技。【转魄】状态下施放攻击时，消耗队友X%生命上",
    "stats": {
      "hp": 875,
      "atk": 96,
      "def": 37,
      "spd": 0.762
    },
    "mods": {
      "spd": 1.03,
      "crit": 0.05
    }
  },
  "dahlia": {
    "id": "dahlia",
    "name": "大理花",
    "element": "fire",
    "ult": "aoe",
    "basicName": "拨弄…记忆绽开裂隙",
    "basicDesc": "对指定敌方单体造成等同于大丽花X%攻击力的火属性伤害。",
    "ultName": "沉溺…飞灰邀入墓床",
    "skillName": "舔舐…背叛伸出火舌",
    "talentName": "谁在害怕康士坦丝？",
    "skillDesc": "使敌方全体陷入【败谢】状态，持续X回合。随后造成等同于大丽花X%攻击力的火属性伤害，由敌方全体均分。 【败谢】状态下，敌方目标防御力降低X%，并且会被添加所有【共舞者】属性的弱点。",
    "talentDesc": "进入战斗时，大丽花恢复X点能量，并使自身和另一位开战的队友共同成为【共舞者】。每当场上不存在另一位【共舞者】时，使自身和击破特攻最高的队友共同成为【共舞者】。【共舞者】攻击处于弱点",
    "stats": {
      "hp": 752,
      "atk": 96,
      "def": 43,
      "spd": 0.762
    },
    "mods": {
      "follow": 0.12,
      "defIgnore": 0.1,
      "energy": 10,
      "erudition": 1
    }
  },
  "xiadie": {
    "id": "xiadie",
    "name": "遐蝶",
    "element": "quantum",
    "ult": "aoe",
    "basicName": "哀悼，死海之涟漪",
    "basicDesc": "对指定敌方单体造成等同于遐蝶X%生命上限的量子属性伤害。",
    "ultName": "亡喉怒哮，苏生之颂铃",
    "skillName": "缄默，幽蝶之轻抚",
    "talentName": "掌心淌过的荒芜",
    "skillDesc": "召唤忆灵死龙使其行动提前100%，同时展开境界【遗世冥域】，使敌方全体全属性抗性降低X%，若遐蝶持有天赋的造成伤害提高效果，使该效果扩散至死龙。死龙初始拥有X点速度以及等同于【新蕊",
    "talentDesc": "【新蕊】上限与场上全体角色等级有关，我方全体每损失1点生命值遐蝶获得1点【新蕊】，当【新蕊】达到上限时可激活终结技。我方损失生命值时，遐蝶与死龙造成的伤害提高X%，该效果最多叠加X",
    "stats": {
      "hp": 943,
      "atk": 81,
      "def": 37,
      "spd": 0.75
    },
    "mods": {
      "spd": 1.03,
      "erudition": 1,
      "summon": 0.05
    }
  },
  "trailblazer": {
    "id": "trailblazer",
    "name": "開拓者",
    "missing": true,
    "mods": {},
    "stats": null
  },
  "jiaoqiu": {
    "id": "jiaoqiu",
    "name": "椒丘",
    "element": "fire",
    "ult": "aoe",
    "basicName": "仁火攻心",
    "basicDesc": "对指定敌方单体造成等同于椒丘X%攻击力的火属性伤害。",
    "ultName": "鼎阵妙法，奇正相生",
    "skillName": "燔燎急袭",
    "talentName": "四示八权，纤滋精味",
    "skillDesc": "将敌方目标具有的【烬煨】层数统一设置为场上【烬煨】层数的最高值，随后开启结界并对敌方全体造成等同于椒丘X%攻击力的火属性伤害。 处于结界中时，敌方目标受到的终结技伤害提高X%，且行",
    "talentDesc": "椒丘使用普攻、战技、终结技击中敌人时，有X%的基础概率对其施加1层【烬煨】，1层时使敌人受到的伤害提高X%，此后每叠加1层提高X%。 【烬煨】最多叠加X层，持续X回合。 当敌方目标",
    "stats": {
      "hp": 847,
      "atk": 89,
      "def": 38,
      "spd": 0.785
    },
    "mods": {
      "poison": 0.006,
      "erudition": 1
    }
  },
  "feixiao": {
    "id": "feixiao",
    "name": "飛霄",
    "element": "wind",
    "ult": "blast",
    "basicName": "闪裂",
    "basicDesc": "对指定敌方单体造成等同于飞霄X%攻击力的风属性伤害。",
    "ultName": "凿破大荒",
    "skillName": "钺贯",
    "talentName": "雷狩",
    "skillDesc": "对指定敌方单体造成最多等同于飞霄X%攻击力的风属性伤害，期间可无视弱点属性削减目标韧性，目标未处于弱点击破状态时飞霄的弱点击破效率提高X%。 其中，飞霄先对该目标发动【闪裂刃舞】或",
    "talentDesc": "【飞黄】达到X点时可激活终结技，最多累计X点。我方目标每施放X次攻击，飞霄获得1点【飞黄】，飞霄的终结技攻击不计入次数。 当飞霄的队友对敌方目标施放攻击后，飞霄立即对主目标发动追加",
    "stats": {
      "hp": 738,
      "atk": 89,
      "def": 32,
      "spd": 0.95
    },
    "mods": {
      "follow": 0.12,
      "defIgnore": 0.1
    }
  },
  "silverwolf999": {
    "id": "silverwolf999",
    "name": "銀狼Lv999",
    "element": "imaginary",
    "ult": "aoe",
    "basicName": "拳头硬了！",
    "basicDesc": "对指定敌方单体造成等同于「银狼LV.999」X%攻击力的虚数属性伤害。",
    "ultName": "无敌玩家，启动！",
    "skillName": "Shoot属性大爆发",
    "talentName": "有我在，把把都是顺风局",
    "skillDesc": "进入【无敌玩家】状态并且行动提前100%。 【无敌玩家】状态下展开结界。「银狼LV.999」持有【好活当赏】时，结界内我方目标每消耗1个战技点，有概率触发1次「银狼LV.999」的",
    "talentDesc": "【隐藏分】达到X点后可激活终结技，达到上限后还可溢出X点。 获得笑点时，「银狼LV.999」获得等量【隐藏分】。每点【隐藏分】使暴击率提高X%。暴击率达到100%后，其余每点【隐藏",
    "stats": {
      "hp": 738,
      "atk": 69,
      "def": 46,
      "spd": 0.926
    },
    "mods": {
      "spd": 1.03,
      "crit": 0.05,
      "erudition": 1
    }
  },
  "fuxuan": {
    "id": "fuxuan",
    "name": "符玄",
    "element": "quantum",
    "ult": "heal",
    "basicName": "始击岁星",
    "basicDesc": "对指定敌方单体造成等同于符玄X%生命上限的量子属性伤害。",
    "ultName": "天律大衍，历劫归一",
    "skillName": "太微行棋，灵台示影",
    "talentName": "乾清坤夷，否极泰来",
    "skillDesc": "对敌方全体造成等同于符玄X%生命上限的量子属性伤害，并获得1次符玄天赋生命回复的触发次数。",
    "talentDesc": "当符玄处于可战斗状态时，为我方全体附加【避厄】。【避厄】状态下的我方目标受到的伤害降低X%。 当符玄当前生命值百分比小于等于X%时触发生命回复，使自身回复等同于已损失生命值X%的生",
    "stats": {
      "hp": 888,
      "atk": 76,
      "def": 43,
      "spd": 0.809
    },
    "mods": {
      "shield": 0.05,
      "regen": 0.006,
      "crit": 0.05,
      "erudition": 1
    }
  },
  "rappa": {
    "id": "rappa",
    "name": "亂破",
    "element": "imaginary",
    "ult": "blast",
    "basicName": "忍术•七转八起",
    "basicDesc": "对指定敌方单体造成等同于乱破X%攻击力的虚数属性伤害。",
    "ultName": "忍道•极•爱死天流",
    "skillName": "忍切•初志贯彻",
    "talentName": "忍•科学•堪忍袋",
    "skillDesc": "进入【结印】状态，立即获得1个额外回合并获得X点【彩墨】，同时弱点击破效率提高X%，击破特攻提高X%。 【结印】状态下普攻获得强化且无法施放战技和终结技，施放强化普攻后会消耗1点【",
    "talentDesc": "每当敌方目标的弱点被击破时，乱破获得1点充能，最多拥有X点充能。乱破下一次发动【忍具•降魔花弁】的第3段攻击时，额外对敌方全体造成等同于乱破X%虚数属性击破伤害的击破伤害，该伤害可",
    "stats": {
      "hp": 752,
      "atk": 100,
      "def": 35,
      "spd": 0.762
    },
    "mods": {
      "defIgnore": 0.1,
      "erudition": 1
    }
  },
  "seifei": {
    "id": "seifei",
    "name": "賽飛兒",
    "element": "quantum",
    "ult": "blast",
    "basicName": "呀，漏网之鱼",
    "basicDesc": "对指定敌方单体造成等同于赛飞儿X%攻击力的量子属性伤害。",
    "ultName": "猫咪怪盗，敬上！",
    "skillName": "嘿，空手套白银",
    "talentName": "热情好客的多洛斯人",
    "skillDesc": "对指定敌方单体造成等同于赛飞儿X%攻击力的量子属性伤害。之后，对指定敌方单体造成等同于当前天赋记录值X%的真实伤害，并对指定敌方单体及其相邻目标造成等同于赛飞儿X%攻击力的量子属性",
    "talentDesc": "场上不存在陷入【老主顾】状态的敌方目标时，赛飞儿立即使当前场上生命上限最高的敌方单体目标成为【老主顾】。施放战技和终结技时，使主目标成为【老主顾】。【老主顾】状态仅对最新被施加的目",
    "stats": {
      "hp": 697,
      "atk": 92,
      "def": 38,
      "spd": 0.879
    },
    "mods": {
      "follow": 0.12
    }
  },
  "yaoguang": {
    "id": "yaoguang",
    "name": "爻光",
    "element": "physical",
    "ult": "aoe",
    "basicName": "雀翎鸣镝，过招有喜",
    "basicDesc": "对指定敌方单体造成等同于爻光X%攻击力的物理属性伤害，同时对其相邻目标造成等同于爻光X%攻击力的物理属性伤害。普攻恢复的能量提高至30点。",
    "ultName": "霓裳铁羽，六爻皆吉",
    "skillName": "十方光映，万法皆明",
    "talentName": "屏开千光，遍观自在",
    "skillDesc": "获得X个笑点。使阿哈立即获得1个固定计入X笑点的额外回合，该回合不消耗笑点，并使我方全体目标全属性抗性穿透提高X%，持续X回合。",
    "talentDesc": "爻光持有【好活当赏】时： 使我方目标施放攻击后触发【大吉大利】效果，对随机1个击中的目标额外造成1次X%的对应属性欢愉伤害，本次攻击若消耗战技点，则额外触发1次【大吉大利】效果。 ",
    "stats": {
      "hp": 806,
      "atk": 76,
      "def": 46,
      "spd": 0.821
    },
    "mods": {}
  },
  "blade": {
    "id": "blade",
    "name": "刃",
    "element": "wind",
    "ult": "blast",
    "basicName": "支离剑",
    "basicDesc": "对指定敌方单体造成等同于刃X%攻击力的风属性伤害。",
    "ultName": "大辟万死",
    "skillName": "地狱变",
    "talentName": "倏忽恩赐",
    "skillDesc": "将刃的当前生命值转化为生命上限的50%，并对敌方单体造成等同于刃X%攻击力+X%生命上限+X%本场战斗中累计已损失生命值的风属性伤害，同时对其相邻目标造成等同于刃X%攻击力+X%生",
    "talentDesc": "刃受到伤害或消耗生命值时，获得1层充能，最多叠加5层。该效果每次受到攻击最多叠加1层。 当充能叠加至上限时，立即对敌方全体施放1次追加攻击，造成等同于刃X%攻击力+X%生命上限的风",
    "stats": {
      "hp": 1058,
      "atk": 103,
      "def": 40,
      "spd": 0.764
    },
    "mods": {
      "follow": 0.12,
      "regen": 0.006,
      "energy": 10,
      "erudition": 1
    }
  },
  "aventurine": {
    "id": "aventurine",
    "name": "砂金",
    "element": "imaginary",
    "ult": "blast",
    "basicName": "直观投注",
    "basicDesc": "对指定敌方单体造成等同于砂金X%防御力的虚数属性伤害。",
    "ultName": "轮盘勋爵",
    "skillName": "繁荣基石",
    "talentName": "枪口以右",
    "skillDesc": "随机获得1到X点【盲注】，随后使指定敌方单体陷入【惊惶】状态，持续X回合，并对指定敌方单体造成等同于砂金X%防御力的虚数属性伤害。我方目标击中【惊惶】状态下的敌方目标时，造成的暴击",
    "talentDesc": "持有【坚垣筹码】的我方单体效果抵抗提高X%，并在受到攻击后，使砂金获得1点【盲注】，砂金持有【坚垣筹码】时能抵抗控制类负面状态，该效果在X回合后可再次触发，并在受到攻击后额外获得X",
    "stats": {
      "hp": 967,
      "atk": 91,
      "def": 47,
      "spd": 0.893
    },
    "mods": {
      "follow": 0.12,
      "shield": 0.05,
      "crit": 0.05
    }
  },
  "tibao": {
    "id": "tibao",
    "name": "緹寶",
    "element": "quantum",
    "ult": "aoe",
    "basicName": "一百层的小火箭",
    "basicDesc": "对指定敌方单体造成等同于缇宝X%生命上限的量子属性伤害，对相邻目标造成等同于缇宝X%生命上限的量子属性伤害。",
    "ultName": "猜猜这里住着谁",
    "skillName": "礼物都去哪儿了",
    "talentName": "好忙好忙的缇宝",
    "skillDesc": "开启结界，并对敌方全体造成等同于缇宝X%生命上限的量子属性伤害。 结界持续期间，敌方目标受到的伤害提高X%。受到我方目标攻击后，每有1名目标受到攻击，会对被攻击目标中当前生命值最高",
    "talentDesc": "我方其他角色施放终结技后，缇宝发动追加攻击，对敌方全体造成等同于缇宝X%生命上限的量子属性伤害。该效果每个角色最多触发1次，缇宝施放终结技时重置我方其他角色可触发次数。若追加攻击施",
    "stats": {
      "hp": 876,
      "atk": 100,
      "def": 50,
      "spd": 0.75
    },
    "mods": {
      "follow": 0.12,
      "erudition": 1
    }
  },
  "fengjin": {
    "id": "fengjin",
    "name": "風堇",
    "element": "wind",
    "ult": "heal",
    "basicName": "当微风轻吻云沫",
    "basicDesc": "对指定敌方单体造成等同于风堇X%生命上限的风属性伤害。",
    "ultName": "飞入晨昏的我们",
    "skillName": "爱在虹光洒落时",
    "talentName": "疗愈世间的晨曦",
    "skillDesc": "召唤忆灵小伊卡，为除小伊卡以外的我方全体目标回复等同于风堇X%生命上限+X的生命值，为小伊卡回复等同于风堇X%生命上限+X的生命值。风堇进入【雨过天晴】状态，持续X回合，风堇每回合",
    "talentDesc": "忆灵小伊卡初始拥有等同于风堇X%生命上限的生命上限。风堇或小伊卡提供治疗时，小伊卡造成的伤害提高X%，持续X回合，最多可叠加X层。",
    "stats": {
      "hp": 899,
      "atk": 85,
      "def": 46,
      "spd": 0.95
    },
    "mods": {
      "regen": 0.006,
      "summon": 0.05
    }
  },
  "qianye": {
    "id": "qianye",
    "name": "千冶‧刃",
    "element": "fire",
    "ult": "heal",
    "basicName": "残锋，掠尽",
    "basicDesc": "对指定敌方单体造成等同于千冶•刃X%生命上限的火属性伤害，并使目标陷入嘲讽状态，持续1回合。",
    "ultName": "骸骨当炉，血肉即薪",
    "skillName": "刃下，归葬",
    "talentName": "因果尽偿",
    "skillDesc": "使敌方全体陷入【煞火缠身】，【煞火缠身】状态下的敌方目标防御力降低X%，受到的伤害提高X%，持续X回合。随后消耗等同于千冶•刃生命上限X%的生命值展开结界，结界持续期间，千冶•刃获",
    "talentDesc": "结界持续期间，我方目标每次攻击敌方后，使对应敌方目标陷入【煞火缠身】状态并使千冶•刃获得1点充能，当充能达到X点且当前生命值大于1时，消耗X点充能，恢复X点能量，并使千冶•刃额外施",
    "stats": {
      "hp": 1058,
      "atk": 103,
      "def": 40,
      "spd": 0.907
    },
    "mods": {
      "follow": 0.12,
      "regen": 0.006,
      "spd": 1.03,
      "crit": 0.05,
      "energy": 10,
      "erudition": 1
    }
  },
  "serval": {
    "id": "serval",
    "name": "希露瓦",
    "element": "lightning",
    "ult": "aoe",
    "basicName": "雷鸣音阶",
    "basicDesc": "对指定敌方单体造成等同于希露瓦X%攻击力的雷属性伤害。",
    "ultName": "机械热潮登场！",
    "skillName": "电光石火间",
    "talentName": "燃情和弦",
    "skillDesc": "对敌方全体造成等同于希露瓦X%攻击力的雷属性伤害，并使触电状态下的敌方目标延长X回合的触电状态。",
    "talentDesc": "施放攻击后，对所有触电状态下的敌方目标造成等同于希露瓦X%攻击力的雷属性附加伤害。",
    "stats": {
      "hp": 799,
      "atk": 115,
      "def": 35,
      "spd": 0.864
    },
    "mods": {
      "poison": 0.006,
      "erudition": 1
    }
  },
  "acheron": {
    "id": "acheron",
    "name": "黃泉",
    "element": "lightning",
    "ult": "aoe",
    "basicName": "三途枯榷",
    "basicDesc": "对指定敌方单体造成等同于黄泉X%攻击力的雷属性伤害。",
    "ultName": "残梦尽染，一刀缭断",
    "skillName": "八雷飞渡",
    "talentName": "红叶时雨，万倾一空",
    "skillDesc": "依次发动3次【啼泽雨斩】和1次【黄泉返渡】，对指定敌方单体最多造成等同于黄泉X%攻击力的雷属性伤害，对其他目标最多造成等同于黄泉X%攻击力的雷属性伤害。 【啼泽雨斩】：对指定敌方单",
    "talentDesc": "【残梦】达到X点时可激活终结技。终结技期间可无视弱点属性削减敌方韧性，并使敌方全体全属性抗性降低X%，持续至终结技结束。 任意单位施放技能期间使敌方目标陷入负面效果，黄泉获得1点【",
    "stats": {
      "hp": 921,
      "atk": 121,
      "def": 37,
      "spd": 0.821
    },
    "mods": {
      "erudition": 1
    }
  },
  "xilian": {
    "id": "xilian",
    "name": "昔漣",
    "element": "ice",
    "ult": "aoe",
    "basicName": "看，希望的起始！",
    "basicDesc": "获得X点【追忆】并对指定敌方单体造成等同于昔涟X%生命上限的冰属性伤害。",
    "ultName": "诗的「◦」誓约的「∞」",
    "skillName": "盛放吧，来世的乐土",
    "talentName": "众愿啊，汇流如歌",
    "skillDesc": "召唤忆灵德谬歌，使其立即获得1个额外回合并激活全体队友的终结技，随后进入【往昔的涟漪】状态，普攻强化为【向着爱与明天♪】且仅能使用该普攻，昔涟和德谬歌的暴击率提高X%，展开战技的结",
    "talentDesc": "战斗开始时或昔涟行动后，我方任意状态的其他角色及其忆灵获得【未来】，持有【未来】的我方目标行动时消耗【未来】使昔涟获得X点【追忆】。昔涟在【追忆】达到X点时可激活终结技并解除自身所",
    "stats": {
      "hp": 1081,
      "atk": 91,
      "def": 44,
      "spd": 0.821
    },
    "mods": {
      "crit": 0.05,
      "summon": 0.05
    }
  },
  "himeko": {
    "id": "himeko",
    "name": "姬子",
    "element": "fire",
    "ult": "aoe",
    "basicName": "武装调律",
    "basicDesc": "对指定敌方单体造成等同于姬子X%攻击力的火属性伤害。",
    "ultName": "天坠之火",
    "skillName": "熔核爆裂",
    "talentName": "乘胜追击",
    "skillDesc": "对敌方全体造成等同于姬子X%攻击力的火属性伤害，每消灭1个敌方目标额外恢复姬子X点能量。",
    "talentDesc": "当有敌方目标的弱点被击破时，姬子获得充能，上限X点。 当我方目标施放攻击后，若姬子的充能达到上限则立即发动1次追加攻击，对敌方全体目标造成等同于姬子X%攻击力的火属性伤害，并消耗全",
    "stats": {
      "hp": 876,
      "atk": 127,
      "def": 37,
      "spd": 0.75
    },
    "mods": {
      "follow": 0.12,
      "defIgnore": 0.1,
      "energy": 10,
      "erudition": 1
    }
  },
  "aventurine_wave": {
    "id": "aventurine_wave",
    "name": "砂金‧戲浪",
    "element": "quantum",
    "ult": "aoe",
    "basicName": "激流，正中红心",
    "basicDesc": "对指定敌方单体造成等同于砂金•戏浪X%攻击力的量子属性伤害。",
    "ultName": "胜局，凌越飓浪之上",
    "skillName": "绝杀，热砂沸腾",
    "talentName": "抛注，听深渊回响",
    "skillDesc": "对敌方全体造成等同于砂金•戏浪X%攻击力的量子属性伤害，获得X个笑点和X点【热意】。并使自身速度提高X%，持续X回合。",
    "talentDesc": "砂金•戏浪的【好活当赏】的持续时间增加1回合。队友施放攻击后，砂金•戏浪获得X点【热意】以及X个笑点，【热意】上限为X点。 【热意】达到X点时，砂金•戏浪会立即施放1次固定计入X笑",
    "stats": {
      "hp": 944,
      "atk": 96,
      "def": 45,
      "spd": 0.907
    },
    "mods": {
      "spd": 1.03,
      "erudition": 1
    }
  },
  "hanya": {
    "id": "hanya",
    "name": "寒鴉",
    "element": "physical",
    "ult": "blast",
    "basicName": "冥谶天笔",
    "basicDesc": "对指定敌方单体造成等同于寒鸦X%攻击力的物理属性伤害。",
    "ultName": "十王敕令，遍土遵行",
    "skillName": "生灭系缚",
    "talentName": "罚恶",
    "skillDesc": "使指定我方单体速度提高，提高数值等同于寒鸦速度的X%，并使该目标攻击力提高X%，持续X回合。",
    "talentDesc": "我方目标对陷入【承负】状态下的敌方目标施放普攻、战技、终结技时，造成的伤害提高X%，持续X回合。",
    "stats": {
      "hp": 799,
      "atk": 105,
      "def": 34,
      "spd": 0.95
    },
    "mods": {
      "spd": 1.03
    }
  },
  "huohuo": {
    "id": "huohuo",
    "name": "藿藿",
    "element": "wind",
    "ult": "blast",
    "basicName": "令旗•征风召雨",
    "basicDesc": "对指定敌方单体造成等同于藿藿X%生命上限的风属性伤害。",
    "ultName": "尾巴•遣神役鬼",
    "skillName": "灵符•保命护身",
    "talentName": "凭附•气通天真",
    "skillDesc": "为除自身以外的队友恢复等同于各自X%能量上限的能量，同时使其攻击力提高X%，持续X回合。",
    "talentDesc": "施放战技后藿藿获得【禳命】，持续X回合，藿藿每回合开始时持续回合数减1。当藿藿拥有【禳命】时，我方目标回合开始或施放终结技时回复自身等同于藿藿X%生命上限+X的生命值，同时对每个当",
    "stats": {
      "hp": 1058,
      "atk": 109,
      "def": 41,
      "spd": 0.779
    },
    "mods": {
      "regen": 0.006,
      "energy": 10
    }
  },
  "clara": {
    "id": "clara",
    "name": "克拉拉",
    "element": "physical",
    "ult": "blast",
    "basicName": "我也想帮上忙",
    "basicDesc": "对指定敌方单体造成等同于克拉拉X%攻击力的物理属性伤害。",
    "ultName": "是约定不是命令",
    "skillName": "史瓦罗在看着你",
    "talentName": "因为我们是家人",
    "skillDesc": "施放终结技后克拉拉受到的伤害额外降低X%且被敌方目标攻击的概率大幅提高，持续X回合。 同时史瓦罗的反击得到强化，当任意我方目标受到攻击后史瓦罗立即施放反击，对敌方目标造成的伤害倍率",
    "talentDesc": "克拉拉在史瓦罗的保护下受到敌方目标攻击的伤害降低X%。攻击克拉拉的敌方目标会被史瓦罗标上【反击标记】，并遭到史瓦罗的反击，对其造成等同于克拉拉X%攻击力的物理属性伤害。",
    "stats": {
      "hp": 1145,
      "atk": 143,
      "def": 45,
      "spd": 0.75
    },
    "mods": {
      "counter": 0.1,
      "erudition": 1
    }
  },
  "baiyao": {
    "id": "baiyao",
    "name": "白厄",
    "element": "physical",
    "ult": "aoe",
    "basicName": "逐火救世，行则将至",
    "basicDesc": "对指定敌方单体造成等同于白厄X%攻击力的物理属性伤害。",
    "ultName": "永劫燔世，其将背负",
    "skillName": "黎明创世，地辟天开",
    "talentName": "此身为炬",
    "skillDesc": "变身为卡厄斯兰那，变身期间展开境界【时墟铁墓】。境界内的其他队友离场且无法行动，敌方全体始终拥有物理属性弱点。 卡厄斯兰那不会进入自己的回合，但拥有X个卡厄斯兰那的额外回合，速度固",
    "talentDesc": "白厄的天赋。【火种】达到X点时可激活终结技，达到上限后还可最多溢出X点，变身结束时会基于溢出点数获得【火种】。 当白厄成为其他任意目标的技能目标时，获得1点【火种】。若施放者为白厄",
    "stats": {
      "hp": 1254,
      "atk": 102,
      "def": 58,
      "spd": 0.8
    },
    "mods": {
      "spd": 1.03,
      "crit": 0.05,
      "erudition": 1
    }
  },
  "kafka": {
    "id": "kafka",
    "name": "卡芙卡",
    "element": "lightning",
    "ult": "aoe",
    "basicName": "夜间喧嚣不止",
    "basicDesc": "对指定敌方单体造成等同于卡芙卡X%攻击力的雷属性伤害。",
    "ultName": "悲剧尽头的颤音",
    "skillName": "月光摩挲连绵",
    "talentName": "温柔亦同残酷",
    "skillDesc": "对敌方全体造成等同于卡芙卡X%攻击力的雷属性伤害，有X%的基础概率使受到攻击的敌方目标陷入触电状态，并使其当前承受的触电状态立即产生相当于原伤害X%的伤害。触电状态持续X回合。 触",
    "talentDesc": "当卡芙卡的队友对敌方目标施放普攻后，卡芙卡立即发动追加攻击，对该目标造成等同于卡芙卡X%攻击力的雷属性伤害，并有X%的基础概率使受到攻击的敌方目标陷入与终结技相同的触电状态，持续X",
    "stats": {
      "hp": 1057,
      "atk": 128,
      "def": 45,
      "spd": 0.875
    },
    "mods": {
      "follow": 0.12,
      "poison": 0.006,
      "erudition": 1
    }
  },
  "danheng_il": {
    "id": "danheng_il",
    "name": "丹恆‧飲月",
    "element": "imaginary",
    "ult": "blast",
    "basicName": "泽芝",
    "basicDesc": "施放2段攻击对指定敌方单体造成等同于丹恒•饮月X%攻击力的虚数属性伤害。",
    "ultName": "苍龙傲睨，劫水濯世",
    "skillName": "龙力自在",
    "talentName": "亢心",
    "skillDesc": "施放3段攻击对指定敌方单体造成等同于丹恒•饮月X%攻击力的虚数属性伤害，同时对其相邻目标造成等同于丹恒•饮月X%攻击力的虚数属性伤害。并使自身获得X个【逆鳞】。 【逆鳞】最多持有X",
    "talentDesc": "丹恒•饮月施放每段攻击后获得1层【亢心】，使自身造成的伤害提高X%，该效果可以叠加X层，持续至自身回合结束。",
    "stats": {
      "hp": 1145,
      "atk": 133,
      "def": 38,
      "spd": 0.9
    },
    "mods": {
      "crit": 0.05
    }
  },
  "xueyi": {
    "id": "xueyi",
    "name": "雪衣",
    "element": "quantum",
    "ult": "blast",
    "basicName": "破魔锥",
    "basicDesc": "对指定敌方单体造成等同于雪衣X%攻击力的量子属性伤害。",
    "ultName": "天罚贯身",
    "skillName": "摄伏诸恶",
    "talentName": "十王圣断，业报恒常",
    "skillDesc": "对指定敌方单体造成等同于雪衣X%攻击力的量子属性伤害，本次攻击无视弱点属性削减敌方单体的韧性。击破弱点时，触发量子属性的弱点击破效果。 在本次攻击中，削减的韧性越多，造成的伤害越高",
    "talentDesc": "雪衣施放攻击削减敌方韧性时，会叠加【恶报】层数，削减的韧性越多叠加【恶报】层数越多，可以叠加X层。 当雪衣的队友施放攻击削减敌方韧性后，雪衣叠加X层【恶报】。 当【恶报】叠加至上限",
    "stats": {
      "hp": 1041,
      "atk": 107,
      "def": 40,
      "spd": 0.913
    },
    "mods": {
      "follow": 0.12,
      "defIgnore": 0.1
    }
  },
  "aglaea": {
    "id": "aglaea",
    "name": "阿格萊雅",
    "element": "lightning",
    "ult": "heal",
    "basicName": "刺纹之蜜",
    "basicDesc": "对指定敌方单体造成等同于阿格莱雅X%攻击力的雷属性伤害。",
    "ultName": "共舞吧，命定的衣匠",
    "skillName": "高举吧，升华的名讳",
    "talentName": "金玫之指",
    "skillDesc": "召唤忆灵衣匠，若衣匠已在场，则使其生命值回复至上限。阿格莱雅进入【至高之姿】状态并使自身立即行动。 【至高之姿】状态下，阿格莱雅获得衣匠忆灵天赋的速度提高层数，每层使自身速度提高X",
    "talentDesc": "忆灵衣匠初始拥有等同于阿格莱雅X%速度的速度以及等同于阿格莱雅X%生命上限+X的生命上限。衣匠在场时，阿格莱雅施放攻击时使目标陷入【间隙织线】状态，攻击处于【间隙织线】状态下的敌人",
    "stats": {
      "hp": 1145,
      "atk": 133,
      "def": 45,
      "spd": 0.9
    },
    "mods": {
      "regen": 0.006,
      "spd": 1.03,
      "summon": 0.05
    }
  },
  "jade": {
    "id": "jade",
    "name": "翡翠",
    "element": "quantum",
    "ult": "aoe",
    "basicName": "挞楚抽薪",
    "basicDesc": "对指定敌方单体造成等同于翡翠X%攻击力的量子属性伤害，同时对其相邻目标造成等同于翡翠X%攻击力的量子属性伤害。",
    "ultName": "堕此欲渊，立此狱契",
    "skillName": "恣肆吞併的担保",
    "talentName": "剔烁之牙",
    "skillDesc": "对敌方全体造成等同于翡翠X%攻击力的量子属性伤害。同时使翡翠天赋的追加攻击获得强化，追加攻击造成的伤害倍率提高X%。强化效果可生效X次。",
    "talentDesc": "翡翠或成为【收债人】的目标施放攻击后，每击中1名敌方目标均可获得1点充能。当充能到达X点后，消耗X点充能，发动1次追加攻击，对敌方全体目标造成等同于翡翠X%攻击力的量子属性伤害，本",
    "stats": {
      "hp": 1057,
      "atk": 123,
      "def": 47,
      "spd": 0.913
    },
    "mods": {
      "follow": 0.12,
      "spd": 1.03,
      "crit": 0.05,
      "erudition": 1
    }
  },
  "bushido": {
    "id": "bushido",
    "name": "不死途",
    "element": "physical",
    "ult": "strike",
    "basicName": "利爪，授以礼仪",
    "basicDesc": "对指定敌方单体造成等同于不死途X%攻击力的雷属性伤害。",
    "ultName": "飨宴，自始无终",
    "skillName": "鞭哨，逐尽恶兽",
    "talentName": "宿怨，切齿奉还",
    "skillDesc": "使指定敌方单体成为【饲饵】，对其造成等同于不死途X%攻击力的雷属性伤害，随后立即对【饲饵】发动1次获得强化的天赋追加攻击，且不死途获得X点充能。 强化天赋追加攻击不消耗充能，拥有【",
    "talentDesc": "不死途初始拥有X点充能，最多拥有X点充能。【饲饵】受到我方其他目标攻击后，不死途固定恢复X点能量，随后消耗X点充能对【饲饵】发动追加攻击，造成等同于不死途X%攻击力的雷属性伤害，随",
    "stats": {
      "hp": 927,
      "atk": 154,
      "def": 40,
      "spd": 0.95
    },
    "mods": {
      "follow": 0.12,
      "energy": 10,
      "erudition": 1
    }
  },
  "pam": {
    "id": "pam",
    "name": "帕姆王",
    "missing": true,
    "mods": {},
    "stats": null
  },
  "aha": {
    "id": "aha",
    "name": "星神‧阿哈",
    "element": "quantum",
    "ult": "aoe",
    "basicName": "点星，开幕！",
    "basicDesc": "对指定敌方单体造成X%的量子属性欢愉伤害。",
    "ultName": "啊哈！宇宙笑点大爆炸",
    "skillName": "此乃令使，阿哈认证™",
    "talentName": "与祂共演，奇迹新篇",
    "skillDesc": "使阿哈行动提前X%，星神★阿哈获得【欢愉万相】状态，持续X回合，星神★阿哈每回合开始时持续回合数减1。对敌方全体造成X%的量子属性欢愉伤害，随后造成X次伤害，每次伤害对敌方随机单体",
    "talentDesc": "【愿力】达到X点后可激活终结技，达到上限后还可溢出至X点。星神★阿哈在施放普攻、战技、欢愉技后获得X点【愿力】。我方笑点首次达到X点后，星神★阿哈将立即获得X点【愿力】，随后使我方",
    "stats": {
      "hp": 1500,
      "atk": 180,
      "def": 60,
      "spd": 0.85
    },
    "mods": {
      "follow": 0.12,
      "spd": 1.03,
      "crit": 0.05,
      "erudition": 1
    }
  }
};
