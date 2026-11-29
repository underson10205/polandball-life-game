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

  // World-affairs flavored money events (shown whenever landing on a 💰 tile!)
  const MONEY_EVENTS = [
    { title: '🇺🇸 アメリカから大型の経済支援を受けた！', desc: 'マーシャル・プラン級の友好支援金が到着！国庫が一気に潤った！' },
    { title: '🇪🇺 EUのインフラ補助金が採択された！', desc: 'ブリュッセルでのプレゼンが大成功し、巨額の補助金を獲得！' },
    { title: '🇸🇦 中東の石油パイプライン配当金が入った！', desc: 'エネルギー外交の成果で安定した資源マネーが流れ込んできた！' },
    { title: '🇯🇵 日本との新幹線輸出プロジェクトが大成功！', desc: '超特急インフラが開通し、莫大な経済効果と資金をゲット！' },
    { title: '🇨🇭 スイス銀行の秘密口座に利息がついた！', desc: '堅実な国際金融ネットワークのおかげで臨時ボーナスを獲得！' },
    { title: '🇧🇷 ブラジルのコーヒー＆大豆輸出が記録的大豊作！', desc: '南米との自由貿易協定が大当たりし、貿易黒字が急拡大！' },
    { title: '🇰🇷 半導体＆エンタメ輸出が世界中で大ヒット！', desc: 'アジア発のテクノロジー投資が実を結び、大金を手に入れた！' },
    { title: '🇦🇺 オーストラリアのレアメタル＆観光収入が急増！', desc: 'オセアニア航路の活況で港が大賑わい！関税収入アップ！' },
    { title: '🇩🇪 ドイツとの精密機械トレードが絶好調！', desc: '「Wörk! Wörk!」の精神で生産性が爆上がりし、大儲け！' },
    { title: '🇫🇷 パリ万博＆美食ツアーで観光客が殺到！', desc: '世界遺産とグルメの魅力で外貨をたっぷり稼ぎ出した！' },
    { title: '🇬🇧 ロンドン金融街（シティ）で国債運用が大成功！', desc: '優雅なティータイムの間に投資リターンが積み上がった！' },
    { title: '🌍 国際通貨基金（IMF）から特別開発ボーナス！', desc: '健全な財政運営が世界から高く評価され、資金援助を獲得！' }
  ];

  const GOOD_EVENTS = [
    { id: 'g_oil', title: '🛢️ 北海・中東で新油田＆レアアース発見！', desc: '資源調査隊が大発見！世界中の市場から資金が集まった！', effect: { gold: 750 } },
    { id: 'g_tourism', title: '📸 世界遺産登録で空前の観光ブーム！', desc: 'ユネスコ世界遺産に認定され、世界中からポーランドボール観光客が殺到！', effect: { gold: 600 } },
    { id: 'g_nobel', title: '🏅 ノーベル平和賞を受賞！', desc: '国際社会への貢献が認められ、賞金とステータスボーナスを獲得！', effect: { gold: 550, atk: 2, def: 2 } },
    { id: 'g_festival', title: '🍜 国際グルメサミット大成功！', desc: '世界各国の名物料理でパーティの士気と体力が大きくアップ！', effect: { hp: 22, gold: 400 } },
    { id: 'g_treaty', title: '🤝 歴史的な友好条約を締結！', desc: '外交交渉が大成功！意気投合した国がパーティの仲間になってくれた！', effect: { freeCompanion: true } },
    { id: 'g_treasure', title: '🚢 国際貿易港で伝説のコンテナを発見！', desc: '世界の最新技術が詰まったレア装備を手に入れた！', effect: { freeEquip: true } },
    { id: 'g_training', title: '🚀 NASA＆ESA合同の宇宙飛行士訓練に参加！', desc: '過酷な無重力トレーニングを乗り越え、攻撃力とMPが大幅アップ！', effect: { atk: 4, mp: 5 } },
    { id: 'g_spa', title: '♨️ アルプス＆箱根の秘境リゾートで休養！', desc: '長旅の疲れが吹き飛び、最大HPとMPがアップ！', effect: { hp: 30, mp: 6 } },
    { id: 'g_startup', title: '💻 シリコンバレー級のIT企業が誕生！', desc: '自国発のアプリが世界中でダウンロードされ、莫大な税収ゲット！', effect: { gold: 850 } },
    { id: 'g_rail', title: '🚄 国際高速鉄道の開通式典に招待！', desc: '物流革命の恩恵で資金と防御力がアップ！', effect: { gold: 500, def: 3 } },
    { id: 'g_skill', title: '📜 世界の古文書から外交奥義を会得！', desc: 'ラスボス戦で使える新しいスキルをひらめいた！', effect: { freeSkill: true } },
    { id: 'g_olympics', title: '🥇 国際スポーツ大会で金メダルラッシュ！', desc: '世界が熱狂する大活躍！全ステータスがアップ！', effect: { hp: 18, atk: 3, def: 3 } },
    { id: 'g_green', title: '🌱 再生可能エネルギー革命をリード！', desc: '世界中からクリーン技術への投資が殺到し、資金と防御力アップ！', effect: { gold: 650, def: 2 } }
  ];

  const BAD_EVENTS = [
    { id: 'b_toilet', title: '🚽 大事件！大使館のトイレが詰まった！', desc: '緊急修理業者を呼ぶハメに…（ポーランドなら逆に稼げる！？）', isToilet: true, effect: { gold: -420 } },
    { id: 'b_inflation', title: '📈 世界的なハイパーインフレ発生！', desc: '急激な物価高騰と為替変動で、所持金が目減りしてしまった…', effect: { goldPct: -0.2 } },
    { id: 'b_tariff', title: '📉 大国同士の関税戦争に巻き込まれた！', desc: '輸出入コストが跳ね上がり、貿易資金を失った…', effect: { gold: -480 } },
    { id: 'b_suez', title: '🚢 運河で巨大コンテナ船が座礁！', desc: '世界物流が大渋滞！足止めされて次のターン1回休み…', effect: { skipTurn: 1 } },
    { id: 'b_border', title: '🛂 国境検問のシステム障害で大渋滞！', desc: 'パスポート審査が進まず、次のターン1回休み…', effect: { skipTurn: 1 } },
    { id: 'b_storm', title: '🌀 大規模ハリケーン＆寒波に遭遇！', desc: '荒れ狂う嵐の中を強行軍してパーティが消耗してしまった（HP減少）', effect: { dmg: 22 } },
    { id: 'b_cyber', title: '💻 謎のハッカー集団からサイバー攻撃！', desc: '緊急セキュリティ復旧のため多額の予算がかかってしまった…', effect: { gold: -420 } },
    { id: 'b_oilshock', title: '⛽ 突然のオイルショック発生！', desc: '燃料費と旅費が高騰し、痛い出費になってしまった…', effect: { gold: -460 } },
    { id: 'b_strike', title: '🚆 国際鉄道＆空港で大規模ストライキ！', desc: '交通機関がストップしてしまい、次のターン1回休み…', effect: { skipTurn: 1 } },
    { id: 'b_pirate', title: '🏴‍☠️ 海峡で海賊ボールの襲撃を受けた！', desc: 'なんとか追い払ったが、少しお金と体力を奪われた！', effect: { gold: -320, dmg: 16 } },
    { id: 'b_volcano', title: '🌋 火山噴火の火山灰でフライト欠航！', desc: '迂回ルートで余計な旅費と体力を消耗してしまった…', effect: { gold: -380, dmg: 14 } }
  ];

  const COOP_EVENTS = [
    { id: 'c_expo', title: '🌐 ワールド万博をみんなで共同開催！', desc: '参加者全員の協力で大成功！全員に+550G & 連帯ゲージUP！', effect: { allGold: 550, unite: 15 } },
    { id: 'c_space', title: '🚀 国際宇宙ステーション（ISS）共同開発！', desc: '各国の最先端技術を持ち寄った！全員のATK+3 & DEF+3！', effect: { allAtk: 3, allDef: 3, unite: 15 } },
    { id: 'c_feast', title: '🍲 世界平和の大晩餐会を開催！', desc: '各国の料理を囲んで団結！全員の最大HP+22 & HP/MP全回復！', effect: { allHp: 22, healAll: true, unite: 12 } },
    { id: 'c_summit', title: '🏛️ G7/G20 緊急サミットで連携強化！', desc: 'ラスボス対策の国際基金を設立！全員に+450G & MP+6！', effect: { allGold: 450, allMp: 6, unite: 20 } },
    { id: 'c_worldcup', title: '⚽ ワールドカップ共催で大盛り上がり！', desc: '世界がひとつに！全員に+500G & ATK+2！', effect: { allGold: 500, allAtk: 2, allDef: 1, unite: 15 } }
  ];

  // 3 Final Bosses (Scaled automatically by player count!)
  const BOSSES = [
    {
      id: 'boss_omega_reich',
      ballId: 'boss_omega_reich',
      name: 'オメガ・ライヒタングル',
      subtitle: 'すべてを併合する長方形の覇者',
      baseHp: 1200,
      hpPerExtraPlayer: 1050,
      baseAtk: 33,
      atkPerExtraPlayer: 5,
      def: 15,
      intro: '「グッテンターク…キミタチノ セカイ、ボクガ ヘイゴウ シテアゲル…」',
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
      baseHp: 1150,
      hpPerExtraPlayer: 1020,
      baseAtk: 35,
      atkPerExtraPlayer: 5,
      def: 14,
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
      baseHp: 1260,
      hpPerExtraPlayer: 1100,
      baseAtk: 32,
      atkPerExtraPlayer: 5,
      def: 13,
      intro: '「すべては 最初から オハイオ だったのさ…！」',
      skills: [
        { name: 'オハイオ・バイト', type: 'single', mult: 1.45, msg: '凄まじい牙で噛みつかれた！' },
        { name: 'すべてがオハイオ化', type: 'aoe', mult: 0.85, msg: '足元がオハイオに侵食され全員にダメージ！' },
        { name: 'カオス・サイコロ', type: 'aoe_debuff', mult: 0.75, msg: '混沌の力で全員の防御力が揺らいだ！' },
        { name: 'オールウェイズ・ハズ・ビーン', type: 'heavy_aoe', mult: 1.28, msg: '宇宙の真理がパーティ全員を襲う！！' }
      ]
    }
  ];

  // World Map Size: 3400 x 1700
  // Around-the-World Board: Europe -> (Sea/Air) -> Africa & Middle East -> Asia -> (Sea/Air) -> Americas -> Atlantic -> Final Boss!
  // 4 Checkpoint Towns: [13 (Vienna), 29 (Cairo), 45 (Tokyo), 69 (New York UN HQ)], Final Boss: 75
  const CHECKPOINT_TOWNS = [13, 29, 45, 69];
  const BOSS_NODE_ID = 75;

  const BOARD = [
    // ==================== AREA 1: ヨーロッパ出発 (0..13) ====================
    { id: 0,  x: 1790, y: 295, type: 'start', area: 1, label: '🚩 ワルシャワ\n世界一周スタート', next: [1] },
    { id: 1,  x: 1690, y: 270, type: 'money', area: 1, amount: 450, next: [2] },
    { id: 2,  x: 1585, y: 295, type: 'good',  area: 1, next: [3] },
    { id: 3,  x: 1495, y: 355, type: 'ally',  area: 1, next: [4] },
    { id: 4,  x: 1520, y: 455, type: 'branch', area: 1, label: '欧州分岐', branchLabels: ['🥐 西欧・観光ルート（安全＆お金）', '❄️ アルプス開拓ルート（宝箱＆仲間）'], next: [5, 9] },

    // Area 1 Branch A: Western Europe (5..8 -> 13)
    { id: 5,  x: 1455, y: 540, type: 'money', area: 1, amount: 500, next: [6] },
    { id: 6,  x: 1535, y: 595, type: 'good',  area: 1, next: [7] },
    { id: 7,  x: 1630, y: 575, type: 'coop',  area: 1, next: [8] },
    { id: 8,  x: 1705, y: 535, type: 'money', area: 1, amount: 500, next: [13] },

    // Area 1 Branch B: Alps & Central Europe (9..12 -> 13)
    { id: 9,  x: 1620, y: 410, type: 'bad',      area: 1, next: [10] },
    { id: 10, x: 1720, y: 380, type: 'treasure', area: 1, next: [11] },
    { id: 11, x: 1830, y: 390, type: 'ally',     area: 1, next: [12] },
    { id: 12, x: 1860, y: 465, type: 'skill',    area: 1, next: [13] },

    // Checkpoint 1: Vienna
    { id: 13, x: 1775, y: 500, type: 'town', area: 1, townTier: 1, label: '🏘️ ウィーン市場\nチェックポイント①', next: [14] },

    // ==================== 大陸間移動①: ヨーロッパ → アフリカ・中東 (14..22) ====================
    { id: 14, x: 1780, y: 590, type: 'branch', area: 2, label: '大陸移動①\n航路 or 空路', branchLabels: ['🚢 地中海・航路（安全・貿易で大金＆仲間）', '✈️ 欧州直行・空路（近道＆レア宝箱！乱気流注意）'], next: [15, 20] },

    // Sea Route: Mediterranean Sea (15..19 -> 23)
    { id: 15, x: 1680, y: 650, type: 'money', area: 2, travel: 'sea', amount: 600, next: [16] },
    { id: 16, x: 1575, y: 720, type: 'good',  area: 2, travel: 'sea', next: [17] },
    { id: 17, x: 1515, y: 830, type: 'ally',  area: 2, travel: 'sea', next: [18] },
    { id: 18, x: 1555, y: 945, type: 'money', area: 2, travel: 'sea', amount: 700, next: [19] },
    { id: 19, x: 1650, y: 1030, type: 'coop', area: 2, travel: 'sea', next: [23] },

    // Air Route: Direct Flight over Mediterranean (20..22 -> 23) — 2 steps shorter!
    { id: 20, x: 1795, y: 700, type: 'bad',      area: 2, travel: 'air', next: [21] },
    { id: 21, x: 1775, y: 835, type: 'treasure', area: 2, travel: 'air', next: [22] },
    { id: 22, x: 1755, y: 960, type: 'skill',    area: 2, travel: 'air', next: [23] },

    // ==================== AREA 2: アフリカ＆中東縦断 (23..29) ====================
    { id: 23, x: 1750, y: 1110, type: 'good',  area: 2, label: 'サハラ縦断', next: [24] },
    { id: 24, x: 1845, y: 1210, type: 'money', area: 2, amount: 650, next: [25] },
    { id: 25, x: 1965, y: 1175, type: 'bad',   area: 2, next: [26] },
    { id: 26, x: 2030, y: 1065, type: 'ally',  area: 2, next: [27] },
    { id: 27, x: 2045, y: 945,  type: 'treasure', area: 2, next: [28] },
    { id: 28, x: 2010, y: 835,  type: 'money', area: 2, amount: 750, next: [29] },

    // Checkpoint 2: Cairo / Middle East Bazaar
    { id: 29, x: 1975, y: 720, type: 'town', area: 2, townTier: 2, label: '🏜️ カイロ＆中東市場\nチェックポイント②', next: [30] },

    // ==================== AREA 3: アジア＆シルクロード大横断 (30..45) ====================
    { id: 30, x: 2100, y: 675, type: 'money', area: 3, amount: 700, next: [31] },
    { id: 31, x: 2225, y: 635, type: 'good',  area: 3, next: [32] },
    { id: 32, x: 2345, y: 580, type: 'branch', area: 3, label: 'アジア分岐', branchLabels: ['🐫 北方シルクロード（スキル＆宝箱）', '🐘 南アジア・モンスーン航路（大金＆協力）'], next: [33, 38] },

    // Asia Branch A: Northern Silk Road (33..37 -> 43)
    { id: 33, x: 2425, y: 465, type: 'bad',      area: 3, next: [34] },
    { id: 34, x: 2540, y: 390, type: 'skill',    area: 3, next: [35] },
    { id: 35, x: 2675, y: 370, type: 'treasure', area: 3, next: [36] },
    { id: 36, x: 2800, y: 400, type: 'ally',     area: 3, next: [37] },
    { id: 37, x: 2910, y: 430, type: 'good',     area: 3, next: [43] },

    // Asia Branch B: India & Southeast Asia (38..42 -> 43)
    { id: 38, x: 2450, y: 690, type: 'money', area: 3, amount: 750, next: [39] },
    { id: 39, x: 2565, y: 775, type: 'good',  area: 3, next: [40] },
    { id: 40, x: 2695, y: 785, type: 'coop',  area: 3, next: [41] },
    { id: 41, x: 2815, y: 715, type: 'bad',   area: 3, next: [42] },
    { id: 42, x: 2915, y: 615, type: 'money', area: 3, amount: 850, next: [43] },

    // East Asia -> Checkpoint 3: Tokyo
    { id: 43, x: 2985, y: 515, type: 'good',  area: 3, next: [44] },
    { id: 44, x: 3065, y: 445, type: 'ally',  area: 3, next: [45] },
    { id: 45, x: 3130, y: 550, type: 'town',  area: 3, townTier: 2, label: '🗼 トキオ都市\nチェックポイント③', next: [46] },

    // ==================== 大陸間移動②: アジア → 南北アメリカ（大洋横断！）(46..57) ====================
    { id: 46, x: 3105, y: 690, type: 'branch', area: 4, label: '大陸移動②\n航路 or 空路', branchLabels: ['🚢 オセアニア＆南太平洋航路（大金＆最強仲間！）', '✈️ 太平洋ジェット空路（超近道＆宝箱・スキル！）'], next: [47, 54] },

    // Sea Route: Oceania -> South Pacific -> South America (47..53 -> 58)
    { id: 47, x: 3035, y: 840,  type: 'money',    area: 4, travel: 'sea', amount: 850, next: [48] },
    { id: 48, x: 2960, y: 1010, type: 'good',     area: 4, travel: 'sea', next: [49] },
    { id: 49, x: 2920, y: 1185, type: 'ally',     area: 4, travel: 'sea', label: 'シドニー港', next: [50] },
    { id: 50, x: 2730, y: 1320, type: 'money',    area: 4, travel: 'sea', amount: 1000, next: [51] },
    { id: 51, x: 2420, y: 1445, type: 'coop',     area: 4, travel: 'sea', next: [52] },
    { id: 52, x: 1850, y: 1500, type: 'treasure', area: 4, travel: 'sea', next: [53] },
    { id: 53, x: 1280, y: 1445, type: 'money',    area: 4, travel: 'sea', amount: 1100, next: [58] },

    // Air Route: High-Speed Trans-Pacific Jet (54..57 -> 58) — 3 steps shorter!
    { id: 54, x: 2780, y: 920,  type: 'bad',      area: 4, travel: 'air', next: [55] },
    { id: 55, x: 2280, y: 1060, type: 'skill',    area: 4, travel: 'air', next: [56] },
    { id: 56, x: 1700, y: 1210, type: 'treasure', area: 4, travel: 'air', next: [57] },
    { id: 57, x: 1220, y: 1260, type: 'bad',      area: 4, travel: 'air', next: [58] },

    // ==================== AREA 4: 南北アメリカ大縦断 (58..69) ====================
    { id: 58, x: 960, y: 1340, type: 'good',  area: 4, label: '南米上陸', next: [59] },
    { id: 59, x: 850, y: 1200, type: 'money', area: 4, amount: 900, next: [60] },
    { id: 60, x: 910, y: 1050, type: 'ally',  area: 4, next: [61] },
    { id: 61, x: 785, y: 925,  type: 'bad',   area: 4, next: [62] },
    { id: 62, x: 675, y: 790,  type: 'coop',  area: 4, next: [63] },
    { id: 63, x: 545, y: 670,  type: 'money', area: 4, amount: 950, next: [64] },
    { id: 64, x: 425, y: 540,  type: 'treasure', area: 4, label: '西海岸', next: [65] },
    { id: 65, x: 470, y: 405,  type: 'good',  area: 4, next: [66] },
    { id: 66, x: 595, y: 345,  type: 'skill', area: 4, next: [67] },
    { id: 67, x: 725, y: 355,  type: 'bad',   area: 4, next: [68] },
    { id: 68, x: 845, y: 395,  type: 'money', area: 4, amount: 1100, next: [69] },

    // Checkpoint 4: New York UN Headquarters (Final Prep!)
    { id: 69, x: 955, y: 450, type: 'town', area: 4, townTier: 3, label: '🗽 ニューヨーク国連本部\n最終準備拠点', next: [70] },

    // ==================== FINAL APPROACH: 大西洋横断 → ラスボス城 (70..75) ====================
    { id: 70, x: 1075, y: 440, type: 'coop',     area: 4, travel: 'sea', next: [71] },
    { id: 71, x: 1165, y: 410, type: 'treasure', area: 4, travel: 'sea', next: [72] },
    { id: 72, x: 1235, y: 375, type: 'good',     area: 4, travel: 'sea', next: [73] },
    { id: 73, x: 1295, y: 335, type: 'ally',     area: 4, travel: 'sea', next: [74] },
    { id: 74, x: 1345, y: 280, type: 'coop',     area: 4, travel: 'air', next: [75] },
    { id: 75, x: 1335, y: 185, type: 'boss',     area: 4, label: '💀 ラスボス城\n地球防衛最終決戦', next: [] }
  ];

  const NODE_META = {
    start:    { icon: '🚩', color: '#22c55e', name: 'スタート' },
    money:    { icon: '💰', color: '#f59e0b', name: '世界経済マス' },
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
    MONEY_EVENTS,
    GOOD_EVENTS,
    BAD_EVENTS,
    COOP_EVENTS,
    BOSSES,
    BOARD,
    CHECKPOINT_TOWNS,
    BOSS_NODE_ID,
    NODE_META,
    getCountry,
    getCompanion,
    getEquip,
    getSkill,
    getBoss,
    getNode
  };
})();
