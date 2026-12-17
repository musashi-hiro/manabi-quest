/* =========================================================
   まなびクエスト - 特性診断・学習方針・10パターンの教え方定義
   ========================================================= */

window.MANABI_PEDAGOGY = (() => {
  // 子どもの特性・学びのタイプ（複数選択可）
  const TRAITS = [
    {
      id: "adhd",
      icon: "⚡",
      name: "ADHDけいこう（集中がきれやすい・アイデア豊か）",
      shortName: "ADHDけいこう",
      desc: "短いステップ・テンポよく・ゲーム感覚だと力を発揮しやすい",
      patternBoost: ["game", "story", "blocks", "rhythm", "numberline"],
      sessionLength: 3,
      uiPrefs: { shortSteps: true, hideTimer: true }
    },
    {
      id: "asd",
      icon: "🧩",
      name: "ASDけいこう（ルールや仕組み・見通しを大切にしたい）",
      shortName: "ASDけいこう",
      desc: "「なぜそうなるか」の明確なルール・表・図解・予測できる進行が安心",
      patternBoost: ["pattern_table", "steps", "why_proof", "blocks", "numberline"],
      sessionLength: 5,
      uiPrefs: { clearStructure: true, hideTimer: true }
    },
    {
      id: "visual",
      icon: "👀",
      name: "目で見るのが得意（視覚優位）",
      shortName: "視覚優位",
      desc: "ブロック・数直線・図や色分けがあるとスッと理解できる",
      patternBoost: ["blocks", "numberline", "cherry", "pattern_table", "steps"],
      sessionLength: 4,
      uiPrefs: {}
    },
    {
      id: "auditory",
      icon: "🎵",
      name: "ことば・リズムが得意（聴覚優位）",
      shortName: "ことば・リズム優位",
      desc: "声に出す・リズムやストーリーで覚えると定着しやすい",
      patternBoost: ["rhythm", "story", "everyday", "steps", "why_proof"],
      sessionLength: 4,
      uiPrefs: {}
    },
    {
      id: "sensory",
      icon: "🌿",
      name: "音や光の刺激がつかれやすい（感覚過敏）",
      shortName: "感覚過敏配慮",
      desc: "おちついた色・アニメなし・効果音オフで安心して学べる",
      patternBoost: ["steps", "blocks", "pattern_table", "everyday", "cherry"],
      sessionLength: 3,
      uiPrefs: { calmMode: true, muteSound: true }
    },
    {
      id: "working_memory",
      icon: "🧠",
      name: "いっぺんに覚えるのが苦手（ワーキングメモリ配慮）",
      shortName: "少ステップ配慮",
      desc: "1つずつ分解して画面にメモを残しながら進めると安心",
      patternBoost: ["cherry", "steps", "blocks", "numberline", "everyday"],
      sessionLength: 3,
      uiPrefs: { shortSteps: true, largeText: true }
    },
    {
      id: "perfectionist",
      icon: "🛡️",
      name: "まちがえるのがこわい・不安になりやすい",
      shortName: "安心サポート重視",
      desc: "減点なし・やり直し歓迎・「別の教え方」で何度でも挑戦できる",
      patternBoost: ["everyday", "story", "steps", "blocks", "why_proof"],
      sessionLength: 3,
      uiPrefs: { hideTimer: true }
    },
    {
      id: "dyscalculia",
      icon: "🔢",
      name: "数の大きさや記号がピンときにくい",
      shortName: "数のイメージ重視",
      desc: "数字だけでなく具体物・ブロック・ものさしで量を感じながら学ぶ",
      patternBoost: ["blocks", "numberline", "everyday", "cherry", "story"],
      sessionLength: 3,
      uiPrefs: { largeText: true }
    }
  ];

  // 好きなこと・興味テーマ（例題や文章題をこのテーマに自動変換！）
  const INTERESTS = [
    {
      id: "dino",
      icon: "🦕",
      name: "恐竜（きょうりゅう）",
      item: "恐竜カード",
      unit: "まい",
      character: "ティラノくん",
      friend: "トリケラちゃん",
      place: "恐竜パーク",
      vehicle: "探検ジープ",
      snack: "恐竜グミ"
    },
    {
      id: "train",
      icon: "🚄",
      name: "電車・しんかんせん",
      item: "電車の車両",
      unit: "りょう",
      character: "はやぶさくん",
      friend: "こまちちゃん",
      place: "中央えき",
      vehicle: "しんかんせん",
      snack: "えきべん"
    },
    {
      id: "animal",
      icon: "🐶",
      name: "どうぶつ・ペット",
      item: "子犬のおやつ",
      unit: "こ",
      character: "しば犬のモモ",
      friend: "ねこのミケ",
      place: "どうぶつ広場",
      vehicle: "アニマルバス",
      snack: "ほねビスケット"
    },
    {
      id: "sweets",
      icon: "🍰",
      name: "おかし・りょうり",
      item: "いちごクッキー",
      unit: "まい",
      character: "パティシエのミル",
      friend: "くまシェフ",
      place: "スイーツ工房",
      vehicle: "キッチンカー",
      snack: "マカロン"
    },
    {
      id: "game",
      icon: "🎮",
      name: "ゲーム・RPGぼうけん",
      item: "パワーストーン",
      unit: "こ",
      character: "ゆうしゃレオ",
      friend: "まほうつかいルナ",
      place: "はじまりの村",
      vehicle: "ひこうせん",
      snack: "かいふくポーション"
    },
    {
      id: "space",
      icon: "🚀",
      name: "うちゅう・ロボット",
      item: "スター電池",
      unit: "こ",
      character: "ロボくん",
      friend: "アストロちゃん",
      place: "月面ベース",
      vehicle: "スペースロケット",
      snack: "宇宙ゼリー"
    },
    {
      id: "sports",
      icon: "⚽",
      name: "スポーツ・からだを動かす",
      item: "サッカーボール",
      unit: "こ",
      character: "キャプテン翼くん",
      friend: "ランナーのハル",
      place: "スタジアム",
      vehicle: "チームバス",
      snack: "スポーツドリンク"
    }
  ];

  // 得意なこと・苦手なこと選択肢
  const STRENGTHS = [
    { id: "memorize", icon: "💡", name: "おぼえるのが得意" },
    { id: "imagine", icon: "🎨", name: "絵やイメージをうかべるのが得意" },
    { id: "curious", icon: "🔍", name: "「なんで？」を調べるのが好き" },
    { id: "fast", icon: "🏃", name: "テンポよく進めるのが好き" },
    { id: "careful", icon: "📐", name: "じっくりていねいに考えるのが得意" },
    { id: "story_love", icon: "📖", name: "お話やキャラクターが好き" }
  ];

  const WEAKNESSES = [
    { id: "long_text", icon: "📝", name: "長い文章題を読むのがたいへん" },
    { id: "carry_borrow", icon: "🔄", name: "くり上がり・くり下がりがこんがらがる" },
    { id: "units", icon: "📏", name: "cm・m・分・時間などの単位が苦手" },
    { id: "speed_ratio", icon: "⏱️", name: "速さ・割合・分数がピンとこない" },
    { id: "focus", icon: "🦋", name: "とちゅうで集中がきれやすい" },
    { id: "kuku", icon: "✖️", name: "九九やわり算でつまずきやすい" }
  ];

  // 10パターンの教え方カタログ
  const PATTERNS = [
    {
      id: "blocks",
      num: 1,
      icon: "🧱",
      name: "ブロック図解",
      desc: "数のまとまりをブロックや図で見てイメージする"
    },
    {
      id: "story",
      num: 2,
      icon: "📖",
      name: "好きなものストーリー",
      desc: "じぶんの好きなテーマのお話にして理解する"
    },
    {
      id: "steps",
      num: 3,
      icon: "🪜",
      name: "1・2・3ステップ分解",
      desc: "手順をちいさく分けて、1つずつ順番にすすめる"
    },
    {
      id: "numberline",
      num: 4,
      icon: "📏",
      name: "数直線ジャンプ",
      desc: "ものさしの上をジャンプする動きでつかむ"
    },
    {
      id: "everyday",
      num: 5,
      icon: "🍎",
      name: "身近なたとえ",
      desc: "お金・おやつ・時計など毎日の生活で考える"
    },
    {
      id: "rhythm",
      num: 6,
      icon: "🎵",
      name: "リズム・ことば唱え",
      desc: "声に出しやすい合言葉やリズムで覚える"
    },
    {
      id: "why_proof",
      num: 7,
      icon: "🔬",
      name: "なんで？しくみ解明",
      desc: "公式やルールが「なぜそうなるか」の理由から知る"
    },
    {
      id: "cherry",
      num: 8,
      icon: "🍒",
      name: "わけて合体（さくらんぼ）",
      desc: "キリのいい数（10や100）にわけてラクに計算する"
    },
    {
      id: "pattern_table",
      num: 9,
      icon: "📊",
      name: "表・きまり発見",
      desc: "数字を表にならべて規則性（パターン）を見つける"
    },
    {
      id: "game",
      num: 10,
      icon: "🎮",
      name: "ゲーム・クエスト風",
      desc: "HP・ダメージ・スピードなどゲームのルールでとらえる"
    }
  ];

  const PATTERN_MAP = Object.fromEntries(PATTERNS.map(p => [p.id, p]));

  function getInterest(id) {
    return INTERESTS.find(i => i.id === id) || INTERESTS[0];
  }

  // プロフィールから子ども専用の学習方針を生成する
  function generateStudyPolicy(profile) {
    const selectedTraits = (profile.traits || [])
      .map(id => TRAITS.find(t => t.id === id))
      .filter(Boolean);

    // 10パターンの優先スコアを計算
    const scores = {};
    PATTERNS.forEach(p => { scores[p.id] = 1; });

    selectedTraits.forEach(trait => {
      trait.patternBoost.forEach((pid, idx) => {
        scores[pid] = (scores[pid] || 0) + (5 - idx);
      });
    });

    // 得意・苦手による微調整
    if ((profile.strengths || []).includes("imagine")) scores.blocks += 3;
    if ((profile.strengths || []).includes("curious")) scores.why_proof += 3;
    if ((profile.strengths || []).includes("story_love")) scores.story += 3;
    if ((profile.strengths || []).includes("careful")) scores.pattern_table += 2;
    if ((profile.weaknesses || []).includes("long_text")) {
      scores.blocks += 2;
      scores.steps += 2;
    }
    if ((profile.weaknesses || []).includes("carry_borrow")) scores.cherry += 3;
    if ((profile.weaknesses || []).includes("units")) scores.numberline += 3;

    const orderedPatternIds = [...PATTERNS]
      .sort((a, b) => scores[b.id] - scores[a.id])
      .map(p => p.id);

    // セッション問題数（特性に合わせて無理のない量に）
    let sessionLength = 4;
    if (selectedTraits.length > 0) {
      sessionLength = Math.min(...selectedTraits.map(t => t.sessionLength));
    }
    if ((profile.weaknesses || []).includes("focus")) {
      sessionLength = Math.min(sessionLength, 3);
    }

    // 推奨UI設定
    const recommendedUI = {
      calmMode: selectedTraits.some(t => t.uiPrefs.calmMode),
      muteSound: selectedTraits.some(t => t.uiPrefs.muteSound),
      largeText: selectedTraits.some(t => t.uiPrefs.largeText) || (profile.grade <= 2),
      shortSteps: selectedTraits.some(t => t.uiPrefs.shortSteps)
    };

    // パーソナライズされた方針メッセージを作成
    const interest = getInterest(profile.interest);
    const top3 = orderedPatternIds.slice(0, 3).map(id => PATTERN_MAP[id]);

    const rules = [];
    if (selectedTraits.some(t => t.id === "adhd")) {
      rules.push(`1セット「${sessionLength}問」の短距離クエストにして、達成感をテンポよく味わいます。`);
    }
    if (selectedTraits.some(t => t.id === "asd")) {
      rules.push("最初に「ゴール・あと何問か・しくみのルール」をハッキリ示して見通しを作ります。");
    }
    if (selectedTraits.some(t => t.id === "sensory")) {
      rules.push("視覚・音の刺激をおさえた「おちつきモード」を標準にして安心感を守ります。");
    }
    if (selectedTraits.some(t => t.id === "working_memory")) {
      rules.push("式や手順を1ステップずつ分解し、頭の中だけで覚えなくていい表示にします。");
    }
    if (selectedTraits.some(t => t.id === "perfectionist")) {
      rules.push("まちがえても減点なし！「別の教え方」をためすほどひらめき力がアップします。");
    }
    if (rules.length === 0) {
      rules.push(`1セット「${sessionLength}問」からスタートし、わかったら次へ、迷ったら別の教え方にすぐ切り替えられます。`);
    }
    rules.push(`好きな「${interest.name}」を例題やストーリーに取り入れて、楽しくイメージできるようにします。`);

    const headline = `${profile.name}さん専用の「${top3[0].name} × ${interest.name}」作戦！`;

    return {
      headline,
      orderedPatternIds,
      topPatterns: top3,
      sessionLength,
      recommendedUI,
      rules,
      interest,
      encouragement:
        selectedTraits.some(t => t.id === "perfectionist")
          ? "まちがいは「べつのやり方を見つけるヒント」だよ。ゆっくりいこう！"
          : "じぶんに合うやり方を見つけたら、どんどんレベルアップできるよ！"
    };
  }

  return {
    TRAITS,
    INTERESTS,
    STRENGTHS,
    WEAKNESSES,
    PATTERNS,
    PATTERN_MAP,
    getInterest,
    generateStudyPolicy
  };
})();
