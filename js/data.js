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

  // 50 Unique Companion Characters (Tier 1: 18, Tier 2: 17, Tier 3: 15)
  const COMPANIONS = [
    // ==================== Tier 1 (18 companions: 1450G - 1850G) ====================
    { id: 'italy', ballId: 'italy', name: 'イタリア', region: 'europe', tier: 1, cost: 600, hp: 20, atk: 5, def: 3, mp: 4, role: 'heal', desc: 'パスタで味方を癒やす陽気な仲間' },
    { id: 'spain', ballId: 'spain', name: 'スペイン', region: 'europe', tier: 1, cost: 650, hp: 18, atk: 6, def: 2, mp: 2, role: 'atk', desc: '情熱の突撃で追加ダメージ！' },
    { id: 'korea', ballId: 'korea_ball', name: '韓国', region: 'asia', tier: 1, cost: 700, hp: 18, atk: 7, def: 3, mp: 5, role: 'atk', desc: '素早い連撃とIT支援が得意' },
    { id: 'brazil', ballId: 'brazil_ball', name: 'ブラジル', region: 'americas', tier: 1, cost: 650, hp: 24, atk: 6, def: 2, mp: 2, role: 'atk', desc: 'サンバのリズムでパーティを盛り上げる' },
    { id: 'portugal', ballId: 'portugal', name: 'ポルトガル', region: 'europe', tier: 1, cost: 600, hp: 19, atk: 5, def: 4, mp: 4, role: 'buff', desc: '大航海の知恵で防御を固める' },
    { id: 'greece', ballId: 'greece_ball', name: 'ギリシャ', region: 'ancient', tier: 1, cost: 650, hp: 17, atk: 4, def: 4, mp: 8, role: 'buff', desc: '哲学の力でMPと魔法威力を底上げ' },
    { id: 'netherlands', ballId: 'netherlands_ball', name: 'オランダ', region: 'europe', tier: 1, cost: 650, hp: 21, atk: 5, def: 4, mp: 3, role: 'buff', desc: '風車と貿易で安定した戦力を提供' },
    { id: 'belgium', ballId: 'belgium_ball', name: 'ベルギー', region: 'europe', tier: 1, cost: 550, hp: 20, atk: 4, def: 4, mp: 5, role: 'heal', desc: 'ワッフルとチョコでみんなを回復！' },
    { id: 'ireland', ballId: 'ireland_ball', name: 'アイルランド', region: 'europe', tier: 1, cost: 600, hp: 18, atk: 6, def: 3, mp: 4, role: 'buff', desc: '幸運のクローバーで味方をサポート' },
    { id: 'czech', ballId: 'czech_ball', name: 'チェコ', region: 'europe', tier: 1, cost: 650, hp: 22, atk: 6, def: 3, mp: 3, role: 'atk', desc: '中欧の職人技で堅実に戦う' },
    { id: 'hungary', ballId: 'hungary_ball', name: 'ハンガリー', region: 'europe', tier: 1, cost: 650, hp: 22, atk: 6, def: 4, mp: 2, role: 'atk', desc: '草原の騎士魂を受け継ぐ勇者' },
    { id: 'denmark', ballId: 'denmark_ball', name: 'デンマーク', region: 'nordic', tier: 1, cost: 650, hp: 23, atk: 5, def: 4, mp: 4, role: 'buff', desc: 'ブロックのように堅固な陣形を築く' },
    { id: 'thailand', ballId: 'thailand_ball', name: 'タイ', region: 'asia', tier: 1, cost: 650, hp: 20, atk: 6, def: 3, mp: 4, role: 'atk', desc: 'ムエタイ仕込みの鋭いキック！' },
    { id: 'vietnam', ballId: 'vietnam_ball', name: 'ベトナム', region: 'asia', tier: 1, cost: 650, hp: 19, atk: 7, def: 3, mp: 3, role: 'atk', desc: '不屈のゲリラ戦術で敵を翻弄！' },
    { id: 'indonesia', ballId: 'indonesia_ball', name: 'インドネシア', region: 'asia', tier: 1, cost: 600, hp: 22, atk: 5, def: 4, mp: 4, role: 'heal', desc: 'すげ笠がトレードマークの島国の仲間' },
    { id: 'mexico', ballId: 'mexico_ball', name: 'メキシコ', region: 'americas', tier: 1, cost: 650, hp: 23, atk: 6, def: 3, mp: 3, role: 'atk', desc: 'スパイシーなタコスで味方を鼓舞！' },
    { id: 'peru', ballId: 'peru_ball', name: 'ペルー', region: 'americas', tier: 1, cost: 650, hp: 20, atk: 5, def: 4, mp: 5, role: 'buff', desc: 'アンデスの高地で鍛えたタフな精神' },
    { id: 'colombia', ballId: 'colombia_ball', name: 'コロンビア', region: 'americas', tier: 1, cost: 650, hp: 21, atk: 6, def: 3, mp: 4, role: 'atk', desc: '濃厚コーヒーのパワーで全力突撃！' },

    // ==================== Tier 2 (17 companions: 2700G - 3400G) ====================
    { id: 'viking', ballId: 'viking_ball', name: 'バイキング', region: 'nordic', tier: 2, cost: 1700, hp: 34, atk: 11, def: 5, mp: 2, role: 'atk', desc: '北欧の荒くれ者！強力な斧追撃' },
    { id: 'austria', ballId: 'austria_ball', name: 'オーストリア', region: 'europe', tier: 2, cost: 1550, hp: 28, atk: 7, def: 7, mp: 9, role: 'heal', desc: 'クラシック音楽で全員を癒やす' },
    { id: 'argentina', ballId: 'argentina_ball', name: 'アルゼンチン', region: 'americas', tier: 2, cost: 1600, hp: 30, atk: 10, def: 5, mp: 4, role: 'atk', desc: '華麗なドリブルでボスの隙を突く' },
    { id: 'turkey', ballId: 'turkey_ball', name: 'トルコ', region: 'asia', tier: 2, cost: 1700, hp: 33, atk: 10, def: 6, mp: 4, role: 'atk', desc: '東西の架け橋となる頼れる戦士' },
    { id: 'saudi', ballId: 'saudi_ball', name: 'サウジアラビア', region: 'asia', tier: 2, cost: 1750, hp: 28, atk: 9, def: 6, mp: 8, role: 'buff', desc: 'オイルマネーで味方の攻撃力を底上げ' },
    { id: 'morocco', ballId: 'morocco_ball', name: 'モロッコ', region: 'ancient', tier: 2, cost: 1550, hp: 30, atk: 8, def: 7, mp: 7, role: 'buff', desc: '砂漠の知恵でパーティを守る' },
    { id: 'canada', ballId: 'canada_ball', name: 'カナダ', region: 'americas', tier: 2, cost: 1600, hp: 36, atk: 8, def: 7, mp: 6, role: 'heal', desc: 'メープルシロップと優しさで味方を支える' },
    { id: 'australia', ballId: 'australia_ball', name: 'オーストラリア', region: 'americas', tier: 2, cost: 1650, hp: 34, atk: 10, def: 5, mp: 4, role: 'atk', desc: '野生の大地を生き抜くタフな戦士' },
    { id: 'finland', ballId: 'finland_ball', name: 'フィンランド', region: 'nordic', tier: 2, cost: 1700, hp: 32, atk: 12, def: 5, mp: 4, role: 'atk', desc: '雪原の凄腕スナイパー！命中率抜群' },
    { id: 'norway', ballId: 'norway_ball', name: 'ノルウェー', region: 'nordic', tier: 2, cost: 1650, hp: 35, atk: 9, def: 7, mp: 5, role: 'buff', desc: 'フィヨルドの守護者！高い耐久力' },
    { id: 'iceland', ballId: 'iceland_ball', name: 'アイスランド', region: 'nordic', tier: 2, cost: 1550, hp: 29, atk: 8, def: 6, mp: 10, role: 'heal', desc: '氷と火山の温泉パワーで癒やす' },
    { id: 'ukraine', ballId: 'ukraine_ball', name: 'ウクライナ', region: 'europe', tier: 2, cost: 1700, hp: 35, atk: 10, def: 7, mp: 4, role: 'atk', desc: 'ひまわり畑を守る不屈の勇者！' },
    { id: 'india', ballId: 'india_ball', name: 'インド', region: 'asia', tier: 2, cost: 1750, hp: 30, atk: 9, def: 6, mp: 10, role: 'buff', desc: 'スパイスと最先端ITで味方を強化！' },
    { id: 'singapore', ballId: 'singapore', name: 'トライガポール', region: 'asia', tier: 2, cost: 1800, hp: 28, atk: 10, def: 7, mp: 9, role: 'buff', desc: '三角形の超エリート金融国家！' },
    { id: 'south_africa', ballId: 'south_africa_ball', name: '南アフリカ', region: 'ancient', tier: 2, cost: 1600, hp: 34, atk: 9, def: 6, mp: 5, role: 'atk', desc: '虹の国から来たエネルギッシュな仲間' },
    { id: 'cameroon', ballId: 'cameroon_ball', name: 'カメルーン', region: 'ancient', tier: 2, cost: 1500, hp: 33, atk: 10, def: 5, mp: 4, role: 'atk', desc: '不屈のライオン級のフィジカル！' },
    { id: 'pirate', ballId: 'pirate_ball', name: 'カリブ海賊ボール', region: 'americas', tier: 2, cost: 1700, hp: 30, atk: 12, def: 4, mp: 4, role: 'atk', desc: 'お宝と大砲を愛する陽気な海賊！' },

    // ==================== Tier 3 (15 companions: 4500G - 5500G) ====================
    { id: 'spqr', ballId: 'spqr', name: '古代ローマ', region: 'ancient', tier: 3, cost: 3500, hp: 50, atk: 16, def: 10, mp: 8, role: 'atk', desc: '伝説の帝国軍団！圧倒的な攻守バランス' },
    { id: 'vatican', ballId: 'vatican_mage', name: 'バチカン魔導士', region: 'europe', tier: 3, cost: 3350, hp: 40, atk: 11, def: 8, mp: 16, role: 'heal', desc: '聖なる光でパーティを大回復！' },
    { id: 'russia', ballId: 'russia', name: 'ロシア', region: 'nordic', tier: 3, cost: 3650, hp: 58, atk: 17, def: 9, mp: 4, role: 'atk', desc: '冬将軍のタフさと圧倒的な一撃' },
    { id: 'nepal', ballId: 'nepal_demon', name: 'ネパール', region: 'asia', tier: 3, cost: 3600, hp: 44, atk: 19, def: 7, mp: 6, role: 'atk', desc: '鋭い牙でラスボスに噛みつく最強アタッカー' },
    { id: 'israel', ballId: 'israel_cube', name: 'イスラエルキューブ', region: 'ancient', tier: 3, cost: 3500, hp: 42, atk: 13, def: 11, mp: 14, role: 'buff', desc: '四次元ハイパーキューブの超科学支援' },
    { id: 'chile', ballId: 'chile_snake', name: 'チリ', region: 'americas', tier: 3, cost: 3350, hp: 46, atk: 15, def: 8, mp: 8, role: 'atk', desc: '細長すぎる体でボスをぐるぐる拘束！' },
    { id: 'china', ballId: 'china_ball', name: '中国', region: 'asia', tier: 3, cost: 3650, hp: 52, atk: 16, def: 9, mp: 8, role: 'atk', desc: '四千年の歴史とカンフー奥義が炸裂！' },
    { id: 'kazakh', ballId: 'kazakh_brick', name: 'カザフブリック', region: 'asia', tier: 3, cost: 3450, hp: 56, atk: 14, def: 12, mp: 6, role: 'buff', desc: 'レンガ型の鉄壁ボディ！最高の盾役' },
    { id: 'hussar', ballId: 'boss_hussar', name: '翼騎兵フサリア', region: 'europe', tier: 3, cost: 3700, hp: 48, atk: 19, def: 9, mp: 6, role: 'atk', desc: 'ポーランド最強伝説の翼騎兵が降臨！' },
    { id: 'napoleon', ballId: 'boss_napoleon', name: '皇帝ナポレオン', region: 'europe', tier: 3, cost: 3700, hp: 46, atk: 18, def: 9, mp: 10, role: 'atk', desc: '「余の辞書に不可能はない！」砲兵戦術の天才' },
    { id: 'byzantine', ballId: 'boss_byzantine', name: 'ビザンツ帝国', region: 'ancient', tier: 3, cost: 3500, hp: 48, atk: 14, def: 11, mp: 12, role: 'heal', desc: 'ギリシャの火と黄金の城壁で仲間を守る' },
    { id: 'egypt_mummy', ballId: 'egypt_mummy', name: '古代エジプト王', region: 'ancient', tier: 3, cost: 3400, hp: 46, atk: 15, def: 10, mp: 11, role: 'buff', desc: 'ピラミッドの神秘で味方に祝福を授ける' },
    { id: 'british_emp', ballId: 'boss_british_empire', name: '大英帝国紳士', region: 'europe', tier: 3, cost: 3800, hp: 50, atk: 17, def: 10, mp: 12, role: 'buff', desc: '七つの海を制した圧倒的ネイビー火力！' },
    { id: 'lunar_rabbit', ballId: 'lunar_rabbit', name: '月面ウサギボール', region: 'americas', tier: 3, cost: 3350, hp: 44, atk: 16, def: 8, mp: 14, role: 'heal', desc: '月からやってきた不思議な癒やしキャラ' },
    { id: 'astro_soviet', ballId: 'astro_soviet', name: '宇宙飛行士ボール', region: 'nordic', tier: 3, cost: 3800, hp: 54, atk: 18, def: 10, mp: 10, role: 'atk', desc: 'ポーランドの夢を乗せて宇宙から援護射撃！' }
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

  // 5 Equipment Slots: weapon, head, body, shield, accessory
  const EQUIP_SLOTS = [
    { id: 'weapon',    label: '武器',   icon: '⚔️' },
    { id: 'head',      label: '頭',     icon: '🪖' },
    { id: 'body',      label: '体',     icon: '🛡️' },
    { id: 'shield',    label: '盾',     icon: '🔰' },
    { id: 'accessory', label: 'アクセ', icon: '💎' }
  ];

  // 45 Equipment Items across 5 slots (including 5 Ultra-Rare Legendary pieces!)
  // Strongly buffed stats so an Equipment-focused build can battle bosses without buying companions!
  const EQUIPMENT = [
    // ==================== WEAPON (武器: 9 items) ====================
    { id: 'w_plunger', name: 'ピカピカ・ラバーカップ', slot: 'weapon', tier: 1, cost: 500, atk: 24, def: 2, hp: 25, mp: 0, crit: 0.06, icon: '🪠', desc: 'ポーランド伝統の必殺ツール' },
    { id: 'w_baguette', name: '硬質バゲットソード', slot: 'weapon', tier: 1, cost: 600, atk: 30, def: 3, hp: 15, mp: 0, crit: 0.08, icon: '🥖', desc: '焼いて3日目の超硬度フランスパン' },
    { id: 'w_saber', name: 'フサリアの騎兵サーベル', slot: 'weapon', tier: 1, cost: 650, atk: 34, def: 2, hp: 20, mp: 4, crit: 0.08, icon: '🗡️', desc: '欧州を駆け抜けた伝説の軍刀' },
    { id: 'w_katana', name: '名刀・ムラマサ', slot: 'weapon', tier: 2, cost: 1400, atk: 52, def: 4, hp: 35, mp: 8, crit: 0.14, icon: '⚔️', desc: '切れ味抜群の日本刀' },
    { id: 'w_viking_axe', name: '雷神のバトルアックス', slot: 'weapon', tier: 2, cost: 1500, atk: 58, def: 2, hp: 50, mp: 0, crit: 0.1, icon: '🪓', desc: '重厚な一撃を叩き込む北欧の斧' },
    { id: 'w_spqr_gladius', name: '皇帝のグラディウス', slot: 'weapon', tier: 2, cost: 1550, atk: 55, def: 8, hp: 45, mp: 6, crit: 0.12, icon: '🏛️', desc: '古代ローマ皇帝が愛した黄金剣' },
    { id: 'w_freedom_bazooka', name: 'フリーダム・バズーカ', slot: 'weapon', tier: 3, cost: 3150, atk: 86, def: 5, hp: 60, mp: 6, crit: 0.18, icon: '🚀', desc: '民主主義の火力を極めた最終兵器' },
    { id: 'w_excalibur', name: '聖剣エクスカリバー', slot: 'weapon', tier: 3, cost: 3400, atk: 82, def: 14, hp: 80, mp: 16, crit: 0.18, icon: '✨', desc: '伝説の王の剣。攻守ともに完璧' },
    { id: 'w_rare_cosmos', name: '【超レア】ポーランド宇宙砲・星砕き', slot: 'weapon', tier: 3, rare: true, cost: 4950, atk: 138, def: 22, hp: 130, mp: 24, crit: 0.28, icon: '🌌', desc: '宇宙の彼方から降臨した伝説の超兵器！圧倒的火力！' },

    // ==================== HEAD (頭: 9 items) ====================
    { id: 'h_beret', name: 'おしゃれベレー帽', slot: 'head', tier: 1, cost: 500, atk: 6, def: 10, hp: 45, mp: 8, crit: 0.04, icon: '🧢', desc: '気分が上がって打たれ強くなる' },
    { id: 'h_ushanka', name: 'もふもふウシャンカ', slot: 'head', tier: 1, cost: 550, atk: 4, def: 13, hp: 55, mp: 6, crit: 0, icon: '🎩', desc: '極寒の吹雪もへっちゃらな防寒帽' },
    { id: 'h_sombrero', name: '情熱ソンブレロ', slot: 'head', tier: 1, cost: 550, atk: 10, def: 9, hp: 45, mp: 8, crit: 0.06, icon: '👒', desc: '陽気なパワーで攻撃力もアップ！' },
    { id: 'h_pickelhaube', name: '鉄血ピッケルハウベ', slot: 'head', tier: 2, cost: 1300, atk: 16, def: 20, hp: 85, mp: 10, crit: 0.06, icon: '🪖', desc: 'プロイセン伝統のスパイク兜！頭突きも強力' },
    { id: 'h_kabuto', name: '戦国武将の兜', slot: 'head', tier: 2, cost: 1400, atk: 18, def: 22, hp: 90, mp: 12, crit: 0.08, icon: '⛩️', desc: '黄金の鍬形が輝く名将の兜' },
    { id: 'h_pharaoh', name: 'ファラオの黄金頭巾', slot: 'head', tier: 2, cost: 1400, atk: 14, def: 20, hp: 85, mp: 22, crit: 0.06, icon: '👑', desc: '古代の魔力が宿る神秘の頭飾り' },
    { id: 'h_space_helmet', name: 'アポロ宇宙ヘルメット', slot: 'head', tier: 3, cost: 2950, atk: 24, def: 32, hp: 145, mp: 24, crit: 0.1, icon: '👩‍🚀', desc: '宇宙線すら跳ね返す最新鋭ヘルメット' },
    { id: 'h_laurel', name: '世界皇帝の月桂冠', slot: 'head', tier: 3, cost: 3150, atk: 28, def: 30, hp: 140, mp: 30, crit: 0.14, icon: '🌿', desc: '世界中の英雄が認めた栄光の冠' },
    { id: 'h_rare_divine', name: '【超レア】創世神のギャラクシークラウン', slot: 'head', tier: 3, rare: true, cost: 4700, atk: 46, def: 52, hp: 240, mp: 46, crit: 0.18, icon: '🌠', desc: '星々の加護を受ける幻の王冠！全能力が劇的に上昇！' },

    // ==================== BODY (体: 9 items) ====================
    { id: 'b_trench', name: '英国紳士トレンチコート', slot: 'body', tier: 1, cost: 500, atk: 4, def: 14, hp: 65, mp: 6, crit: 0, icon: '🧥', desc: '雨風も攻撃もしなやかに受け流す' },
    { id: 'b_poncho', name: 'アンデス守護ポンチョ', slot: 'body', tier: 1, cost: 550, atk: 6, def: 15, hp: 75, mp: 4, crit: 0, icon: '👘', desc: '伝統織物の頑丈な防具' },
    { id: 'b_kimono', name: '剣豪の羽織袴', slot: 'body', tier: 1, cost: 650, atk: 12, def: 14, hp: 70, mp: 8, crit: 0.05, icon: '🥋', desc: '身軽な動きでカウンターを狙える' },
    { id: 'b_samurai', name: '紅蓮の侍アーマー', slot: 'body', tier: 2, cost: 1400, atk: 16, def: 28, hp: 135, mp: 8, crit: 0.06, icon: '🏮', desc: '動きやすさと堅牢さを両立した大鎧' },
    { id: 'b_swiss_vault', name: 'スイス銀行の金庫鎧', slot: 'body', tier: 2, cost: 1500, atk: 8, def: 34, hp: 160, mp: 6, crit: 0, icon: '🏦', desc: '鉄壁の守りを誇る超重装甲' },
    { id: 'b_hussar_armor', name: '翼騎兵の白銀プレート', slot: 'body', tier: 2, cost: 1550, atk: 20, def: 30, hp: 145, mp: 10, crit: 0.08, icon: '🪽', desc: '背中の翼が輝く伝説の騎士鎧' },
    { id: 'b_spacesuit', name: '宇宙服マークIV', slot: 'body', tier: 3, cost: 3150, atk: 22, def: 46, hp: 230, mp: 20, crit: 0.08, icon: '👨‍🚀', desc: 'これでポーランドも宇宙に行ける！？' },
    { id: 'b_aegis', name: 'イージス・バリアスーツ', slot: 'body', tier: 3, cost: 3350, atk: 18, def: 52, hp: 260, mp: 18, crit: 0.06, icon: '🦾', desc: '最強の防衛システムを搭載した装甲' },
    { id: 'b_rare_gundam', name: '【超レア】超合金・地球防衛パワードスーツ', slot: 'body', tier: 3, rare: true, cost: 5100, atk: 44, def: 78, hp: 390, mp: 32, crit: 0.12, icon: '🤖', desc: 'ボスの全体攻撃すら弾き返す伝説の超装甲！' },

    // ==================== SHIELD (盾: 9 items) ====================
    { id: 's_euro', name: 'ユーロの盾', slot: 'shield', tier: 1, cost: 500, atk: 2, def: 13, hp: 55, mp: 4, crit: 0, icon: '🛡️', desc: '堅実な経済力で攻撃を防ぐ' },
    { id: 's_maple', name: 'メープル・ウッドシールド', slot: 'shield', tier: 1, cost: 550, atk: 4, def: 14, hp: 65, mp: 6, crit: 0, icon: '🍁', desc: 'カナダ産の大木で作った頑丈な盾' },
    { id: 's_pizza', name: '超硬ピッツァシールド', slot: 'shield', tier: 1, cost: 550, atk: 6, def: 15, hp: 60, mp: 4, crit: 0.04, icon: '🍕', desc: '香ばしい香りで敵の攻撃をそらす！？' },
    { id: 's_roman_scutum', name: 'ローマ軍団の大盾', slot: 'shield', tier: 2, cost: 1350, atk: 10, def: 26, hp: 115, mp: 6, crit: 0.04, icon: '🏛️', desc: 'テストゥド陣形で矢の雨を完全防御' },
    { id: 's_sparta', name: 'スパルタの青銅盾', slot: 'shield', tier: 2, cost: 1400, atk: 16, def: 28, hp: 120, mp: 4, crit: 0.06, icon: '⚔️', desc: '盾で殴っても強烈な戦士の盾' },
    { id: 's_nordic_frost', name: '氷河のルーンシールド', slot: 'shield', tier: 2, cost: 1450, atk: 12, def: 28, hp: 115, mp: 14, crit: 0.05, icon: '❄️', desc: '北欧の魔法ルーンが刻まれた氷盾' },
    { id: 's_un_barrier', name: '国連ピース・ディフレクター', slot: 'shield', tier: 3, cost: 3050, atk: 18, def: 42, hp: 185, mp: 18, crit: 0.06, icon: '🌐', desc: '平和のエネルギー場であらゆる攻撃を軽減' },
    { id: 's_titanium', name: 'チタン合金・軌道シールド', slot: 'shield', tier: 3, cost: 3250, atk: 20, def: 48, hp: 200, mp: 12, crit: 0.08, icon: '🔰', desc: '衛星のレーザーすら反射する最強の盾' },
    { id: 's_rare_aegis_god', name: '【超レア】神盾アイギス・オムニバス', slot: 'shield', tier: 3, rare: true, cost: 4850, atk: 38, def: 72, hp: 310, mp: 28, crit: 0.12, icon: '🔱', desc: '神話に語られる絶対防御の盾！圧倒的な生存力！' },

    // ==================== ACCESSORY (アクセ: 9 items) ====================
    { id: 'c_clover', name: '幸運の四つ葉', slot: 'accessory', tier: 1, cost: 500, atk: 10, def: 6, hp: 35, mp: 8, crit: 0.12, icon: '🍀', desc: 'クリティカル率が大きく上がるお守り' },
    { id: 'c_teacup', name: 'ロイヤルティーカップ', slot: 'accessory', tier: 1, cost: 500, atk: 8, def: 8, hp: 40, mp: 18, crit: 0.04, icon: '🍵', desc: 'MPが大きく増える優雅なカップ' },
    { id: 'c_gold_coin', name: '黄金の貿易メダル', slot: 'accessory', tier: 1, cost: 550, atk: 12, def: 8, hp: 45, mp: 10, crit: 0.08, icon: '🪙', desc: '世界中の商人が羨む幸運のメダル' },
    { id: 'c_swiss_knife', name: '万能スイスナイフ', slot: 'accessory', tier: 2, cost: 1300, atk: 24, def: 14, hp: 70, mp: 12, crit: 0.12, icon: '🔧', desc: 'どんなピンチにも対応できる万能具' },
    { id: 'c_passport', name: '最強外交パスポート', slot: 'accessory', tier: 2, cost: 1400, atk: 20, def: 18, hp: 90, mp: 20, crit: 0.08, icon: '🛂', desc: '世界中どこでもVIP待遇の証' },
    { id: 'c_compass', name: '大航海時代の黄金羅針盤', slot: 'accessory', tier: 2, cost: 1450, atk: 26, def: 15, hp: 80, mp: 16, crit: 0.14, icon: '🧭', desc: '勝利への航路を指し示す秘宝' },
    { id: 'c_crown', name: '世界連邦の宝珠', slot: 'accessory', tier: 3, cost: 3050, atk: 38, def: 26, hp: 135, mp: 30, crit: 0.16, icon: '💎', desc: '全能力を劇的に引き上げる至宝' },
    { id: 'c_star', name: '宇宙の星のかけら', slot: 'accessory', tier: 3, cost: 3250, atk: 46, def: 20, hp: 120, mp: 34, crit: 0.22, icon: '🌟', desc: '宇宙の神秘を秘めた最強アクセサリ' },
    { id: 'c_rare_infinity', name: '【超レア】ワールド・インフィニティリング', slot: 'accessory', tier: 3, rare: true, cost: 5200, atk: 78, def: 44, hp: 220, mp: 55, crit: 0.28, icon: '💍', desc: '地球と宇宙の力が凝縮された究極の指輪！' }
  ];

  const SKILLS = [
    // Starting & Tier 1 (14-18 MP -> ~2-3 casts early game!)
    { id: 'plunger_strike', name: 'ラバーカップ強打', mpCost: 14, tier: 1, cost: 400, type: 'damage', power: 1.75, target: 'boss', icon: '🪠', desc: 'ATKの1.75倍ダメージ＋ボスの攻撃力を少し下げる' },
    { id: 'iai_slash', name: '居合斬り', mpCost: 15, tier: 1, cost: 450, type: 'damage', power: 1.85, critBonus: 0.3, target: 'boss', icon: '⚡', desc: '高いクリティカル率でATKの1.85倍斬撃！' },
    { id: 'freedom_cannon', name: 'フリーダムキャノン', mpCost: 17, tier: 1, cost: 500, type: 'damage', power: 2.0, target: 'boss', icon: '💥', desc: 'ATKの2.0倍の大火力砲撃！' },
    { id: 'efficiency_drive', name: '効率アップ指令', mpCost: 15, tier: 1, cost: 400, type: 'buff_all', stat: 'atk', amount: 0.25, turns: 3, target: 'allies', icon: '⚙️', desc: '3ターン、味方全員の攻撃力+25%！' },
    { id: 'tea_time', name: 'ティータイム', mpCost: 16, tier: 1, cost: 500, type: 'heal_all', power: 75, target: 'allies', icon: '🍵', desc: '味方全員のHPを回復する優雅なお茶会' },
    { id: 'baguette_flurry', name: 'バゲット連撃', mpCost: 15, tier: 1, cost: 450, type: 'damage', power: 1.9, target: 'boss', icon: '🥖', desc: '高速のパン乱打でATKの1.9倍ダメージ！' },
    { id: 'neutral_guard', name: '中立ディフェンス', mpCost: 15, tier: 1, cost: 400, type: 'buff_all', stat: 'def', amount: 0.35, turns: 3, target: 'allies', icon: '🛡️', desc: '3ターン、味方全員の防御力+35%！' },
    { id: 'nordic_blizzard', name: '北欧ブリザード', mpCost: 17, tier: 1, cost: 500, type: 'damage_debuff', power: 1.7, debuff: 'atk', target: 'boss', icon: '❄️', desc: 'ATKの1.7倍ダメージ＋ボスの攻撃力ダウン！' },

    // Tier 2 (26-32 MP -> ~2-3 casts mid game!)
    { id: 'oda_heal', name: 'ODA緊急支援', mpCost: 26, tier: 2, cost: 1000, type: 'heal_all', power: 135, target: 'allies', icon: '🚑', desc: '味方全員のHPを大幅回復＋連帯ゲージ+12%！' },
    { id: 'tariff_break', name: '超関税ブレイク', mpCost: 26, tier: 2, cost: 1000, type: 'damage_debuff', power: 2.15, debuff: 'def', target: 'boss', icon: '📉', desc: 'ATKの2.15倍ダメージ＋ボスの防御力を下げる！' },
    { id: 'viking_rage', name: 'バイキング・レイジ', mpCost: 28, tier: 2, cost: 1100, type: 'damage', power: 2.5, target: 'boss', icon: '🪓', desc: '魂の雄叫びでATKの2.5倍ダメージ！' },
    { id: 'world_revive', name: '国際救助隊', mpCost: 32, tier: 2, cost: 1150, type: 'revive_heal', power: 150, target: 'allies', icon: '❤️‍🩹', desc: '倒れた仲間を復活させ、全員のHPを回復！' },

    // Tier 3 (42-48 MP -> ~2-3 casts late game!)
    { id: 'space_meteor', name: 'スペース・メテオ', mpCost: 46, tier: 3, cost: 2200, type: 'damage', power: 3.3, critBonus: 0.2, target: 'boss', icon: '☄️', desc: '宇宙からの隕石落とし！ATKの3.3倍超ダメージ！' },
    { id: 'un_sanction', name: '国連グランドバリア', mpCost: 44, tier: 3, cost: 2100, type: 'heal_and_buff', power: 165, target: 'allies', icon: '🌐', desc: '全員大回復＋攻防+25%バフ（3ターン）！' },
    { id: 'golden_strike', name: 'G7ゴールデンアタック', mpCost: 42, tier: 3, cost: 2250, type: 'damage', power: 3.0, uniteBonus: 18, target: 'boss', icon: '✨', desc: 'ATKの3.0倍ダメージ＆連帯ゲージ+18%！' }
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
    { id: 'g_green', title: '🌱 再生可能エネルギー革命をリード！', desc: '世界中からクリーン技術への投資が殺到し、資金と防御力アップ！', effect: { gold: 650, def: 2 } },
    { id: 'g_exact_dice', title: '🎯 狙い撃ちダイスをゲット！', desc: '好きなサイコロの目（1〜6）を自由に選べる特別アイテムを手に入れた！', effect: { exactDice: 1 } }
  ];

  const BAD_EVENTS = [
    { id: 'b_toilet', title: '🚽 大事件！大使館のトイレが詰まった！', desc: '緊急修理業者を呼ぶハメに…（ポーランドなら逆に稼げる！？）', isToilet: true, effect: { gold: -420 } },
    { id: 'b_inflation', title: '📈 世界的なハイパーインフレ発生！', desc: '急激な物価高騰と為替変動で、所持金が目減りしてしまった…', effect: { goldPct: -0.18 } },
    { id: 'b_tariff', title: '📉 大国同士の関税戦争に巻き込まれた！', desc: '輸出入コストが跳ね上がり、貿易資金を失った…', effect: { gold: -460 } },
    { id: 'b_suez', title: '🚢 運河で巨大コンテナ船が座礁！', desc: '世界物流が大渋滞！迂回チャーター便の手配でお金がかかった…', effect: { gold: -400 } },
    { id: 'b_border', title: '🛂 国境検問のシステム障害で大混雑！', desc: '長い待ち時間でパーティがすっかり疲れてしまった…', effect: { dmg: 18, gold: -200 } },
    { id: 'b_storm', title: '🌀 大規模ハリケーン＆寒波に遭遇！', desc: '荒れ狂う嵐の中を強行軍してパーティが消耗してしまった（HP減少）', effect: { dmg: 22 } },
    { id: 'b_cyber', title: '💻 謎のハッカー集団からサイバー攻撃！', desc: '緊急セキュリティ復旧のため多額の予算がかかってしまった…', effect: { gold: -420 } },
    { id: 'b_oilshock', title: '⛽ 突然のオイルショック発生！', desc: '燃料費と旅費が高騰し、痛い出費になってしまった…', effect: { gold: -460 } },
    { id: 'b_strike', title: '🚆 国際鉄道＆空港で大規模ストライキ！', desc: '急きょ貸切バスを手配することになり、余計な旅費がかかった…', effect: { gold: -360 } },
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

  // 3 Final Bosses (Ultra-strong late-game bosses!)
  const BOSSES = [
    {
      id: 'boss_omega_reich',
      ballId: 'boss_omega_reich',
      name: 'オメガ・ライヒタングル',
      subtitle: 'すべてを併合する長方形の覇者',
      baseHp: 8500,
      hpPerExtraPlayer: 8000,
      baseAtk: 318,
      atkPerExtraPlayer: 45,
      def: 94,
      intro: '「グッテンターク…キミタチノ セカイ、ボクガ ヘイゴウ シテアゲル…」',
      skills: [
        { name: 'アンシュルス・ビーム', type: 'aoe', mult: 1.28, msg: '巨大な赤い掃射レーザーが全員を薙ぎ払う！' },
        { name: '国境線大侵食', type: 'aoe', mult: 1.42, msg: '巨大な長方形が全員を押しつぶす大ダメージ！' },
        { name: '無限インフレ波動', type: 'aoe_debuff', mult: 1.22, msg: '経済崩壊の波動が全員を襲う！' },
        { name: 'オメガ・アンシュルス', type: 'heavy_aoe', mult: 1.78, msg: '空間ごと飲み込む必殺の超全体攻撃！！' }
      ]
    },
    {
      id: 'boss_alien_king',
      ballId: 'boss_alien_king',
      name: 'エイリアン・エンペラー',
      subtitle: '「宇宙に行けない壁」の守護者',
      baseHp: 8200,
      hpPerExtraPlayer: 7600,
      baseAtk: 330,
      atkPerExtraPlayer: 48,
      def: 90,
      intro: '「ポーランド ナド、ウチュウ ニ イケル ハズガ ナイノダ！」',
      skills: [
        { name: 'UFOプラズマ掃射', type: 'aoe', mult: 1.3, msg: '無数のプラズマ光線が全員に降り注ぐ！' },
        { name: '軌道メテオ爆撃', type: 'aoe', mult: 1.44, msg: '特大の流星群がパーティ全員に直撃！' },
        { name: 'アブダクション超光線', type: 'single', mult: 1.95, msg: '破壊的な極太ビームが一点直撃！' },
        { name: 'ギャラクシー・デストロイ', type: 'heavy_aoe', mult: 1.8, msg: '銀河を焼き尽くす超全体光線が炸裂！！' }
      ]
    },
    {
      id: 'boss_ohio_king',
      ballId: 'boss_ohio_king',
      name: 'オハイオ大王',
      subtitle: '「Wait, it\'s all Ohio?」の混沌帝王',
      baseHp: 9000,
      hpPerExtraPlayer: 8400,
      baseAtk: 310,
      atkPerExtraPlayer: 44,
      def: 88,
      intro: '「すべては 最初から オハイオ だったのさ…！」',
      skills: [
        { name: 'オハイオ大地震', type: 'aoe', mult: 1.3, msg: '大地が裂けて全員に凄まじい衝撃！' },
        { name: 'すべてがオハイオ化', type: 'aoe', mult: 1.44, msg: '足元がオハイオに侵食され全員に大ダメージ！' },
        { name: 'カオス・バイト', type: 'single', mult: 1.95, msg: '凄まじい牙で噛みつかれた！' },
        { name: 'オールウェイズ・ハズ・ビーン', type: 'heavy_aoe', mult: 1.78, msg: '宇宙の真理がパーティ全員を焼き尽くす！！' }
      ]
    }
  ];

  // 5 Regional Mid-Bosses placed right after each checkpoint town! (Bosses 2-5 heavily buffed!)
  const MID_BOSSES = [
    {
      id: 'mid_1',
      ballId: 'boss_prussia',
      name: 'プロイセン騎士王',
      subtitle: 'ヨーロッパの鉄血門番（中ボス①）',
      baseHp: 820,
      hpPerExtraPlayer: 720,
      baseAtk: 56,
      atkPerExtraPlayer: 5,
      def: 16,
      rewardGold: 750,
      intro: '「欧州を抜けたいなら、我が鉄血の試練を乗り越えてみよ！」',
      skills: [
        { name: '鉄十字突撃', type: 'single', mult: 1.5, msg: '鋭い騎士の体当たりが直撃！' },
        { name: '行軍一斉砲撃', type: 'aoe', mult: 1.18, msg: '全員に砲弾が降り注いだ！' },
        { name: '鉄血の衝撃波', type: 'aoe', mult: 1.26, msg: '強烈な衝撃波が全員を吹き飛ばす！' },
        { name: 'プロイセン大進撃', type: 'heavy_aoe', mult: 1.52, msg: '怒涛の騎兵突撃が全員を襲う！！' }
      ]
    },
    {
      id: 'mid_2',
      ballId: 'boss_egypt',
      name: 'ファラオ・ピラミッド',
      subtitle: '砂漠と古代の守護神（中ボス②）',
      baseHp: 2250,
      hpPerExtraPlayer: 2150,
      baseAtk: 112,
      atkPerExtraPlayer: 20,
      def: 38,
      rewardGold: 1000,
      intro: '「古代ピラミッドの秘宝を狙う者よ、砂嵐の洗礼を受けよ！」',
      skills: [
        { name: '黄金の呪いビーム', type: 'aoe', mult: 1.22, msg: '古代の怪光線が全員を貫く！' },
        { name: 'サハラ大砂嵐', type: 'aoe', mult: 1.35, msg: '凄まじい砂嵐が全員を吹き飛ばす！' },
        { name: 'スフィンクス強打', type: 'single', mult: 1.72, msg: '巨大な一撃が直撃した！' },
        { name: 'ファラオの裁き', type: 'heavy_aoe', mult: 1.62, msg: '古代の雷鳴が全員に降り注ぐ！！' }
      ]
    },
    {
      id: 'mid_3',
      ballId: 'boss_mongol',
      name: 'モンゴル帝国ハーン',
      subtitle: 'ユーラシア草原の覇王（中ボス③）',
      baseHp: 3600,
      hpPerExtraPlayer: 3450,
      baseAtk: 162,
      atkPerExtraPlayer: 27,
      def: 54,
      rewardGold: 1300,
      intro: '「アジアの大地を駆ける覚悟はあるか！我が騎馬軍団が相手だ！」',
      skills: [
        { name: '疾風弓矢の雨', type: 'aoe', mult: 1.26, msg: '無数の矢の雨が全員に降り注ぐ！' },
        { name: '大草原の蹄', type: 'aoe', mult: 1.38, msg: '地響きとともに全員を踏み荒らす！' },
        { name: '蒼き狼の突撃', type: 'single', mult: 1.78, msg: '鋭い騎馬突撃が一点直撃した！' },
        { name: 'ユーラシア大遠征', type: 'heavy_aoe', mult: 1.66, msg: '圧倒的な突撃が全員を襲う！！' }
      ]
    },
    {
      id: 'mid_4',
      ballId: 'boss_sputnik_core',
      name: 'スプートニク・コア',
      subtitle: '太平洋防衛の軌道衛星（中ボス④）',
      baseHp: 5300,
      hpPerExtraPlayer: 5000,
      baseAtk: 220,
      atkPerExtraPlayer: 34,
      def: 70,
      rewardGold: 1650,
      intro: '「ピピピ…太平洋横断ルートヲ 封鎖中。迎撃モード 起動！」',
      skills: [
        { name: 'サテライト掃射レーザー', type: 'aoe', mult: 1.28, msg: '精密な軌道レーザーが全員を焼く！' },
        { name: '電波ジャミング波', type: 'aoe', mult: 1.4, msg: '高出力の電磁パルスが全員を襲う！' },
        { name: '極太レーザー照準', type: 'single', mult: 1.85, msg: '一点集中の高出力ビームが直撃！' },
        { name: 'オービタル・ストライク', type: 'heavy_aoe', mult: 1.72, msg: '上空からの衛星砲撃が炸裂！！' }
      ]
    },
    {
      id: 'mid_5',
      ballId: 'boss_sparta',
      name: 'スパルタ大将軍',
      subtitle: '新大陸前線の最強戦士（中ボス⑤）',
      baseHp: 7200,
      hpPerExtraPlayer: 6800,
      baseAtk: 275,
      atkPerExtraPlayer: 40,
      def: 84,
      rewardGold: 2000,
      intro: '「THIS IS SPARTA!! ラスボスに挑む前に俺を倒してみせろ！」',
      skills: [
        { name: 'スパルタ・キック', type: 'single', mult: 1.9, msg: '強烈な蹴りが直撃した！' },
        { name: 'ファランクス槍陣', type: 'aoe', mult: 1.3, msg: '無数の槍がパーティ全員を襲う！' },
        { name: '戦神の雄叫び', type: 'aoe', mult: 1.42, msg: '凄まじい闘気の嵐が全員に直撃！' },
        { name: 'スパルタ魂の咆哮', type: 'heavy_aoe', mult: 1.76, msg: '大地を揺るがす必殺の一撃！！' }
      ]
    }
  ];

  // World Map Size: 4800 x 2400 (Momotetsu-style Around-the-World Map on Realistic World Map!)
  // Uses real lon/lat coordinates projected via PBWorldMap.project(lon, lat)
  const WORLD_BOARD_BUILD = (() => {
    const nodes = [];
    const checkpoints = [];
    const proj = (lon, lat) => {
      if (window.PBWorldMap && window.PBWorldMap.project) {
        return window.PBWorldMap.project(lon, lat);
      }
      const x = Math.round(((lon + 175) / 355) * (4800 - 160) + 80);
      const y = Math.round(((80 - lat) / 142) * (2400 - 120) + 60);
      return [x, y];
    };

    function addNode(cfg) {
      const id = nodes.length;
      nodes.push({ id, next: [], ...cfg });
      return id;
    }

    const AREA_PATTERNS = {
      1: ['money', 'good', 'ally', 'money', 'bad', 'treasure', 'good', 'skill', 'coop'],
      2: ['money', 'bad', 'good', 'ally', 'treasure', 'money', 'coop', 'bad', 'skill'],
      3: ['money', 'good', 'treasure', 'bad', 'ally', 'money', 'skill', 'coop', 'good'],
      4: ['money', 'ally', 'bad', 'treasure', 'coop', 'money', 'skill', 'good', 'bad']
    };
    let patCursor = 0;

    function addSegment(fromId, lon, lat, steps, opts = {}) {
      const [toX, toY] = proj(lon, lat);
      const start = nodes[fromId];
      const {
        area = 1,
        travel = 'land',
        curve = 0,
        endType = null,
        endLabel = null,
        endCity = null,
        townTier = null,
        midBossId = null,
        branchLabels = null,
        patternOverride = null
      } = opts;

      const dx = toX - start.x;
      const dy = toY - start.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      const safeSteps = steps === 1 ? 1 : Math.max(2, Math.min(steps, Math.floor(len / 68)));

      let prevId = fromId;
      for (let i = 1; i <= safeSteps; i++) {
        const t = i / safeSteps;
        const arc = Math.sin(t * Math.PI) * curve;
        const x = Math.round(start.x + dx * t + nx * arc);
        const y = Math.round(start.y + dy * t + ny * arc);
        const isLast = i === safeSteps;

        let type;
        if (isLast && endType) {
          type = endType;
        } else {
          const pat = patternOverride || AREA_PATTERNS[area] || AREA_PATTERNS[1];
          type = pat[patCursor++ % pat.length];
        }

        const nodeCfg = {
          x,
          y,
          type,
          area,
          travel,
          amount: type === 'money' ? (400 + area * 180) : undefined
        };
        if (isLast) {
          if (endLabel) nodeCfg.label = endLabel;
          if (endCity) nodeCfg.city = endCity;
          if (townTier) nodeCfg.townTier = townTier;
          if (midBossId) nodeCfg.midBossId = midBossId;
          if (branchLabels) nodeCfg.branchLabels = branchLabels;
        }
        const nid = addNode(nodeCfg);
        nodes[prevId].next.push(nid);
        prevId = nid;
      }
      return prevId;
    }

    function connectToExisting(fromId, targetId, steps, opts = {}) {
      const target = nodes[targetId];
      if (steps <= 1) {
        nodes[fromId].next.push(targetId);
        return targetId;
      }
      const start = nodes[fromId];
      const { area = 1, travel = 'land', curve = 0, patternOverride = null } = opts;
      const dx = target.x - start.x;
      const dy = target.y - start.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      const safeSteps = Math.max(2, Math.min(steps, Math.floor(len / 68)));

      let prevId = fromId;
      for (let i = 1; i < safeSteps; i++) {
        const t = i / safeSteps;
        const arc = Math.sin(t * Math.PI) * curve;
        const x = Math.round(start.x + dx * t + nx * arc);
        const y = Math.round(start.y + dy * t + ny * arc);
        const pat = patternOverride || AREA_PATTERNS[area] || AREA_PATTERNS[1];
        const type = pat[patCursor++ % pat.length];
        const nid = addNode({
          x, y, type, area, travel,
          amount: type === 'money' ? (400 + area * 180) : undefined
        });
        nodes[prevId].next.push(nid);
        prevId = nid;
      }
      nodes[prevId].next.push(targetId);
      return targetId;
    }

    // ==================== 1. EUROPE & RUSSIA ====================
    const [wx, wy] = proj(21.0, 52.2);
    const warsaw = addNode({ x: wx, y: wy, type: 'start', area: 1, city: 'ワルシャワ', label: '🚩 ワルシャワ\n世界一周スタート' });
    const berlin = addSegment(warsaw, 13.4, 52.5, 2, { area: 1, endType: 'money', endCity: 'ベルリン' });
    const london = addSegment(berlin, -0.1, 51.5, 3, { area: 1, curve: -18, endType: 'ally', endCity: 'ロンドン' });
    const paris = addSegment(london, 2.3, 48.8, 1, {
      area: 1, endType: 'branch', endCity: 'パリ', endLabel: '欧州・ロシア分岐',
      branchLabels: ['❄️ 北欧・バルト海ルート（オランダ・デンマーク・スウェーデン・フィンランド）', '🏛️ 南欧・バルカンルート（スペイン・イタリア・ギリシャ・トルコ・ウクライナ）']
    });

    // Branch 1A: Paris -> Amsterdam -> Copenhagen -> Trondheim -> Stockholm -> Helsinki -> St. Petersburg -> Moscow (11 steps)
    const amsterdam = addSegment(paris, 4.9, 52.4, 1, { area: 1, endType: 'money', endCity: 'アムステルダム', patternOverride: ['money'] });
    const copenhagen = addSegment(amsterdam, 12.6, 55.7, 2, { area: 1, endType: 'treasure', endCity: 'コペンハーゲン', patternOverride: ['bad', 'treasure'] });
    const trondheim = addSegment(copenhagen, 10.4, 63.4, 2, { area: 1, endType: 'good', endCity: 'トロンハイム', patternOverride: ['good', 'money'] });
    const stockholm = addSegment(trondheim, 18.1, 59.3, 1, { area: 1, endType: 'ally', endCity: 'ストックホルム', patternOverride: ['ally'] });
    const helsinki = addSegment(stockholm, 24.9, 60.2, 1, { area: 1, endType: 'skill', endCity: 'ヘルシンキ', patternOverride: ['skill'] });
    const stpetersburg = addSegment(helsinki, 30.3, 59.9, 1, { area: 1, endType: 'money', endCity: 'サンクトペテルブルク', patternOverride: ['money'] });
    const moscow = addSegment(stpetersburg, 37.6, 55.7, 2, { area: 1, endType: 'town', townTier: 1, endCity: 'モスクワ', endLabel: '🏰 モスクワ\nチェックポイント①' });
    checkpoints.push(moscow);

    // Branch 1B: Paris -> Madrid -> Rome -> Athens -> Istanbul -> Kyiv -> Moscow (11 steps — balanced!)
    const madrid = addSegment(paris, -3.7, 40.4, 2, { area: 1, endType: 'money', endCity: 'マドリード', patternOverride: ['money', 'good'] });
    const rome = addSegment(madrid, 12.5, 41.9, 2, { area: 1, curve: 18, endType: 'ally', endCity: 'ローマ', patternOverride: ['good', 'ally'] });
    const athens = addSegment(rome, 23.7, 38.0, 2, { area: 1, curve: 12, endType: 'coop', endCity: 'アテネ', patternOverride: ['money', 'coop'] });
    const istanbul = addSegment(athens, 29.0, 41.0, 1, { area: 1, endType: 'treasure', endCity: 'イスタンブール', patternOverride: ['treasure'] });
    const kyiv = addSegment(istanbul, 30.5, 50.4, 2, { area: 1, endType: 'money', endCity: 'キーウ', patternOverride: ['money', 'ally'] });
    connectToExisting(kyiv, moscow, 2, { area: 1, patternOverride: ['good', 'money'] });

    // MID-BOSS ① right after Moscow!
    const mid1 = addSegment(moscow, 38.0, 46.5, 1, { area: 1, endType: 'midboss', midBossId: 'mid_1', endCity: '👹 中ボス① プロイセン騎士王' });

    // ==================== 2. FULL AFRICA MULTI-COUNTRY TOUR ====================
    const cairoSplit = addSegment(mid1, 31.2, 30.0, 4, {
      area: 2, endType: 'branch', endCity: 'カイロ分岐', endLabel: 'アフリカ縦断！\n西海岸 or 東＆マダガスカル',
      branchLabels: ['🌊 北・西・中央アフリカ縦断（リビア・アルジェリア・モロッコ・セネガル・ナイジェリア・コンゴ）', '🦁 東アフリカ＆マダガスカル縦断（スーダン・エチオピア・ケニア・タンザニア・マダガスカル）']
    });

    // Branch 2A (North -> West -> Central -> South Africa: 16 steps)
    const tripoli = addSegment(cairoSplit, 13.2, 32.9, 2, { area: 2, endType: 'money', endCity: 'トリポリ', patternOverride: ['money', 'good'] });
    const algiers = addSegment(tripoli, 3.0, 36.7, 2, { area: 2, endType: 'coop', endCity: 'アルジェ', patternOverride: ['good', 'coop'] });
    const casablanca = addSegment(algiers, -7.6, 33.6, 2, { area: 2, endType: 'treasure', endCity: 'カサブランカ', patternOverride: ['money', 'treasure'] });
    const dakar = addSegment(casablanca, -17.4, 14.7, 3, { area: 2, curve: -18, endType: 'ally', endCity: 'ダカール', patternOverride: ['good', 'ally', 'money'] });
    const lagos = addSegment(dakar, 3.4, 6.5, 2, { area: 2, curve: 18, endType: 'money', endCity: 'ラゴス', patternOverride: ['money', 'coop'] });
    const kinshasa = addSegment(lagos, 15.3, -4.3, 2, { area: 2, endType: 'skill', endCity: 'キンシャサ', patternOverride: ['bad', 'skill'] });
    const capetown = addSegment(kinshasa, 18.4, -33.9, 3, { area: 2, endType: 'town', townTier: 2, endCity: 'ケープタウン', endLabel: '🌍 ケープタウン\nチェックポイント②' });
    checkpoints.push(capetown);

    // Branch 2B (East Africa & Madagascar -> South Africa: 16 steps — balanced!)
    const khartoum = addSegment(cairoSplit, 32.5, 15.5, 3, { area: 2, endType: 'treasure', endCity: 'ハルツーム', patternOverride: ['bad', 'treasure', 'good'] });
    const addis = addSegment(khartoum, 38.7, 9.0, 2, { area: 2, endType: 'skill', endCity: 'アディスアベバ', patternOverride: ['skill', 'good'] });
    const nairobi = addSegment(addis, 36.8, -1.3, 2, { area: 2, endType: 'ally', endCity: 'ナイロビ', patternOverride: ['money', 'ally'] });
    const dar = addSegment(nairobi, 39.3, -6.8, 2, { area: 2, endType: 'money', endCity: 'ダルエスサラーム', patternOverride: ['good', 'money'] });
    const madagascar = addSegment(dar, 47.5, -18.9, 3, { area: 2, travel: 'sea', endType: 'treasure', endCity: 'マダガスカル', patternOverride: ['treasure', 'ally', 'bad'] });
    connectToExisting(madagascar, capetown, 4, { area: 2, travel: 'sea', curve: 22, patternOverride: ['good', 'money', 'skill'] });

    // MID-BOSS ② right after Cape Town!
    const mid2 = addSegment(capetown, 29.0, -29.0, 1, { area: 2, endType: 'midboss', midBossId: 'mid_2', endCity: '👹 中ボス② ファラオ・ピラミッド' });

    // ==================== 3. MIDDLE EAST & SOUTH ASIA ====================
    const riyadh = addSegment(mid2, 46.7, 24.7, 4, { area: 2, travel: 'sea', curve: 140, endType: 'money', endCity: 'リヤド' });
    const dubai = addSegment(riyadh, 55.3, 25.2, 2, { area: 2, endType: 'treasure', endCity: 'ドバイ' });
    const tehran = addSegment(dubai, 51.4, 35.7, 2, { area: 3, endType: 'ally', endCity: 'テヘラン' });
    const mumbai = addSegment(tehran, 72.9, 19.1, 4, { area: 3, curve: 18, endType: 'town', townTier: 2, endCity: 'ムンバイ', endLabel: '🕌 ムンバイ\nチェックポイント③' });
    checkpoints.push(mumbai);

    // MID-BOSS ③ right after Mumbai!
    const mid3 = addSegment(mumbai, 75.5, 24.0, 1, { area: 3, endType: 'midboss', midBossId: 'mid_3', endCity: '👹 中ボス③ モンゴル帝国ハーン' });

    const asiaSplit = addSegment(mid3, 77.2, 28.6, 2, {
      area: 3, endType: 'branch', endCity: 'デリー', endLabel: 'ユーラシア＆アジア大横断',
      branchLabels: ['🚂 中央アジア・シベリア・東アジアルート（ウズベキスタン・ロシア・モンゴル・中国・韓国）', '🌴 東南アジア諸島ルート（タイ・ベトナム・シンガポール・インドネシア・フィリピン・台湾）']
    });

    // Branch 3A (Central Asia -> Siberia -> Mongolia -> China -> Korea -> Japan: 16 steps)
    const tashkent = addSegment(asiaSplit, 69.2, 41.3, 2, { area: 3, endType: 'money', endCity: 'タシケント', patternOverride: ['good', 'money'] });
    const novosibirsk = addSegment(tashkent, 82.9, 55.0, 4, { area: 3, endType: 'treasure', endCity: 'ノヴォシビルスク', patternOverride: ['bad', 'treasure', 'skill', 'good'] });
    const ulaan = addSegment(novosibirsk, 106.9, 47.9, 4, { area: 3, endType: 'ally', endCity: 'ウランバートル', patternOverride: ['good', 'ally', 'money', 'treasure'] });
    const beijing = addSegment(ulaan, 116.4, 39.9, 2, { area: 3, endType: 'treasure', endCity: '北京', patternOverride: ['treasure', 'good'] });
    const seoul = addSegment(beijing, 127.0, 37.6, 2, { area: 3, endType: 'skill', endCity: 'ソウル', patternOverride: ['skill', 'ally'] });
    const tokyo = addSegment(seoul, 139.7, 35.7, 3, { area: 3, travel: 'sea', endType: 'town', townTier: 2, endCity: '東京', endLabel: '🗼 東京\nチェックポイント④' });
    checkpoints.push(tokyo);

    // Branch 3B (Thailand -> Vietnam -> Singapore -> Indonesia -> Philippines -> Taiwan -> Japan: ~15 steps)
    const bangkok = addSegment(asiaSplit, 100.5, 13.8, 3, { area: 3, endType: 'money', endCity: 'バンコク', patternOverride: ['money', 'good', 'coop'] });
    const hanoi = addSegment(bangkok, 105.8, 21.0, 2, { area: 3, endType: 'ally', endCity: 'ハノイ', patternOverride: ['good', 'ally'] });
    const singapore = addSegment(hanoi, 103.8, 1.3, 3, { area: 3, travel: 'sea', endType: 'coop', endCity: 'シンガポール', patternOverride: ['money', 'coop', 'good'] });
    const jakarta = addSegment(singapore, 106.8, -6.2, 2, { area: 3, travel: 'sea', endType: 'treasure', endCity: 'ジャカルタ', patternOverride: ['treasure', 'bad'] });
    const manila = addSegment(jakarta, 121.0, 14.6, 2, { area: 3, travel: 'sea', endType: 'money', endCity: 'マニラ', patternOverride: ['money', 'ally'] });
    const taipei = addSegment(manila, 121.5, 25.0, 2, { area: 3, travel: 'sea', endType: 'skill', endCity: '台北', patternOverride: ['good', 'skill'] });
    connectToExisting(taipei, tokyo, 2, { area: 3, travel: 'sea', patternOverride: ['money', 'treasure'] });

    // MID-BOSS ④ right after Tokyo!
    const mid4 = addSegment(tokyo, 142.5, 27.0, 1, { area: 3, travel: 'sea', endType: 'midboss', midBossId: 'mid_4', endCity: '👹 中ボス④ スプートニク・コア' });

    // ==================== 4. OCEANIA & SOUTH AMERICA ====================
    const pacificSplit = addSegment(mid4, 145.0, 18.0, 2, {
      area: 4, travel: 'sea', endType: 'branch', endCity: '太平洋ゲート', endLabel: '大陸移動！\nオセアニア航路 or 南半球空路',
      branchLabels: ['🚢 オセアニア＆南米南部航路（豪州・ニュージーランド・チリ・アルゼンチン）', '✈️ 南半球＆アンデス空路（マレーシア・スリランカ・アンゴラ・ペルー）']
    });

    // Sea Route: Perth -> Sydney -> Auckland -> Santiago -> Buenos Aires -> Rio (~18 steps)
    const perth = addSegment(pacificSplit, 115.9, -31.9, 4, { area: 4, travel: 'sea', curve: -20, endType: 'money', endCity: 'パース', patternOverride: ['money', 'good', 'ally'] });
    const sydney = addSegment(perth, 151.2, -33.9, 3, { area: 4, endType: 'ally', endCity: 'シドニー', patternOverride: ['good', 'ally', 'coop'] });
    const auckland = addSegment(sydney, 174.8, -36.8, 2, { area: 4, travel: 'sea', endType: 'treasure', endCity: 'オークランド', patternOverride: ['treasure', 'good'] });
    const santiago = addSegment(auckland, -70.6, -33.4, 4, { area: 4, travel: 'sea', curve: 35, endType: 'skill', endCity: 'サンティアゴ', patternOverride: ['money', 'bad', 'skill'] });
    const buenos = addSegment(santiago, -58.4, -34.6, 2, { area: 4, endType: 'money', endCity: 'ブエノスアイレス', patternOverride: ['money', 'coop'] });
    const rio = addSegment(buenos, -43.2, -22.9, 3, { area: 4, endType: 'town', townTier: 3, endCity: 'リオデジャネイロ', endLabel: '🌴 リオデジャネイロ\nチェックポイント⑤' });
    checkpoints.push(rio);

    // Air Route: Kuala Lumpur -> Colombo -> Luanda -> Lima -> Rio (~18 steps — balanced!)
    const klAir = addSegment(pacificSplit, 101.7, 3.1, 4, { area: 4, travel: 'air', curve: -18, endType: 'skill', endCity: 'クアラルンプール', patternOverride: ['bad', 'skill', 'treasure'] });
    const colomboAir = addSegment(klAir, 79.9, 6.9, 3, { area: 4, travel: 'air', endType: 'money', endCity: 'コロンボ', patternOverride: ['money', 'good'] });
    const luandaAir = addSegment(colomboAir, 13.2, -8.8, 4, { area: 4, travel: 'air', curve: 25, endType: 'treasure', endCity: 'ルアンダ', patternOverride: ['treasure', 'bad', 'ally'] });
    const limaAir = addSegment(luandaAir, -77.0, -12.0, 4, { area: 4, travel: 'air', curve: 22, endType: 'ally', endCity: 'リマ', patternOverride: ['good', 'ally', 'skill'] });
    connectToExisting(limaAir, rio, 3, { area: 4, travel: 'air', patternOverride: ['money', 'treasure', 'good'] });

    // MID-BOSS ⑤ right after Rio!
    const mid5 = addSegment(rio, -53.0, -12.0, 1, { area: 4, endType: 'midboss', midBossId: 'mid_5', endCity: '👹 中ボス⑤ スパルタ大将軍' });

    // ==================== 5. LATIN AMERICA -> US -> CANADA -> NEW YORK ====================
    const bogota = addSegment(mid5, -74.1, 4.7, 3, { area: 4, endType: 'ally', endCity: 'ボゴタ' });
    const panama = addSegment(bogota, -79.5, 9.0, 2, { area: 4, endType: 'money', endCity: 'パナマシティ' });
    const mexico = addSegment(panama, -99.1, 19.4, 3, { area: 4, endType: 'treasure', endCity: 'メキシコシティ' });
    const la = addSegment(mexico, -118.2, 34.0, 3, { area: 4, endType: 'money', endCity: 'ロサンゼルス' });
    const vancouver = addSegment(la, -123.1, 49.3, 3, { area: 4, endType: 'skill', endCity: 'バンクーバー' });
    const chicago = addSegment(vancouver, -87.6, 41.9, 4, { area: 4, curve: -18, endType: 'coop', endCity: 'シカゴ' });
    const toronto = addSegment(chicago, -79.4, 43.7, 2, { area: 4, endType: 'ally', endCity: 'トロント' });
    const newYork = addSegment(toronto, -74.0, 40.7, 2, { area: 4, endType: 'town', townTier: 3, endCity: 'ニューヨーク', endLabel: '🗽 ニューヨーク国連本部\n最終準備拠点⑥' });
    checkpoints.push(newYork);

    // ==================== 6. FINAL ATLANTIC CROSSING -> FINAL BASE TOWN -> BOSS CASTLE ====================
    const atlanticSplit = addSegment(newYork, -58.0, 43.0, 3, {
      area: 4, travel: 'sea', endType: 'branch', endCity: '大西洋前線', endLabel: '最終進撃！\n欧州大西洋 or 北極圏空路',
      branchLabels: ['🚢 大西洋・リスボン＆アイルランド航路（全員強化＆宝箱）', '✈️ 北極圏・グリーンランド＆ノルウェー空路（スキル＆宝箱！）']
    });

    const [rx, ry] = proj(-24.5, 62.0);
    const reykjavik = addNode({
      x: rx, y: ry, type: 'town', townTier: 3, isFinalTown: true, area: 4,
      city: 'レイキャビク最終基地', label: '🏕️ レイキャビク最終基地\nラスボス直前ショップ⑦'
    });
    checkpoints.push(reykjavik);

    const [bx, by] = proj(-13.5, 66.2);
    const bossNode = addNode({ x: bx, y: by, type: 'boss', area: 4, city: 'ラスボス城', label: '💀 ラスボス城\n地球防衛最終決戦' });
    nodes[reykjavik].next.push(bossNode);

    // Both final routes merge at Reykjavik Final Base (~9 steps each!)
    const lisbon = addSegment(atlanticSplit, -9.1, 38.7, 4, { area: 4, travel: 'sea', endType: 'coop', endCity: 'リスボン', patternOverride: ['coop', 'treasure', 'ally'] });
    const dublin = addSegment(lisbon, -6.3, 53.3, 2, { area: 4, travel: 'sea', endType: 'treasure', endCity: 'ダブリン', patternOverride: ['treasure', 'good'] });
    connectToExisting(dublin, reykjavik, 3, { area: 4, travel: 'sea', patternOverride: ['coop', 'ally'] });

    const greenland = addSegment(atlanticSplit, -51.7, 64.2, 4, { area: 4, travel: 'air', curve: -20, endType: 'skill', endCity: 'ヌーク', patternOverride: ['bad', 'skill', 'treasure'] });
    const tromso = addSegment(greenland, 18.9, 69.6, 3, { area: 4, travel: 'air', curve: -15, endType: 'treasure', endCity: 'トロムソ', patternOverride: ['treasure', 'coop'] });
    connectToExisting(tromso, reykjavik, 2, { area: 4, travel: 'air', patternOverride: ['good', 'treasure'] });

    return { nodes, checkpoints, bossNode };
  })();

  const BOARD = WORLD_BOARD_BUILD.nodes;
  const CHECKPOINT_TOWNS = WORLD_BOARD_BUILD.checkpoints;
  const BOSS_NODE_ID = WORLD_BOARD_BUILD.bossNode;

  const NODE_META = {
    start:    { icon: '🚩', color: '#22c55e', name: 'スタート' },
    money:    { icon: '💰', color: '#2563eb', name: '世界経済マス' },
    good:     { icon: '✨', color: '#0ea5e9', name: '良いイベント' },
    bad:      { icon: '⚡', color: '#ef4444', name: '悪いイベント' },
    ally:     { icon: '🤝', color: '#ec4899', name: '仲間加入' },
    treasure: { icon: '🎁', color: '#a855f7', name: '宝箱マス' },
    skill:    { icon: '📘', color: '#6366f1', name: 'スキル習得' },
    branch:   { icon: '🔀', color: '#14b8a6', name: 'ルート分岐' },
    coop:     { icon: '🌐', color: '#10b981', name: '協力イベント' },
    town:     { icon: '🏘️', color: '#f97316', name: 'チェックポイント都市' },
    midboss:  { icon: '👹', color: '#dc2626', name: '中ボス戦' },
    boss:     { icon: '💀', color: '#991b1b', name: 'ラスボス城' }
  };

  function getCountry(id) { return COUNTRIES.find(c => c.id === id) || COUNTRIES[0]; }
  function getCompanion(id) { return COMPANIONS.find(c => c.id === id); }
  function getEquip(id) { return EQUIPMENT.find(e => e.id === id); }
  function getSkill(id) { return SKILLS.find(s => s.id === id); }
  function getBoss(id) { return BOSSES.find(b => b.id === id) || BOSSES[0]; }
  function getMidBoss(id) { return MID_BOSSES.find(b => b.id === id) || MID_BOSSES[0]; }
  function getNode(id) { return BOARD[id] || BOARD[0]; }

  return {
    COUNTRIES,
    COMPANIONS,
    SYNERGIES,
    EQUIP_SLOTS,
    EQUIPMENT,
    SKILLS,
    MONEY_EVENTS,
    GOOD_EVENTS,
    BAD_EVENTS,
    COOP_EVENTS,
    BOSSES,
    MID_BOSSES,
    BOARD,
    CHECKPOINT_TOWNS,
    BOSS_NODE_ID,
    NODE_META,
    getCountry,
    getCompanion,
    getEquip,
    getSkill,
    getBoss,
    getMidBoss,
    getNode
  };
})();
