// Game Data for Polandball Life Game
window.PBLifeData = (() => {
  const COUNTRIES = [
    {
      id: 'poland',
      ballId: 'poland',
      name: 'ポーランド',
      flag: '🇵🇱',
      region: 'europe',
      color: '#ef4444',
      maxHp: 120,
      maxMp: 24,
      atk: 15,
      def: 10,
      gold: 1100,
      startSkill: 'plunger_strike',
      passiveId: 'poland_grit',
      passiveName: '不屈の配管工',
      passiveDesc: '悪いイベントの被害35%軽減＆トイレ詰まりイベントで逆に+600G！'
    },
    {
      id: 'japan',
      ballId: 'japan',
      name: '日本',
      flag: '🇯🇵',
      region: 'asia',
      color: '#f43f5e',
      maxHp: 110,
      maxMp: 28,
      atk: 16,
      def: 10,
      gold: 1200,
      startSkill: 'iai_slash',
      passiveId: 'japan_craft',
      passiveName: '匠の技',
      passiveDesc: '装備から得る全ステータスボーナスが+25%アップ！'
    },
    {
      id: 'usa',
      ballId: 'usa',
      name: 'アメリカ',
      flag: '🇺🇸',
      region: 'americas',
      color: '#3b82f6',
      maxHp: 118,
      maxMp: 22,
      atk: 19,
      def: 9,
      gold: 1500,
      startSkill: 'freedom_cannon',
      passiveId: 'usa_firepower',
      passiveName: '自由の火力',
      passiveDesc: '初期資金が多く、通常攻撃と攻撃スキルのクリティカル率+15%！'
    },
    {
      id: 'germany',
      ballId: 'germany',
      name: 'ドイツ',
      flag: '🇩🇪',
      region: 'europe',
      color: '#f59e0b',
      maxHp: 128,
      maxMp: 24,
      atk: 15,
      def: 12,
      gold: 1300,
      startSkill: 'efficiency_drive',
      passiveId: 'germany_wörk',
      passiveName: '質実剛健ワーク',
      passiveDesc: 'お金マス・アルバイト・チェックポイント報酬が+30%アップ！'
    },
    {
      id: 'uk',
      ballId: 'uk',
      name: 'イギリス',
      flag: '🇬🇧',
      region: 'europe',
      color: '#6366f1',
      maxHp: 112,
      maxMp: 30,
      atk: 14,
      def: 10,
      gold: 1400,
      startSkill: 'tea_time',
      passiveId: 'uk_tea',
      passiveName: '優雅なティータイム',
      passiveDesc: '町のショップが15%OFF＆回復スキルの効果+25%！'
    },
    {
      id: 'france',
      ballId: 'france',
      name: 'フランス',
      flag: '🇫🇷',
      region: 'europe',
      color: '#2563eb',
      maxHp: 108,
      maxMp: 28,
      atk: 16,
      def: 9,
      gold: 1200,
      startSkill: 'baguette_flurry',
      passiveId: 'france_charm',
      passiveName: '芸術と美食',
      passiveDesc: '仲間から得られるHP・ATKボーナスが+25%アップ！'
    },
    {
      id: 'swiss',
      ballId: 'swiss_ball',
      name: 'スイス',
      flag: '🇨🇭',
      region: 'europe',
      color: '#dc2626',
      maxHp: 132,
      maxMp: 26,
      atk: 13,
      def: 14,
      gold: 1600,
      startSkill: 'neutral_guard',
      passiveId: 'swiss_neutral',
      passiveName: '永世中立',
      passiveDesc: '悪いイベントを35%の確率で完全無効化＆高い防御力！'
    },
    {
      id: 'sweden',
      ballId: 'sweden',
      name: 'スウェーデン',
      flag: '🇸🇪',
      region: 'nordic',
      color: '#0ea5e9',
      maxHp: 116,
      maxMp: 32,
      atk: 15,
      def: 10,
      gold: 1150,
      startSkill: 'nordic_blizzard',
      passiveId: 'sweden_design',
      passiveName: '北欧デザイン',
      passiveDesc: 'スキルの消費MP-2（最低2）＆仲間の追撃発生率アップ！'
    }
  ];

  const COMPANIONS = [
    // Tier 1
    { id: 'italy', ballId: 'italy', name: 'イタリア', region: 'europe', tier: 1, cost: 650, hp: 22, atk: 5, def: 3, mp: 4, role: 'heal', desc: 'パスタで味方を癒やす陽気な仲間' },
    { id: 'spain', ballId: 'spain', name: 'スペイン', region: 'europe', tier: 1, cost: 700, hp: 20, atk: 7, def: 2, mp: 2, role: 'atk', desc: '情熱の突撃で追加ダメージ！' },
    { id: 'korea', ballId: 'korea_ball', name: '韓国', region: 'asia', tier: 1, cost: 750, hp: 18, atk: 7, def: 3, mp: 6, role: 'atk', desc: '素早い連撃とIT支援が得意' },
    { id: 'brazil', ballId: 'brazil_ball', name: 'ブラジル', region: 'americas', tier: 1, cost: 700, hp: 26, atk: 6, def: 2, mp: 2, role: 'atk', desc: 'サンバのリズムでパーティを盛り上げる' },
    { id: 'portugal', ballId: 'portugal', name: 'ポルトガル', region: 'europe', tier: 1, cost: 650, hp: 20, atk: 5, def: 4, mp: 4, role: 'buff', desc: '大航海の知恵で防御を固める' },
    { id: 'greece', ballId: 'greece_ball', name: 'ギリシャ', region: 'ancient', tier: 1, cost: 720, hp: 18, atk: 4, def: 4, mp: 8, role: 'buff', desc: '哲学の力でMPと魔法威力を底上げ' },

    // Tier 2
    { id: 'viking', ballId: 'viking_ball', name: 'バイキング', region: 'nordic', tier: 2, cost: 1350, hp: 38, atk: 12, def: 5, mp: 2, role: 'atk', desc: '北欧の荒くれ者！強力な斧追撃' },
    { id: 'austria', ballId: 'austria_ball', name: 'オーストリア', region: 'europe', tier: 2, cost: 1250, hp: 30, atk: 7, def: 7, mp: 10, role: 'heal', desc: 'クラシック音楽で全員を癒やす' },
    { id: 'argentina', ballId: 'argentina_ball', name: 'アルゼンチン', region: 'americas', tier: 2, cost: 1300, hp: 32, atk: 11, def: 5, mp: 4, role: 'atk', desc: '華麗なドリブルでボスの隙を突く' },
    { id: 'turkey', ballId: 'turkey_ball', name: 'トルコ', region: 'asia', tier: 2, cost: 1350, hp: 36, atk: 10, def: 6, mp: 4, role: 'atk', desc: '東西の架け橋となる頼れる戦士' },
    { id: 'saudi', ballId: 'saudi_ball', name: 'サウジアラビア', region: 'asia', tier: 2, cost: 1450, hp: 30, atk: 9, def: 6, mp: 8, role: 'buff', desc: 'オイルマネーで味方の攻撃力を底上げ' },
    { id: 'morocco', ballId: 'morocco_ball', name: 'モロッコ', region: 'ancient', tier: 2, cost: 1250, hp: 32, atk: 8, def: 7, mp: 8, role: 'buff', desc: '砂漠の知恵でパーティを守る' },

    // Tier 3
    { id: 'spqr', ballId: 'spqr', name: '古代ローマ', region: 'ancient', tier: 3, cost: 2200, hp: 55, atk: 17, def: 11, mp: 8, role: 'atk', desc: '伝説の帝国軍団！圧倒的な攻守バランス' },
    { id: 'vatican', ballId: 'vatican_mage', name: 'バチカン魔導士', region: 'europe', tier: 3, cost: 2150, hp: 42, atk: 11, def: 9, mp: 18, role: 'heal', desc: '聖なる光でパーティを大回復！' },
    { id: 'russia', ballId: 'russia', name: 'ロシア', region: 'nordic', tier: 3, cost: 2300, hp: 65, atk: 18, def: 10, mp: 4, role: 'atk', desc: '冬将軍のタフさと圧倒的な一撃' },
    { id: 'nepal', ballId: 'nepal_demon', name: 'ネパール', region: 'asia', tier: 3, cost: 2250, hp: 48, atk: 20, def: 7, mp: 6, role: 'atk', desc: '鋭い牙でラスボスに噛みつく最強アタッカー' },
    { id: 'israel', ballId: 'israel_cube', name: 'イスラエルキューブ', region: 'ancient', tier: 3, cost: 2200, hp: 44, atk: 14, def: 12, mp: 14, role: 'buff', desc: '四次元ハイパーキューブの超科学支援' },
    { id: 'chile', ballId: 'chile_snake', name: 'チリ', region: 'americas', tier: 3, cost: 2100, hp: 50, atk: 16, def: 9, mp: 8, role: 'atk', desc: '細長すぎる体でボスをぐるぐる拘束！' }
  ];

  const SYNERGIES = [
    {
      id: 'eu_union',
      name: 'EU同盟',
      icon: '🇪🇺',
      reqRegion: 'europe',
      reqCount: 3,
      desc: '欧州3人以上：ショップ20%OFF & DEF+8',
      bonuses: { shopDiscount: 0.2, def: 8 }
    },
    {
      id: 'nordic_council',
      name: '北欧評議会',
      icon: '❄️',
      reqRegion: 'nordic',
      reqCount: 2,
      desc: '北欧2人以上：悪いイベント被害-30% & HP+40',
      bonuses: { badReduce: 0.3, hp: 40 }
    },
    {
      id: 'asia_boom',
      name: 'アジア経済圏',
      icon: '🌏',
      reqRegion: 'asia',
      reqCount: 2,
      desc: 'アジア2人以上：獲得ゴールド+25% & ATK+9',
      bonuses: { goldBonus: 0.25, atk: 9 }
    },
    {
      id: 'ancient_wisdom',
      name: '古代の叡智',
      icon: '🏛️',
      reqRegion: 'ancient',
      reqCount: 2,
      desc: '古代・神秘2人以上：スキル威力+25% & MP+12',
      bonuses: { skillMult: 0.25, mp: 12 }
    },
    {
      id: 'new_world',
      name: '新大陸フロンティア',
      icon: '🌎',
      reqRegion: 'americas',
      reqCount: 2,
      desc: '米州2人以上：クリティカル率+20% & ATK+10',
      bonuses: { crit: 0.2, atk: 10 }
    },
    {
      id: 'multinational',
      name: '多国籍ユニオン',
      icon: '🤝',
      reqUniqueRegions: 4,
      desc: '4地域以上の混成パーティ：全ステ+12% & 連帯ゲージ+30%',
      bonuses: { allPct: 0.12, uniteBonus: 0.3 }
    }
  ];

  const EQUIPMENT = [
    // Weapons
    { id: 'w_plunger', name: 'ピカピカ・ラバーカップ', slot: 'weapon', tier: 1, cost: 500, atk: 7, def: 0, hp: 10, mp: 0, crit: 0.05, icon: '🪠', desc: 'ポーランド伝統の必殺ツール' },
    { id: 'w_baguette', name: '硬質バゲットソード', slot: 'weapon', tier: 1, cost: 650, atk: 10, def: 1, hp: 0, mp: 0, crit: 0.05, icon: '🥖', desc: '焼いて3日目の超硬度フランスパン' },
    { id: 'w_katana', name: '名刀・ムラマサ', slot: 'weapon', tier: 2, cost: 1300, atk: 18, def: 0, hp: 0, mp: 4, crit: 0.12, icon: '⚔️', desc: '切れ味抜群の日本刀' },
    { id: 'w_viking_axe', name: '雷神のバトルアックス', slot: 'weapon', tier: 2, cost: 1400, atk: 21, def: 0, hp: 15, mp: 0, crit: 0.08, icon: '🪓', desc: '重厚な一撃を叩き込む北欧の斧' },
    { id: 'w_freedom_bazooka', name: 'フリーダム・バズーカ', slot: 'weapon', tier: 3, cost: 2400, atk: 32, def: 0, hp: 15, mp: 0, crit: 0.15, icon: '🚀', desc: '民主主義の火力を極めた最終兵器' },
    { id: 'w_excalibur', name: '聖剣エクスカリバー', slot: 'weapon', tier: 3, cost: 2600, atk: 30, def: 6, hp: 25, mp: 10, crit: 0.15, icon: '🗡️', desc: '伝説の王の剣。攻守ともに完璧' },

    // Armors
    { id: 'a_beret', name: 'おしゃれベレー帽', slot: 'armor', tier: 1, cost: 450, atk: 0, def: 5, hp: 20, mp: 4, crit: 0, icon: '🧢', desc: '気分が上がって打たれ強くなる' },
    { id: 'a_euro_shield', name: 'ユーロの盾', slot: 'armor', tier: 1, cost: 650, atk: 0, def: 8, hp: 25, mp: 0, crit: 0, icon: '🛡️', desc: '堅実な経済力で攻撃を防ぐ' },
    { id: 'a_samurai', name: '紅蓮の侍アーマー', slot: 'armor', tier: 2, cost: 1250, atk: 4, def: 13, hp: 40, mp: 0, crit: 0, icon: '🥋', desc: '動きやすさと堅牢さを両立した鎧' },
    { id: 'a_swiss_vault', name: 'スイス銀行の金庫鎧', slot: 'armor', tier: 2, cost: 1450, atk: 0, def: 17, hp: 50, mp: 0, crit: 0, icon: '🏦', desc: '鉄壁の守りを誇る重装甲' },
    { id: 'a_spacesuit', name: '宇宙服マークIV', slot: 'armor', tier: 3, cost: 2350, atk: 6, def: 22, hp: 75, mp: 10, crit: 0, icon: '👨‍🚀', desc: 'これでポーランドも宇宙に行ける！？' },
    { id: 'a_aegis', name: 'イージス・バリアスーツ', slot: 'armor', tier: 3, cost: 2550, atk: 4, def: 26, hp: 90, mp: 8, crit: 0, icon: '🔰', desc: '最強の防衛システムを搭載した装甲' },

    // Accessories
    { id: 'c_clover', name: '幸運の四つ葉', slot: 'accessory', tier: 1, cost: 500, atk: 3, def: 2, hp: 15, mp: 4, crit: 0.1, icon: '🍀', desc: 'クリティカル率が上がるお守り' },
    { id: 'c_teacup', name: 'ロイヤルティーカップ', slot: 'accessory', tier: 1, cost: 600, atk: 2, def: 3, hp: 15, mp: 12, crit: 0, icon: '🍵', desc: 'MPが大きく増える優雅なカップ' },
    { id: 'c_swiss_knife', name: '万能スイスナイフ', slot: 'accessory', tier: 2, cost: 1200, atk: 10, def: 6, hp: 20, mp: 6, crit: 0.08, icon: '🔧', desc: 'どんなピンチにも対応できる万能具' },
    { id: 'c_passport', name: '最強外交パスポート', slot: 'accessory', tier: 2, cost: 1300, atk: 6, def: 8, hp: 35, mp: 12, crit: 0.05, icon: '🛂', desc: '世界中どこでもVIP待遇の証' },
    { id: 'c_crown', name: '世界連邦の王冠', slot: 'accessory', tier: 3, cost: 2250, atk: 15, def: 12, hp: 50, mp: 18, crit: 0.12, icon: '👑', desc: '全能力を劇的に引き上げる至宝' },
    { id: 'c_star', name: '宇宙の星のかけら', slot: 'accessory', tier: 3, cost: 2400, atk: 20, def: 8, hp: 40, mp: 20, crit: 0.18, icon: '🌟', desc: '宇宙の神秘を秘めた最強アクセサリ' }
  ];

  const SKILLS = [
    // Starting & Tier 1
    { id: 'plunger_strike', name: 'ラバーカップ強打', mpCost: 5, tier: 1, cost: 500, type: 'damage', power: 1.65, target: 'boss', icon: '🪠', desc: 'ATKの1.65倍ダメージ＋ボスの攻撃力を少し下げる' },
    { id: 'iai_slash', name: '居合斬り', mpCost: 6, tier: 1, cost: 550, type: 'damage', power: 1.75, critBonus: 0.3, target: 'boss', icon: '⚡', desc: '高いクリティカル率でATKの1.75倍斬撃！' },
    { id: 'freedom_cannon', name: 'フリーダムキャノン', mpCost: 7, tier: 1, cost: 600, type: 'damage', power: 1.9, target: 'boss', icon: '💥', desc: 'ATKの1.9倍の大火力砲撃！' },
    { id: 'efficiency_drive', name: '効率アップ指令', mpCost: 6, tier: 1, cost: 550, type: 'buff_all', stat: 'atk', amount: 0.25, turns: 3, target: 'allies', icon: '⚙️', desc: '3ターン、味方全員の攻撃力+25%！' },
    { id: 'tea_time', name: 'ティータイム', mpCost: 7, tier: 1, cost: 600, type: 'heal_all', power: 48, target: 'allies', icon: '🍵', desc: '味方全員のHPを回復する優雅なお茶会' },
    { id: 'baguette_flurry', name: 'バゲット連撃', mpCost: 6, tier: 1, cost: 550, type: 'damage', power: 1.8, target: 'boss', icon: '🥖', desc: '高速のパン乱打でATKの1.8倍ダメージ！' },
    { id: 'neutral_guard', name: '中立ディフェンス', mpCost: 6, tier: 1, cost: 550, type: 'buff_all', stat: 'def', amount: 0.35, turns: 3, target: 'allies', icon: '🛡️', desc: '3ターン、味方全員の防御力+35%！' },
    { id: 'nordic_blizzard', name: '北欧ブリザード', mpCost: 7, tier: 1, cost: 600, type: 'damage_debuff', power: 1.6, debuff: 'atk', target: 'boss', icon: '❄️', desc: 'ATKの1.6倍ダメージ＋ボスの攻撃力ダウン！' },

    // Tier 2
    { id: 'oda_heal', name: 'ODA緊急支援', mpCost: 9, tier: 2, cost: 1100, type: 'heal_all', power: 85, target: 'allies', icon: '🚑', desc: '味方全員のHPを大幅回復＋連帯ゲージ+12%！' },
    { id: 'tariff_break', name: '超関税ブレイク', mpCost: 8, tier: 2, cost: 1150, type: 'damage_debuff', power: 2.0, debuff: 'def', target: 'boss', icon: '📉', desc: 'ATKの2.0倍ダメージ＋ボスの防御力を下げる！' },
    { id: 'viking_rage', name: 'バイキング・レイジ', mpCost: 9, tier: 2, cost: 1200, type: 'damage', power: 2.35, target: 'boss', icon: '🪓', desc: '魂の雄叫びでATKの2.35倍ダメージ！' },
    { id: 'world_revive', name: '国際救助隊', mpCost: 10, tier: 2, cost: 1250, type: 'revive_heal', power: 95, target: 'allies', icon: '❤️‍🩹', desc: '倒れた仲間を復活させ、全員のHPを回復！' },

    // Tier 3
    { id: 'space_meteor', name: 'スペース・メテオ', mpCost: 13, tier: 3, cost: 2000, type: 'damage', power: 3.1, critBonus: 0.2, target: 'boss', icon: '☄️', desc: '宇宙からの隕石落とし！ATKの3.1倍超ダメージ！' },
    { id: 'un_sanction', name: '国連グランドバリア', mpCost: 12, tier: 3, cost: 1950, type: 'heal_and_buff', power: 90, target: 'allies', icon: '🌐', desc: '全員大回復＋攻防+25%バフ（3ターン）！' },
    { id: 'golden_strike', name: 'G7ゴールデンアタック', mpCost: 11, tier: 3, cost: 2050, type: 'damage', power: 2.85, uniteBonus: 18, target: 'boss', icon: '✨', desc: 'ATKの2.85倍ダメージ＆連帯ゲージ+18%！' }
  ];

  const GOOD_EVENTS = [
    { id: 'g_oil', title: 'レアアース＆資源発見！', desc: '領内でとんでもない資源を掘り当てた！臨時収入を獲得！', effect: { gold: 700 } },
    { id: 'g_tourism', title: '空前の観光ブーム到来！', desc: '世界中からポーランドボール観光客が押し寄せた！', effect: { gold: 550 } },
    { id: 'g_nobel', title: 'ノーベル平和賞を受賞！', desc: '功績が認められ、賞金とステータスボーナスを獲得！', effect: { gold: 500, atk: 2, def: 2 } },
    { id: 'g_festival', title: '国際グルメフェス大成功', desc: '美味しい料理でパーティの士気と体力がアップ！', effect: { hp: 20, gold: 350 } },
    { id: 'g_treaty', title: '友好条約を締結！', desc: '旅の途中で意気投合した国が仲間になってくれた！', effect: { freeCompanion: true } },
    { id: 'g_treasure', title: '伝説のコンテナを発見', desc: '港に眠っていたレア装備を手に入れた！', effect: { freeEquip: true } },
    { id: 'g_training', title: '秘密の宇宙飛行士訓練', desc: 'ハードな特訓を乗り越え、攻撃力が大幅アップ！', effect: { atk: 4, mp: 4 } },
    { id: 'g_spa', title: '秘境の温泉リゾート', desc: '疲れが吹き飛び、最大HPとMPがアップ！', effect: { hp: 28, mp: 6 } },
    { id: 'g_startup', title: 'ユニコーン企業が大ヒット', desc: '国発のアプリが世界中で流行！莫大な税収ゲット！', effect: { gold: 800 } },
    { id: 'g_shortcut', title: '新幹線ワープ！', desc: '超特急に乗せてもらい、特別ボーナスをもらった！', effect: { gold: 450, def: 3 } },
    { id: 'g_skill', title: '古文書から奥義を会得！', desc: 'バトルで使える新しいスキルをひらめいた！', effect: { freeSkill: true } },
    { id: 'g_olympics', title: '世界スポーツ大会で金メダル！', desc: '圧倒的な活躍！全ステータスが少しアップ！', effect: { hp: 15, atk: 3, def: 3 } }
  ];

  const BAD_EVENTS = [
    { id: 'b_toilet', title: '大事件！トイレが詰まった！', desc: '緊急修理業者を呼ぶハメに…（ポーランドなら逆に稼げる！？）', isToilet: true, effect: { gold: -400 } },
    { id: 'b_inflation', title: 'ハイパーインフレ発生！', desc: '物価が急上昇して所持金が目減りしてしまった…', effect: { goldPct: -0.22 } },
    { id: 'b_tariff', title: '突然の関税引き上げ！', desc: '貿易コストが跳ね上がり、資金を失った…', effect: { gold: -450 } },
    { id: 'b_border', title: '国境検問で大渋滞！', desc: 'パスポート審査に時間がかかり、次のターン1回休み…', effect: { skipTurn: 1 } },
    { id: 'b_storm', title: '大寒波＆暴風雪に遭遇', desc: '過酷な旅路でパーティが消耗してしまった（HP減少）', effect: { dmg: 22 } },
    { id: 'b_tax', title: '予想外のインフラ修繕費', desc: '橋と道路の修理にお金がかかってしまった…', effect: { gold: -380 } },
    { id: 'b_scam', title: '怪しい暗号通貨に手を出した', desc: '暴落して大損！勉強代だと思うしかない…', effect: { gold: -520 } },
    { id: 'b_strike', title: '交通ストライキ発生！', desc: '移動が止まってしまい、次のターン1回休み…', effect: { skipTurn: 1 } },
    { id: 'b_pirate', title: '海賊ボールの襲撃！', desc: 'なんとか追い払ったが、少しお金と体力を奪われた！', effect: { gold: -300, dmg: 15 } },
    { id: 'b_volcano', title: '火山噴火でフライト欠航', desc: '迂回ルートで余計な旅費がかかってしまった…', effect: { gold: -350, dmg: 12 } }
  ];

  const COOP_EVENTS = [
    { id: 'c_expo', title: '🌐 ワールド万博を共同開催！', desc: '参加者全員の協力で大成功！全員に+500G & 連帯ゲージUP！', effect: { allGold: 500, unite: 15 } },
    { id: 'c_space', title: '🚀 国際宇宙ステーション計画', desc: 'みんなで技術を持ち寄った！全員のATK+3 & DEF+3！', effect: { allAtk: 3, allDef: 3, unite: 15 } },
    { id: 'c_feast', title: '🍲 世界平和の大晩餐会', desc: '各国の料理を囲んで団結！全員の最大HP+20 & HP全回復！', effect: { allHp: 20, healAll: true, unite: 10 } },
    { id: 'c_summit', title: '🏛️ G4緊急サミット開催', desc: 'ラスボス対策を徹底協議！全員に+400G & MP+6！', effect: { allGold: 400, allMp: 6, unite: 20 } }
  ];

  // 3 Final Bosses (Scaled automatically by player count!)
  const BOSSES = [
    {
      id: 'boss_omega_reich',
      ballId: 'boss_omega_reich',
      name: 'オメガ・ライヒタングル',
      subtitle: 'すべてを併合する長方形の覇者',
      baseHp: 980,
      hpPerExtraPlayer: 920,
      baseAtk: 31,
      atkPerExtraPlayer: 5,
      def: 14,
      intro: '「グッテンターク…キミタチノ ジンセイ、ボクガ ヘイゴウ シテアゲル…」',
      skills: [
        { name: 'アンシュルス・ビーム', type: 'single', mult: 1.35, msg: '強烈な赤いレーザーが直撃！' },
        { name: '国境線大侵食', type: 'aoe', mult: 0.85, msg: '巨大な長方形が全員を押しつぶす！' },
        { name: '無限インフレ波動', type: 'aoe_debuff', mult: 0.7, msg: '経済崩壊の波動で全員の攻撃力が下がった！' },
        { name: 'オメガ・アンシュルス', type: 'heavy_aoe', mult: 1.25, msg: '空間ごと飲み込む必殺の併合攻撃！！' }
      ]
    },
    {
      id: 'boss_alien_king',
      ballId: 'boss_alien_king',
      name: 'エイリアン・エンペラー',
      subtitle: '「宇宙に行けない壁」の守護者',
      baseHp: 950,
      hpPerExtraPlayer: 900,
      baseAtk: 33,
      atkPerExtraPlayer: 5,
      def: 13,
      intro: '「ポーランド ナド、ウチュウ ニ イケル ハズガ ナイノダ！」',
      skills: [
        { name: 'UFOアブダクション光線', type: 'single', mult: 1.4, msg: '謎のトラクタービームで叩きつけられた！' },
        { name: '軌道メテオ爆撃', type: 'aoe', mult: 0.88, msg: '無数の流星がパーティ全員に降り注ぐ！' },
        { name: 'コズミック・バリア', type: 'self_buff', mult: 0, msg: 'エイリアン・エンペラーは宇宙バリアを張った！' },
        { name: 'ギャラクシー・デストロイ', type: 'heavy_aoe', mult: 1.3, msg: '銀河を焼き尽くす超光線が炸裂！！' }
      ]
    },
    {
      id: 'boss_ohio_king',
      ballId: 'boss_ohio_king',
      name: 'オハイオ大王',
      subtitle: '「Wait, it\'s all Ohio?」の混沌帝王',
      baseHp: 1020,
      hpPerExtraPlayer: 960,
      baseAtk: 30,
      atkPerExtraPlayer: 5,
      def: 12,
      intro: '「すべては 最初から オハイオ だったのさ…！」',
      skills: [
        { name: 'オハイオ・バイト', type: 'single', mult: 1.45, msg: '凄まじい牙で噛みつかれた！' },
        { name: 'すべてがオハイオ化', type: 'aoe', mult: 0.85, msg: '足元がオハイオに侵食され全員にダメージ！' },
        { name: 'カオス・サイコロ', type: 'aoe_debuff', mult: 0.75, msg: '混沌の力で全員の防御力が揺らいだ！' },
        { name: 'オールウェイズ・ハズ・ビーン', type: 'heavy_aoe', mult: 1.28, msg: '宇宙の真理がパーティ全員を襲う！！' }
      ]
    }
  ];

  // Board Definition: 3 Areas, 3 Branching Choices, 3 Checkpoint Towns, Final Boss Castle!
  // Coordinates in world space (0..2600 x 0..1000)
  const BOARD = [
    // === AREA 1: ヨーロッパ＆始まりの草原 (Nodes 0..16) ===
    { id: 0, x: 130, y: 500, type: 'start', area: 1, label: 'スタート\n旅立ちの広場', next: [1] },
    { id: 1, x: 245, y: 460, type: 'money', area: 1, amount: 400, next: [2] },
    { id: 2, x: 360, y: 420, type: 'good', area: 1, next: [3] },
    { id: 3, x: 475, y: 470, type: 'ally', area: 1, next: [4] },
    { id: 4, x: 585, y: 520, type: 'branch', area: 1, label: '分岐①', branchLabels: ['🌸 平和な観光ルート（安全・お金）', '⚡ 開拓リスクルート（仲間＆宝箱）'], next: [5, 10] },

    // Area 1 Upper Branch: Peace Route (5..9 -> 15)
    { id: 5, x: 675, y: 390, type: 'money', area: 1, amount: 450, next: [6] },
    { id: 6, x: 765, y: 300, type: 'good', area: 1, next: [7] },
    { id: 7, x: 870, y: 270, type: 'money', area: 1, amount: 500, next: [8] },
    { id: 8, x: 970, y: 315, type: 'coop', area: 1, next: [9] },
    { id: 9, x: 1045, y: 405, type: 'good', area: 1, next: [15] },

    // Area 1 Lower Branch: Risk/Reward Route (10..14 -> 15)
    { id: 10, x: 675, y: 650, type: 'bad', area: 1, next: [11] },
    { id: 11, x: 775, y: 730, type: 'treasure', area: 1, next: [12] },
    { id: 12, x: 880, y: 750, type: 'ally', area: 1, next: [13] },
    { id: 13, x: 980, y: 700, type: 'bad', area: 1, next: [14] },
    { id: 14, x: 1050, y: 605, type: 'money', area: 1, amount: 800, next: [15] },

    // Merge & Town 1
    { id: 15, x: 1120, y: 500, type: 'skill', area: 1, next: [16] },
    { id: 16, x: 1245, y: 500, type: 'town', area: 1, townTier: 1, label: '🏘️ ウィーン市場\nチェックポイント①', next: [17] },

    // === AREA 2: 大航海＆シルクロード (Nodes 17..33) ===
    { id: 17, x: 1365, y: 455, type: 'money', area: 2, amount: 600, next: [18] },
    { id: 18, x: 1475, y: 410, type: 'bad', area: 2, next: [19] },
    { id: 19, x: 1580, y: 480, type: 'branch', area: 2, label: '分岐②', branchLabels: ['⛵ 海路・貿易ルート（大金＆協力）', '🏛️ 秘境・遺跡ルート（スキル＆装備）'], next: [20, 25] },

    // Area 2 Upper Branch: Trade Route (20..24 -> 30)
    { id: 20, x: 1650, y: 350, type: 'money', area: 2, amount: 650, next: [21] },
    { id: 21, x: 1720, y: 245, type: 'good', area: 2, next: [22] },
    { id: 22, x: 1830, y: 210, type: 'coop', area: 2, next: [23] },
    { id: 23, x: 1935, y: 265, type: 'bad', area: 2, next: [24] },
    { id: 24, x: 1990, y: 375, type: 'money', area: 2, amount: 750, next: [30] },

    // Area 2 Lower Branch: Ruins Route (25..29 -> 30)
    { id: 25, x: 1650, y: 625, type: 'treasure', area: 2, next: [26] },
    { id: 26, x: 1735, y: 730, type: 'bad', area: 2, next: [27] },
    { id: 27, x: 1845, y: 760, type: 'skill', area: 2, next: [28] },
    { id: 28, x: 1945, y: 710, type: 'ally', area: 2, next: [29] },
    { id: 29, x: 2000, y: 600, type: 'good', area: 2, next: [30] },

    // Merge & Town 2
    { id: 30, x: 2060, y: 495, type: 'ally', area: 2, next: [31] },
    { id: 31, x: 2170, y: 495, type: 'good', area: 2, next: [32] },
    { id: 32, x: 2295, y: 495, type: 'town', area: 2, townTier: 2, label: '🏙️ トキオ都市\nチェックポイント②', next: [33] },

    // === AREA 3: 宇宙への道＆最終決戦前線 (Nodes 33..49) ===
    // Loops gracefully downward & right into cosmic zone!
    { id: 33, x: 2415, y: 550, type: 'money', area: 3, amount: 850, next: [34] },
    { id: 34, x: 2480, y: 670, type: 'good', area: 3, next: [35] },
    { id: 35, x: 2430, y: 795, type: 'bad', area: 3, next: [36] },
    { id: 36, x: 2320, y: 875, type: 'branch', area: 3, label: '最終分岐', branchLabels: ['🤝 国際協調ルート（全員強化＆安全）', '🚀 宇宙特訓ルート（最強装備＆仲間）'], next: [37, 41] },

    // Area 3 Upper/Inner Branch (37..40 -> 45)
    { id: 37, x: 2190, y: 830, type: 'coop', area: 3, next: [38] },
    { id: 38, x: 2065, y: 825, type: 'money', area: 3, amount: 950, next: [39] },
    { id: 39, x: 1945, y: 840, type: 'good', area: 3, next: [40] },
    { id: 40, x: 1825, y: 855, type: 'skill', area: 3, next: [45] },

    // Area 3 Outer Cosmic Branch (41..44 -> 45)
    { id: 41, x: 2210, y: 970, type: 'bad', area: 3, next: [42] },
    { id: 42, x: 2075, y: 995, type: 'treasure', area: 3, next: [43] },
    { id: 43, x: 1935, y: 990, type: 'ally', area: 3, next: [44] },
    { id: 44, x: 1810, y: 960, type: 'money', area: 3, amount: 1200, next: [45] },

    // Final Approach -> Town 3 (UN Base) -> Final Boss!
    { id: 45, x: 1690, y: 905, type: 'coop', area: 3, next: [46] },
    { id: 46, x: 1555, y: 905, type: 'treasure', area: 3, next: [47] },
    { id: 47, x: 1410, y: 905, type: 'town', area: 3, townTier: 3, label: '🌐 国連ベース\n最終準備拠点', next: [48] },
    { id: 48, x: 1245, y: 905, type: 'boss', area: 3, label: '💀 最終決戦\nラスボス城', next: [] }
  ];

  const NODE_META = {
    start:    { icon: '🚩', color: '#22c55e', name: 'スタート' },
    money:    { icon: '💰', color: '#f59e0b', name: '収入マス' },
    good:     { icon: '✨', color: '#38bdf8', name: '良いイベント' },
    bad:      { icon: '⚡', color: '#ef4444', name: '悪いイベント' },
    ally:     { icon: '🤝', color: '#ec4899', name: '仲間加入' },
    treasure: { icon: '🎁', color: '#a855f7', name: '宝箱マス' },
    skill:    { icon: '📘', color: '#6366f1', name: 'スキル習得' },
    branch:   { icon: '🔀', color: '#14b8a6', name: 'ルート分岐' },
    coop:     { icon: '🌐', color: '#10b981', name: '協力イベント' },
    town:     { icon: '🏘️', color: '#f97316', name: 'チェックポイントの町' },
    boss:     { icon: '💀', color: '#991b1b', name: 'ラスボス城' }
  };

  function getCountry(id) { return COUNTRIES.find(c => c.id === id) || COUNTRIES[0]; }
  function getCompanion(id) { return COMPANIONS.find(c => c.id === id); }
  function getEquip(id) { return EQUIPMENT.find(e => e.id === id); }
  function getSkill(id) { return SKILLS.find(s => s.id === id); }
  function getBoss(id) { return BOSSES.find(b => b.id === id) || BOSSES[0]; }
  function getNode(id) { return BOARD[id] || BOARD[0]; }

  return {
    COUNTRIES,
    COMPANIONS,
    SYNERGIES,
    EQUIPMENT,
    SKILLS,
    GOOD_EVENTS,
    BAD_EVENTS,
    COOP_EVENTS,
    BOSSES,
    BOARD,
    NODE_META,
    getCountry,
    getCompanion,
    getEquip,
    getSkill,
    getBoss,
    getNode
  };
})();
