/* =========================================================
   まなびクエスト - 教科書準拠（小1〜小6）5教科カリキュラム
   算数・国語・理科・社会・英語 + 10パターン教え方エンジン
   ========================================================= */

window.MANABI_CURRICULUM = (() => {
  // 5教科マスタ（それぞれの土地・島）
  const SUBJECTS = [
    {
      id: "math",
      icon: "📐",
      name: "算数",
      landName: "かずのピラミッド大陸",
      desc: "たし算・ひき算・かけ算・わり算・長さ・時間・面積・分数・速さ",
      color: "#ff8c24"
    },
    {
      id: "japanese",
      icon: "📖",
      name: "国語",
      landName: "コトバの森",
      desc: "主語と述語・漢字のなりたち・接続語・ことわざ・敬語・熟語",
      color: "#ff5c8a"
    },
    {
      id: "science",
      icon: "🔬",
      name: "理科",
      landName: "サイエンス実験島",
      desc: "植物と昆虫・電気回路とじしゃく・空気と熱・ふりこ・てこ・燃え方",
      color: "#16b889"
    },
    {
      id: "social",
      icon: "🗾",
      name: "社会",
      landName: "ニッポン歴史大陸",
      desc: "地図記号・47都道府県・日本の農業工業・日本の歴史・憲法と政治",
      color: "#3a86ff"
    },
    {
      id: "english",
      icon: "🔤",
      name: "英語",
      landName: "ハロー英語諸島",
      desc: "あいさつ・色と数・好きなこと(I like)・できること(I can)・将来の夢",
      color: "#8b5cf6"
    }
  ];

  const DOMAINS_BY_SUBJECT = {
    math: [
      { id: "all", icon: "📚", name: "すべて" },
      { id: "addition", icon: "➕", name: "足し算" },
      { id: "subtraction", icon: "➖", name: "引き算" },
      { id: "multiplication", icon: "✖️", name: "掛け算" },
      { id: "division", icon: "➗", name: "割り算" },
      { id: "length", icon: "📏", name: "長さ・かさ" },
      { id: "time", icon: "⏰", name: "時間・時刻" },
      { id: "speed", icon: "🚄", name: "速さ" },
      { id: "geometry", icon: "📐", name: "図形・面積" },
      { id: "fraction", icon: "🍕", name: "分数・割合" }
    ],
    japanese: [
      { id: "all", icon: "📚", name: "すべて" },
      { id: "kanji", icon: "✍️", name: "学年別 漢字" },
      { id: "grammar", icon: "📝", name: "文のしくみ・接続語" },
      { id: "vocab", icon: "🗣️", name: "ことわざ・敬語" }
    ],
    science: [
      { id: "all", icon: "📚", name: "すべて" },
      { id: "life", icon: "🌱", name: "植物・昆虫" },
      { id: "energy", icon: "⚡", name: "電気・てこ" },
      { id: "matter", icon: "🧪", name: "空気・水・とけ方" }
    ],
    social: [
      { id: "all", icon: "📚", name: "すべて" },
      { id: "community", icon: "🏘️", name: "地図・くらし" },
      { id: "geography", icon: "🗾", name: "都道府県・産業" },
      { id: "history", icon: "🏯", name: "日本の歴史" },
      { id: "civics", icon: "⚖️", name: "憲法・政治" }
    ],
    english: [
      { id: "all", icon: "📚", name: "すべて" },
      { id: "words", icon: "🔤", name: "学年別 英単語" },
      { id: "greet", icon: "👋", name: "あいさつ・きもち" },
      { id: "like", icon: "❤️", name: "すきなもの・曜日" },
      { id: "can", icon: "💪", name: "できること・生活" },
      { id: "dream", icon: "🌟", name: "思い出・将来の夢" }
    ]
  };

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function pickOne(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function makeNumChoices(correctNum, unit = "", deltas = [-2, -1, 1, 2, 3, -3, 10, -10]) {
    const set = new Set([correctNum]);
    for (const d of shuffle(deltas)) {
      if (set.size >= 4) break;
      const c = correctNum + d;
      if (c > 0 && c !== correctNum) set.add(c);
    }
    while (set.size < 4) set.add(correctNum + set.size + 1);
    return shuffle([...set]).map(n => `${n}${unit}`);
  }

  // =========================================================
  // 共通SVG図解ビルダー（動きのある原理原則アニメーション！）
  // =========================================================
  function svgConceptDiagram(title, leftLabel, centerSymbol, rightLabel, resultLabel, accent = "#ff8c24") {
    return `
      <svg viewBox="0 0 380 124" width="380" height="124" aria-label="${title}">
        <rect x="8" y="8" width="364" height="108" rx="16" fill="#fffdf7" stroke="#272343" stroke-width="2.5"/>
        <text x="190" y="29" text-anchor="middle" font-size="13" font-weight="bold" fill="#5f5b78">🎬 ${title}</text>
        <g class="anim-step-1">
          <rect x="20" y="42" width="104" height="54" rx="12" fill="#fff0dc" stroke="${accent}" stroke-width="2.5"/>
          <text x="72" y="74" text-anchor="middle" font-size="12.5" font-weight="bold" fill="#272343">${leftLabel}</text>
        </g>
        <g class="anim-step-2">
          <text x="142" y="76" text-anchor="middle" font-size="22" font-weight="bold" fill="${accent}">${centerSymbol}</text>
        </g>
        <g class="anim-step-3">
          <rect x="160" y="42" width="96" height="54" rx="12" fill="#e6f0ff" stroke="#3a86ff" stroke-width="2.5"/>
          <text x="208" y="74" text-anchor="middle" font-size="12.5" font-weight="bold" fill="#272343">${rightLabel}</text>
        </g>
        <g class="anim-step-4">
          <text x="272" y="76" text-anchor="middle" font-size="20" font-weight="bold" fill="#272343">⇒</text>
        </g>
        <g class="anim-step-5">
          <rect x="286" y="42" width="76" height="54" rx="12" fill="#e2fbf3" stroke="#16b889" stroke-width="2.5"/>
          <text x="324" y="74" text-anchor="middle" font-size="12.5" font-weight="bold" fill="#0b805e">${resultLabel}</text>
        </g>
      </svg>`;
  }

  function svgBlocksAddition(a, b) {
    const need = Math.max(0, 10 - a);
    let leftDots = "";
    for (let i = 0; i < a; i++) {
      leftDots += `<rect class="anim-block-in" style="animation-delay:${(i * 0.06).toFixed(2)}s" x="${18 + (i % 5) * 23}" y="${20 + Math.floor(i / 5) * 23}" width="17" height="17" rx="4" fill="#ff8c24" stroke="#272343" stroke-width="1.2"/>`;
    }
    let rightDots = "";
    for (let i = 0; i < b; i++) {
      const isCarry = i < need;
      rightDots += `<rect class="${isCarry ? "anim-block-carry" : "anim-block-in"}" style="animation-delay:${(0.35 + i * 0.07).toFixed(2)}s" x="${202 + (i % 5) * 23}" y="${20 + Math.floor(i / 5) * 23}" width="17" height="17" rx="4" fill="${isCarry ? "#ffe066" : "#3a86ff"}" stroke="#272343" stroke-width="1.3"/>`;
    }
    return `
      <svg viewBox="0 0 360 122" width="360" height="122" aria-label="10のかたまりをつくるブロックアニメ">
        <rect x="8" y="8" width="132" height="82" rx="14" fill="#fff0dc" stroke="#ff8c24" stroke-width="2.5"/>
        ${leftDots}
        <text x="74" y="108" text-anchor="middle" font-size="13" font-weight="bold" fill="#272343">${a}（あと${need}で10!）</text>
        <text x="168" y="56" text-anchor="middle" font-size="24" font-weight="bold" fill="#272343">＋</text>
        <rect x="192" y="8" width="132" height="82" rx="14" fill="#e6f0ff" stroke="#3a86ff" stroke-width="2.5"/>
        ${rightDots}
        <text x="258" y="108" text-anchor="middle" font-size="13" font-weight="bold" fill="#272343">${b}（黄色が移動!）</text>
      </svg>`;
  }

  function svgNumberLine(start, end, label) {
    return `
      <svg viewBox="0 0 380 114" width="380" height="114" aria-label="数直線ジャンプアニメ">
        <line x1="26" y1="78" x2="352" y2="78" stroke="#272343" stroke-width="3"/>
        <polygon points="352,71 366,78 352,85" fill="#272343"/>
        <circle class="anim-step-1" cx="66" cy="78" r="8" fill="#3a86ff" stroke="#272343" stroke-width="2"/>
        <text x="66" y="102" text-anchor="middle" font-size="13" font-weight="bold" fill="#272343">${start}</text>
        <path id="jumpArcPath" class="anim-arc-draw" d="M66,70 Q186,6 306,70" fill="none" stroke="#ff8c24" stroke-width="4" stroke-linecap="round"/>
        <circle r="7.5" fill="#ff595e" stroke="#272343" stroke-width="2">
          <animateMotion dur="2.1s" repeatCount="indefinite" path="M66,70 Q186,6 306,70" />
        </circle>
        <g class="anim-step-2">
          <rect x="102" y="10" width="174" height="28" rx="12" fill="#ffe066" stroke="#272343" stroke-width="2"/>
          <text x="189" y="29" text-anchor="middle" font-size="12" font-weight="bold" fill="#272343">${label}</text>
        </g>
        <circle class="anim-pulse-node" cx="306" cy="78" r="9.5" fill="#16b889" stroke="#272343" stroke-width="2"/>
        <text x="306" y="102" text-anchor="middle" font-size="13.5" font-weight="bold" fill="#0b805e">${end}</text>
      </svg>`;
  }

  function svgLever() {
    return `
      <svg viewBox="0 0 360 130" width="360" height="130" aria-label="てこのはたらきアニメ">
        <g class="anim-lever-beam">
          <line x1="36" y1="62" x2="324" y2="62" stroke="#272343" stroke-width="6" stroke-linecap="round"/>
          <rect x="44" y="24" width="46" height="34" rx="8" fill="#ff595e" stroke="#272343" stroke-width="2"/>
          <text x="67" y="46" text-anchor="middle" font-size="12" font-weight="bold" fill="#fff">おもり</text>
          <text x="67" y="84" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#ff595e">作用点</text>
          <g class="anim-force-arrow">
            <path d="M300,20 L300,48" stroke="#16b889" stroke-width="4.5" stroke-linecap="round"/>
            <polygon points="292,45 308,45 300,56" fill="#16b889"/>
            <text x="300" y="14" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#0b805e">力点(おす!)</text>
          </g>
        </g>
        <polygon points="150,65 132,104 168,104" fill="#ffca3a" stroke="#272343" stroke-width="2.5"/>
        <text x="150" y="120" text-anchor="middle" font-size="12" font-weight="bold" fill="#272343">支点（してん）</text>
        <text x="252" y="114" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#3a86ff">支点から遠いほどラクに持ち上がる!</text>
      </svg>`;
  }

  function svgCircuit() {
    return `
      <svg viewBox="0 0 360 122" width="360" height="122" aria-label="電気回路の電流アニメ">
        <rect x="52" y="28" width="256" height="68" rx="14" fill="none" stroke="#ffd8a8" stroke-width="6"/>
        <rect class="anim-current-flow" x="52" y="28" width="256" height="68" rx="14" fill="none" stroke="#ff8c24" stroke-width="4"/>
        <rect x="24" y="46" width="54" height="32" rx="8" fill="#3a86ff" stroke="#272343" stroke-width="2.5"/>
        <text x="51" y="67" text-anchor="middle" font-size="12" font-weight="bold" fill="#fff">電池</text>
        <circle class="anim-bulb-glow" cx="308" cy="62" r="32" fill="#ffe066"/>
        <circle cx="308" cy="62" r="22" fill="#ffd166" stroke="#272343" stroke-width="2.5"/>
        <text x="308" y="67" text-anchor="middle" font-size="12" font-weight="bold" fill="#272343">豆電球</text>
        <text x="180" y="18" text-anchor="middle" font-size="12.5" font-weight="bold" fill="#272343">⚡ ＋極から−極へ電気がグルグル流れて光る！</text>
      </svg>`;
  }

  function svgTimeline(eras) {
    let nodes = "";
    const step = 300 / Math.max(1, eras.length - 1);
    eras.forEach((e, i) => {
      const x = 35 + i * step;
      nodes += `
        <g class="anim-block-in" style="animation-delay:${(0.25 + i * 0.35).toFixed(2)}s">
          <circle cx="${x}" cy="58" r="10.5" fill="${i % 2 === 0 ? "#3a86ff" : "#ff8c24"}" stroke="#272343" stroke-width="2.5"/>
          <text x="${x}" y="36" text-anchor="middle" font-size="12" font-weight="bold" fill="#272343">${e}</text>
        </g>`;
    });
    return `
      <svg viewBox="0 0 370 100" width="370" height="100" aria-label="歴史の年表アニメ">
        <line class="anim-arc-draw" x1="25" y1="58" x2="345" y2="58" stroke="#272343" stroke-width="4"/>
        ${nodes}
        <text x="185" y="90" text-anchor="middle" font-size="12" font-weight="bold" fill="#5f5b78">🎬 時代の流れ（古い ━━▶ 新しい）</text>
      </svg>`;
  }

  // --- 追加の多彩な原理原則アニメーション群 ---
  function svgSubtractionAnim(a, b) {
    let tenDots = "";
    for (let i = 0; i < 10; i++) {
      const taken = i >= 10 - b;
      tenDots += `<rect class="${taken ? "anim-sub-take" : ""}" x="${18 + (i % 5) * 23}" y="${22 + Math.floor(i / 5) * 23}" width="17" height="17" rx="4" fill="${taken ? "#ff595e" : "#16b889"}" stroke="#272343" stroke-width="1.2"/>`;
    }
    const ones = a - 10;
    let oneDots = "";
    for (let i = 0; i < ones; i++) {
      oneDots += `<rect x="${208 + (i % 5) * 23}" y="34" width="17" height="17" rx="4" fill="#3a86ff" stroke="#272343" stroke-width="1.2"/>`;
    }
    return `
      <svg viewBox="0 0 360 120" width="360" height="120" aria-label="くり下がり引き算アニメ">
        <rect x="8" y="10" width="132" height="78" rx="14" fill="#e2fbf3" stroke="#16b889" stroke-width="2.5"/>
        ${tenDots}
        <text x="74" y="108" text-anchor="middle" font-size="12.5" font-weight="bold" fill="#0b805e">10から${b}とる→のこり${10 - b}</text>
        <text x="168" y="56" text-anchor="middle" font-size="22" font-weight="bold" fill="#272343">＋</text>
        <rect x="196" y="10" width="132" height="78" rx="14" fill="#e6f0ff" stroke="#3a86ff" stroke-width="2.5"/>
        ${oneDots}
        <text x="262" y="108" text-anchor="middle" font-size="12.5" font-weight="bold" fill="#1d5bc2">もとの${ones}と合体＝${a - b}!</text>
      </svg>`;
  }

  function svgMultArrayAnim(cols, rows) {
    let groups = "";
    for (let r = 0; r < rows; r++) {
      let rowDots = "";
      for (let c = 0; c < cols; c++) {
        rowDots += `<circle cx="${66 + c * 25}" cy="${24 + r * 26}" r="8.5" fill="${r % 2 === 0 ? "#ff8c24" : "#7c3aed"}" stroke="#272343" stroke-width="1.5"/>`;
      }
      groups += `
        <g class="anim-block-in" style="animation-delay:${(0.15 + r * 0.55).toFixed(2)}s">
          <text x="30" y="${29 + r * 26}" text-anchor="middle" font-size="12" font-weight="bold" fill="#5f5b78">${r + 1}だん</text>
          ${rowDots}
          <text x="200" y="${29 + r * 26}" font-size="13" font-weight="bold" fill="#0b805e">⇒ ${(r + 1) * cols}こ</text>
        </g>`;
    }
    return `
      <svg viewBox="0 0 360 112" width="360" height="112" aria-label="かけ算アレイ順番登場アニメ">
        <rect x="6" y="6" width="348" height="100" rx="14" fill="#fffdf7" stroke="#272343" stroke-width="2.2"/>
        ${groups}
        <g class="anim-step-4">
          <rect x="268" y="26" width="76" height="58" rx="12" fill="#ffe066" stroke="#272343" stroke-width="2"/>
          <text x="306" y="50" text-anchor="middle" font-size="12" font-weight="bold" fill="#272343">${cols}×${rows}</text>
          <text x="306" y="72" text-anchor="middle" font-size="16" font-weight="bold" fill="#c95f00">＝${cols * rows}</text>
        </g>
      </svg>`;
  }

  function svgDivDistributeAnim(total, groups) {
    const per = Math.floor(total / groups);
    let bags = "";
    for (let g = 0; g < groups; g++) {
      const bx = 18 + g * 114;
      bags += `<rect x="${bx}" y="22" width="96" height="70" rx="14" fill="#e2fbf3" stroke="#16b889" stroke-width="2.5"/>`;
      bags += `<text x="${bx + 48}" y="110" text-anchor="middle" font-size="12.5" font-weight="bold" fill="#0b805e">ふくろ${g + 1}（${per}こ）</text>`;
      for (let i = 0; i < per; i++) {
        const delay = (0.15 + (i * groups + g) * 0.14).toFixed(2);
        bags += `<circle class="anim-block-in" style="animation-delay:${delay}s" cx="${bx + 24 + (i % 2) * 46}" cy="${42 + Math.floor(i / 2) * 28}" r="9" fill="#ff8c24" stroke="#272343" stroke-width="1.6"/>`;
      }
    }
    return `
      <svg viewBox="0 0 360 122" width="360" height="122" aria-label="わり算1こずつ配るアニメ">
        <text x="180" y="15" text-anchor="middle" font-size="12.5" font-weight="bold" fill="#272343">🎬 ${total}こを${groups}ふくろに1こずつ公平にくばるよ！</text>
        ${bags}
      </svg>`;
  }

  function svgRulerAnim(cmVal, mmVal) {
    let ticks = "";
    for (let i = 0; i <= 40; i++) {
      const x = 24 + i * 8;
      const h = i % 10 === 0 ? 28 : (i % 5 === 0 ? 19 : 11);
      ticks += `<line x1="${x}" y1="42" x2="${x}" y2="${42 + h}" stroke="#272343" stroke-width="${i % 10 === 0 ? 2.4 : 1.2}"/>`;
      if (i % 10 === 0) {
        ticks += `<text x="${x}" y="86" text-anchor="middle" font-size="12.5" font-weight="bold" fill="#272343">${i / 10}cm</text>`;
      }
    }
    const barW = (cmVal * 10 + mmVal) * 8;
    return `
      <svg viewBox="0 0 368 104" width="368" height="104" aria-label="ものさし伸びるアニメ">
        <rect class="anim-bar-grow" x="24" y="12" width="${Math.min(barW, 320)}" height="22" rx="7" fill="#ff8c24" stroke="#272343" stroke-width="2"/>
        <text class="anim-step-3" x="${24 + Math.min(barW, 320) / 2}" y="27" text-anchor="middle" font-size="12" font-weight="bold" fill="#fff">${cmVal}cm ${mmVal}mm ＝ ${cmVal * 10 + mmVal}mm</text>
        <rect x="14" y="42" width="340" height="54" rx="8" fill="#fffdf5" stroke="#272343" stroke-width="2.2"/>
        ${ticks}
      </svg>`;
  }

  function svgClockAnim() {
    return `
      <svg viewBox="0 0 360 128" width="360" height="128" aria-label="時計の60分くり上がりアニメ">
        <circle cx="76" cy="64" r="50" fill="#ffffff" stroke="#3a86ff" stroke-width="4"/>
        <text x="76" y="28" text-anchor="middle" font-size="12" font-weight="bold">12</text>
        <text x="114" y="68" text-anchor="middle" font-size="12" font-weight="bold">3</text>
        <text x="76" y="108" text-anchor="middle" font-size="12" font-weight="bold">6</text>
        <text x="38" y="68" text-anchor="middle" font-size="12" font-weight="bold">9</text>
        <line class="anim-clock-hour" x1="76" y1="64" x2="76" y2="38" stroke="#272343" stroke-width="5" stroke-linecap="round"/>
        <line class="anim-clock-min" x1="76" y1="64" x2="76" y2="24" stroke="#ff595e" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="76" cy="64" r="4.5" fill="#272343"/>
        <rect x="146" y="20" width="200" height="88" rx="16" fill="#e6f0ff" stroke="#3a86ff" stroke-width="2.5"/>
        <text x="246" y="46" text-anchor="middle" font-size="14" font-weight="bold" fill="#1d5bc2">🎬 1時間 ＝ 60分</text>
        <text x="246" y="70" text-anchor="middle" font-size="12.5" font-weight="bold" fill="#272343">赤い長い針が1周（60分）すると</text>
        <text x="246" y="92" text-anchor="middle" font-size="13" font-weight="bold" fill="#c95f00">短い針がちょうど1つ進むよ！</text>
      </svg>`;
  }

  function svgSpeedTrainAnim(speed, hours) {
    let segs = "";
    const segW = 280 / hours;
    for (let i = 0; i < hours; i++) {
      const x = 40 + i * segW;
      segs += `
        <g class="anim-block-in" style="animation-delay:${(0.2 + i * 0.7).toFixed(2)}s">
          <rect x="${x}" y="52" width="${segW - 4}" height="32" rx="8" fill="${i % 2 === 0 ? "#3a86ff" : "#7c3aed"}" stroke="#272343" stroke-width="2"/>
          <text x="${x + (segW - 4) / 2}" y="72" text-anchor="middle" font-size="12" font-weight="bold" fill="#fff">${speed}km</text>
          <text x="${x + (segW - 4) / 2}" y="102" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#5f5b78">${i + 1}時間め (${(i + 1) * speed}km)</text>
        </g>`;
    }
    return `
      <svg viewBox="0 0 360 116" width="360" height="116" aria-label="速さと道のりの疾走アニメ">
        <text x="180" y="18" text-anchor="middle" font-size="13" font-weight="bold" fill="#272343">🎬 1時間に${speed}km × ${hours}時間 ＝ ${speed * hours}km</text>
        <g class="anim-train-zoom">
          <text x="36" y="44" font-size="22">🚄</text>
        </g>
        ${segs}
      </svg>`;
  }

  function svgAreaGridAnim(w, h) {
    let cells = "";
    const s = 26;
    for (let r = 0; r < h; r++) {
      for (let c = 0; c < w; c++) {
        const delay = (0.08 + (r * w + c) * 0.08).toFixed(2);
        cells += `<rect class="anim-block-in" style="animation-delay:${delay}s" x="${42 + c * s}" y="${18 + r * s}" width="${s - 2}" height="${s - 2}" rx="4" fill="#ffe066" stroke="#272343" stroke-width="1.5"/>`;
      }
    }
    return `
      <svg viewBox="0 0 360 120" width="360" height="120" aria-label="面積タイル敷きつめアニメ">
        ${cells}
        <text x="${42 + (w * s) / 2}" y="${32 + h * s}" text-anchor="middle" font-size="12.5" font-weight="bold" fill="#1d5bc2">よこ ${w}cm</text>
        <text x="20" y="${22 + (h * s) / 2}" text-anchor="middle" font-size="12.5" font-weight="bold" fill="#c95f00">たて${h}</text>
        <g class="anim-step-4">
          <rect x="196" y="24" width="150" height="66" rx="14" fill="#e2fbf3" stroke="#16b889" stroke-width="2.5"/>
          <text x="271" y="48" text-anchor="middle" font-size="12.5" font-weight="bold" fill="#0b805e">1cm²タイルが順番に並ぶ！</text>
          <text x="271" y="74" text-anchor="middle" font-size="16" font-weight="bold" fill="#0b805e">${h} × ${w} ＝ ${w * h}cm²</text>
        </g>
      </svg>`;
  }

  function svgFractionAnim(a, b, den) {
    let parts = "";
    const w = 280 / den;
    for (let i = 0; i < den; i++) {
      const isA = i < a;
      const isB = i >= a && i < a + b;
      const fill = isA ? "#ff8c24" : isB ? "#3a86ff" : "#f3efe6";
      const cls = isA ? "anim-step-1" : isB ? "anim-step-3" : "";
      parts += `<rect class="${cls}" x="${40 + i * w}" y="40" width="${w - 3}" height="40" rx="6" fill="${fill}" stroke="#272343" stroke-width="1.8"/>`;
    }
    return `
      <svg viewBox="0 0 360 112" width="360" height="112" aria-label="分数ピース合体アニメ">
        <text x="180" y="24" text-anchor="middle" font-size="13" font-weight="bold" fill="#272343">🎬 ${den}等分の枠そのまま！オレンジ${a}こ＋青${b}こ＝${a + b}/${den}</text>
        ${parts}
        <text x="180" y="102" text-anchor="middle" font-size="12" font-weight="bold" fill="#0b805e">ピースの大きさ（分母${den}）は変わらない！</text>
      </svg>`;
  }

  function svgConvectionAnim() {
    return `
      <svg viewBox="0 0 360 126" width="360" height="126" aria-label="水と空気の対流アニメ">
        <rect x="90" y="16" width="180" height="84" rx="14" fill="#e0f2fe" stroke="#272343" stroke-width="3"/>
        <ellipse cx="180" cy="108" rx="46" ry="9" fill="#ff595e"/>
        <text x="180" y="112" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#fff">🔥 下からあたためる</text>
        <path d="M180,86 L180,30 Q180,22 225,28 Q250,36 250,74 Q250,90 198,90" fill="none" stroke="#ef4444" stroke-width="3" stroke-dasharray="6 5" class="anim-current-flow"/>
        <path d="M180,86 L180,30 Q180,22 135,28 Q110,36 110,74 Q110,90 162,90" fill="none" stroke="#3b82f6" stroke-width="3" stroke-dasharray="6 5" class="anim-current-flow"/>
        <circle r="7" fill="#ef4444" stroke="#272343" stroke-width="1.5">
          <animateMotion dur="2.6s" repeatCount="indefinite" path="M180,86 L180,28 Q248,28 248,74 Q248,90 180,86"/>
        </circle>
        <circle r="7" fill="#3b82f6" stroke="#272343" stroke-width="1.5">
          <animateMotion dur="2.6s" repeatCount="indefinite" path="M180,86 L180,28 Q112,28 112,74 Q112,90 180,86"/>
        </circle>
        <text x="180" y="12" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#c92a2a">あたたまった水・空気は軽くなって上へグルグル動く！</text>
      </svg>`;
  }

  function svgPendulumAnim() {
    return `
      <svg viewBox="0 0 360 126" width="360" height="126" aria-label="ふりこの長さと速さ比較アニメ">
        <line x1="40" y1="18" x2="320" y2="18" stroke="#272343" stroke-width="4" stroke-linecap="round"/>
        <g class="anim-pend-short">
          <line x1="105" y1="18" x2="105" y2="62" stroke="#272343" stroke-width="2.5"/>
          <circle cx="105" cy="68" r="11" fill="#ff8c24" stroke="#272343" stroke-width="2"/>
        </g>
        <text x="105" y="114" text-anchor="middle" font-size="12" font-weight="bold" fill="#c95f00">短い＝速くゆれる！</text>
        <g class="anim-pend-long">
          <line x1="255" y1="18" x2="255" y2="88" stroke="#272343" stroke-width="2.5"/>
          <circle cx="255" cy="94" r="11" fill="#3a86ff" stroke="#272343" stroke-width="2"/>
        </g>
        <text x="255" y="118" text-anchor="middle" font-size="12" font-weight="bold" fill="#1d5bc2">長い＝ゆっくりゆれる！</text>
      </svg>`;
  }

  function svgKanjiCombineAnim() {
    return `
      <svg viewBox="0 0 360 116" width="360" height="116" aria-label="漢字のパーツ合体アニメ">
        <rect x="10" y="10" width="340" height="96" rx="16" fill="#fff5f8" stroke="#272343" stroke-width="2.5"/>
        <text x="180" y="28" text-anchor="middle" font-size="12.5" font-weight="bold" fill="#c82d5e">🎬 意味パーツが左右からガシャンと合体！</text>
        <g class="anim-kanji-left">
          <rect x="64" y="40" width="64" height="52" rx="12" fill="#ffe066" stroke="#272343" stroke-width="2.2"/>
          <text x="96" y="72" text-anchor="middle" font-size="24" font-weight="bold" fill="#272343">亻</text>
          <text x="96" y="88" text-anchor="middle" font-size="10" font-weight="bold" fill="#5f5b78">ひと</text>
        </g>
        <text x="180" y="74" text-anchor="middle" font-size="22" font-weight="bold" fill="#ff5c8a">＋</text>
        <g class="anim-kanji-right">
          <rect x="232" y="40" width="64" height="52" rx="12" fill="#a7f3d0" stroke="#272343" stroke-width="2.2"/>
          <text x="264" y="72" text-anchor="middle" font-size="24" font-weight="bold" fill="#272343">木</text>
          <text x="264" y="88" text-anchor="middle" font-size="10" font-weight="bold" fill="#065f46">き</text>
        </g>
      </svg>`;
  }

  function svgEnglishBlocksAnim(w1, j1, w2, j2, w3, j3) {
    return `
      <svg viewBox="0 0 370 112" width="370" height="112" aria-label="英語の語順ブロック連結アニメ">
        <text x="185" y="20" text-anchor="middle" font-size="12.5" font-weight="bold" fill="#5b21b6">🎬 英語ブロックが 1 → 2 → 3 の順でカチッと連結！</text>
        <g class="anim-lego-1">
          <rect x="16" y="34" width="96" height="58" rx="14" fill="#ffe066" stroke="#272343" stroke-width="2.5"/>
          <text x="64" y="61" text-anchor="middle" font-size="17" font-weight="bold" fill="#272343">${w1}</text>
          <text x="64" y="81" text-anchor="middle" font-size="11" font-weight="bold" fill="#5f5b78">${j1}</text>
        </g>
        <g class="anim-lego-2">
          <rect x="128" y="34" width="108" height="58" rx="14" fill="#c4b5fd" stroke="#272343" stroke-width="2.5"/>
          <text x="182" y="61" text-anchor="middle" font-size="17" font-weight="bold" fill="#272343">${w2}</text>
          <text x="182" y="81" text-anchor="middle" font-size="11" font-weight="bold" fill="#4c1d95">${j2}</text>
        </g>
        <g class="anim-lego-3">
          <rect x="252" y="34" width="102" height="58" rx="14" fill="#a7f3d0" stroke="#272343" stroke-width="2.5"/>
          <text x="303" y="61" text-anchor="middle" font-size="16" font-weight="bold" fill="#272343">${w3}</text>
          <text x="303" y="81" text-anchor="middle" font-size="11" font-weight="bold" fill="#065f46">${j3}</text>
        </g>
      </svg>`;
  }

  // =========================================================
  // 10パターン教え方ビルダー（それぞれ使い方・見せ方・体験が異なる原理原則解説）
  // =========================================================
  function buildTenPatterns(cfg, interest) {
    const {
      coreRule, formulaText, sampleEq, visualMain, visualLine,
      tableRows, rhythmChant, whyReason, everydayExample,
      storyTemplate, gameMetaphor, stepList, speakEn
    } = cfg;

    // パターン2：3コマまんが風ストーリーボード
    const storyBoardHtml = `
      <div class="pattern-3col">
        <div class="p-box p-box-1">
          <div class="p-box-tag">① はじめに</div>
          <div class="p-box-body">${interest.icon} ${interest.character}が ${interest.place} にやってきた！</div>
        </div>
        <div class="p-box p-box-2">
          <div class="p-box-tag">② おきたこと</div>
          <div class="p-box-body">${storyTemplate(interest)}</div>
        </div>
        <div class="p-box p-box-3">
          <div class="p-box-tag">③ しくみで解決！</div>
          <div class="p-box-body"><strong>${formulaText}</strong> を使うと…<br/><span style="color:#0b805e;font-weight:900;">${sampleEq}</span></div>
        </div>
      </div>`;

    // パターン5：実生活での使いみちカード
    const everydayCardHtml = `
      <div class="p-everyday-card">
        <div class="p-everyday-badge">🏠 こんな場面で実際に使えるよ！</div>
        <div style="font-size:1.02rem;font-weight:800;margin:8px 0;">${everydayExample}</div>
        <div style="font-size:0.88rem;background:#fff;border:2px solid #272343;border-radius:12px;padding:8px 12px;">
          💡 <strong>使い方のコツ：</strong>「${formulaText}」を思い出すと、生活の中でもパッと答えが出せるよ！
        </div>
      </div>`;

    // パターン6：声出しリズム・合言葉カード
    const rhythmCardHtml = `
      <div class="p-rhythm-card">
        <div style="font-size:0.85rem;font-weight:900;color:#7c3aed;margin-bottom:6px;">👏 パン・パン！リズムに合わせて声に出そう！</div>
        <div class="p-rhythm-chant">「${rhythmChant}」</div>
        <div style="margin-top:8px;font-size:0.9rem;font-weight:800;color:#272343;">
          ▶ 具体例：${sampleEq}
        </div>
      </div>`;

    // パターン7：❌よくある勘違い vs ⭕正しい原理原則
    const contrastHtml = `
      <div class="pattern-2col">
        <div class="p-contrast p-wrong">
          <div class="p-contrast-head">❌ よくあるカンちがい</div>
          <p style="margin:6px 0 0;font-size:0.88rem;font-weight:700;">
            「${formulaText}」の理由を考えずに、数字や言葉だけを丸暗記しようとすると、少し形が変わっただけで迷ってしまうよ！
          </p>
        </div>
        <div class="p-contrast p-right">
          <div class="p-contrast-head">⭕ ほんとうの原理原則</div>
          <p style="margin:6px 0 0;font-size:0.88rem;font-weight:800;">
            ${whyReason}
          </p>
        </div>
      </div>`;

    // パターン8：わけて合体（2パーツ分解カード）
    const splitCombineHtml = `
      <div class="p-split-wrap">
        <div class="p-split-chip">🍒 パーツA：もとのルール<br/><strong>${formulaText}</strong></div>
        <div style="font-size:1.5rem;font-weight:900;">＋</div>
        <div class="p-split-chip">🧩 パーツB：具体例にあてはめる<br/><strong>${sampleEq}</strong></div>
        <div style="font-size:1.5rem;font-weight:900;">＝</div>
        <div class="p-split-chip p-split-result">✨ スッキリ解決！<br/><strong>小さく分ければ超カンタン</strong></div>
      </div>`;

    // パターン9：表・きまり発見テーブル
    const tableHtml = `
      <div style="width:100%;max-width:420px;">
        <table style="width:100%;border-collapse:collapse;background:#fff;border:2.5px solid #272343;font-size:0.92rem;">
          <thead>
            <tr style="background:#ffe8a3;color:#272343;">
              <th style="padding:8px;border:1.5px solid #272343;">入力・もと</th>
              <th style="padding:8px;border:1.5px solid #272343;">しくみの変化</th>
              <th style="padding:8px;border:1.5px solid #272343;">けっか（規則）</th>
            </tr>
          </thead>
          <tbody>
            ${tableRows.map(r => `
              <tr>
                <td style="padding:7px;border:1.5px solid #e6dac4;text-align:center;font-weight:800;">${r[0]}</td>
                <td style="padding:7px;border:1.5px solid #e6dac4;text-align:center;">${r[1]}</td>
                <td style="padding:7px;border:1.5px solid #e6dac4;text-align:center;font-weight:900;color:#0b805e;">${r[2]}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>`;

    return {
      blocks: {
        title: "🧱 パターン1：図・ブロックで「量と形」を目で見る",
        usageTag: "👀 目で見てイメージしたいときに！",
        lead: `頭の中だけで考えなくてOK！「${coreRule}」を、目に見えるブロックや図にしてつかもう。`,
        visual: visualMain,
        speakEn,
        steps: [
          `図の中の「まとまり」に注目してみよう（例：${sampleEq}）。`,
          "色分けされたパーツどうしの関係を見ると、公式が絵のまま頭に入るよ。",
          `まとめ：「${formulaText}」`
        ]
      },
      story: {
        title: `📖 パターン2：${interest.name}の3コマ物語でつかむ`,
        usageTag: "📖 お話の流れで覚えたいときに！",
        lead: `むずかしいルールも、${interest.character}が主人公の3コマ物語にするとスッとわかるよ！`,
        visual: storyBoardHtml,
        speakEn,
        steps: [
          `①②の場面を頭の中でアニメみたいに動かしてみよう。`,
          `③で「${formulaText}」を使う理由がストーリーでつながるよ！`
        ]
      },
      steps: {
        title: "🪜 パターン3：チェック式「1・2・3」手順レシピ",
        usageTag: "✅ 1つずつ順番にマネして解きたいときに！",
        lead: "料理のレシピみたいに、下のステップを1つずつタップしてチェックしながら進めよう！",
        visual: visualMain,
        interactiveType: "checklist",
        speakEn,
        steps: stepList
      },
      numberline: {
        title: "📏 パターン4：スタート→ゴール「動きの矢印マップ」",
        usageTag: "➡️ 変化の向き・流れをつかみたいときに！",
        lead: "「どこから始まって、どう動いて、どこに着くか」を1本の矢印で見てみよう！",
        visual: visualLine || visualMain,
        speakEn,
        steps: [
          "左のスタート地点に指をおいて確認しよう。",
          "矢印のジャンプ（変化のルール）を指でなぞってみよう。",
          `右のゴール（${sampleEq}）にスッキリ着地できるよ！`
        ]
      },
      everyday: {
        title: "🍎 パターン5：生活の「こんなときに使える！」実例",
        usageTag: "🏠 身近な出来事とつなげたいときに！",
        lead: "学校の勉強は、じつは毎日の生活の中でめちゃくちゃ役に立つワザなんだよ！",
        visual: everydayCardHtml,
        speakEn,
        steps: [
          "お買い物・おやつ・学校など、自分が体験した場面を思い出してみよう。",
          `「あ、これって ${sampleEq} と同じだ！」と気づけたらもう忘れないよ！`
        ]
      },
      rhythm: {
        title: "🎵 パターン6：リズム・声出し暗唱（耳で覚える）",
        usageTag: "🎵 声に出してテンポよく覚えたいときに！",
        lead: "目で見るより「耳と声」の方が覚えやすい子にピッタリ！リズムで唱えてみよう。",
        visual: rhythmCardHtml,
        speakEn,
        steps: [
          `声に出して3回となえてみよう：「${rhythmChant}」`,
          "テスト中も頭の中でこのリズムを再生すると答えがスッと出てくるよ！"
        ]
      },
      why_proof: {
        title: "🔬 パターン7：❌カンちがい vs ⭕ほんとうの原理原則",
        usageTag: "💡 「なぜそうなるの？」を納得したいときに！",
        lead: "まちがえやすい考え方と、正しい原理原則を並べてくらべてみよう！",
        visual: contrastHtml,
        speakEn,
        steps: [
          "左の「❌カンちがい」と右の「⭕ほんとうの原理原則」のちがいを見てみよう。",
          `理由がわかれば、${sampleEq} 以外の応用問題も自分で解けるようになるよ！`
        ]
      },
      cherry: {
        title: "🍒 パターン8：わけて合体（むずかしいものを小さく分解）",
        usageTag: "🧩 一度に覚えるのがたいへんなときに！",
        lead: "大きなかたまりをそのまま解こうとせず、2つの小さなパーツにわけて合体させよう！",
        visual: splitCombineHtml,
        speakEn,
        steps: [
          "いっぺんに考えない！まずは小さなパーツAだけ確認する。",
          `つぎにパーツBをあてはめて合体させると「${sampleEq}」が完成！`
        ]
      },
      pattern_table: {
        title: "📊 パターン9：表にならべて「きまり（法則）」を見抜く",
        usageTag: "📊 ルールや規則性をハッキリさせたいときに！",
        lead: "数字や例を順番に表へ並べてみると、隠れていた美しいきまりが一目で見えるよ！",
        visual: tableHtml,
        speakEn,
        steps: [
          "表の上の行から下の行へ、何が同じで何が変わっているか見くらべよう。",
          `いつでも成り立つきまり：${formulaText}`
        ]
      },
      game: {
        title: `🎮 パターン10：さわって納得！ミニ攻略チャレンジ`,
        usageTag: "🎮 読むより「まず1回試してみたい」ときに！",
        lead: gameMetaphor(interest),
        visual: visualLine || visualMain,
        interactiveType: "minicheck",
        miniCheck: {
          prompt: `攻略クイズ！この単元の正しいルールはどっち？`,
          correctLabel: `⭕ ${formulaText}`,
          wrongLabel: `❌ ルールは関係なく勘で決める`,
          successMsg: `🎯 大正解！そのとおり、「${formulaText}」が最強の攻略ルールだよ！（例：${sampleEq}）`
        },
        speakEn,
        steps: [
          "まずは上の「攻略クイズ」のボタンを1回タップして試してみよう！",
          "体で覚えたら、そのまま下の「クエスト問題」へ突撃だ！"
        ]
      }
    };
  }

  // =========================================================
  // 大規模問題バンク（data/question-banks.js）から学年全範囲の漢字・英単語を読み込み
  // =========================================================
  const BANKS = window.MANABI_BANKS || {};

  function getKanjiListForGrade(grade) {
    const raw = (BANKS.KANJI_BY_GRADE && BANKS.KANJI_BY_GRADE[grade]) || [];
    return raw.map(([kanji, reading, meaning]) => ({ kanji, reading, meaning }));
  }

  function getEnglishListForGrade(grade) {
    const raw = (BANKS.ENGLISH_WORDS_BY_GRADE && BANKS.ENGLISH_WORDS_BY_GRADE[grade]) || [];
    return raw.map(([word, jp]) => ({ word, jp }));
  }

  function makeKanjiTopic(grade) {
    const list = getKanjiListForGrade(grade);
    const sample = list[0] || { kanji: "山", reading: "やま", meaning: "高い土地" };
    return {
      id: `jp_g${grade}_kanji_drill`,
      subject: "japanese",
      grade,
      domain: "kanji",
      icon: "✍️",
      title: `小学${grade}年生の 漢字マスター（全${list.length}字）`,
      subtitle: `小${grade}の範囲ぜんぶ（${list.slice(0, 4).map(x => x.kanji).join("・")} など${list.length}字）からランダム出題！`,
      stat: "logic",
      coreConcept: `漢字は「読み方」と「意味のイメージ」をセットで覚えると忘れにくい！`,
      getPatterns(interest) {
        return buildTenPatterns({
          coreRule: `小${grade}漢字「${sample.kanji}（${sample.reading}）」＝ ${sample.meaning}`,
          formulaText: `漢字の形 ＋ 読み（${sample.reading}） ＋ 意味イメージ`,
          sampleEq: `${sample.kanji} ＝ ${sample.reading}（${sample.meaning}）`,
          visualMain: svgKanjiCombineAnim(),
          visualLine: svgNumberLine("漢字を見る", "意味がうかぶ！", `${sample.kanji} → ${sample.reading}`),
          tableRows: list.slice(0, 4).map(item => [item.kanji, item.reading, item.meaning]),
          rhythmChant: `${list.slice(0, 3).map(x => `${x.kanji}は${x.reading}`).join("！")}！`,
          whyReason: "漢字はただの記号じゃなく、意味がこめられた「絵とパーツの合体」。意味といっしょに声に出すと記憶にしっかり残るよ！",
          everydayExample: `街の看板や本の中で「${sample.kanji}」を見つけたら「あ、${sample.reading}だ！」と読んでみよう。`,
          storyTemplate: it => `${it.character}が${it.place}で「${sample.kanji}」の石板を発見！読み方は「${sample.reading}」だよ。`,
          gameMetaphor: it => `小${grade}漢字全${list.length}字コンプリート！読みと意味をマスターして言葉の達人になろう！`,
          stepList: [
            `漢字「${sample.kanji}」の形とパーツをよく見る。`,
            `声に出して「${sample.reading}」と3回よむ。`,
            `「${sample.meaning}」の場面を頭にうかべよう！`
          ]
        }, interest);
      },
      generateProblem(interest) {
        const item = pickOne(list);
        const others = shuffle(list.filter(x => x.kanji !== item.kanji)).slice(0, 3);
        const askReading = Math.random() < 0.6;
        if (askReading) {
          return {
            story: `${interest.character}が 小学${grade}年生の漢字カードを見つけました。「${item.kanji}」（${item.meaning}）の正しい読み方は？`,
            formula: `「 ${item.kanji} 」の読み方は？`,
            answer: item.reading,
            choices: shuffle([item.reading, ...others.map(x => x.reading)]),
            hint: `ヒント：「${item.meaning}」という意味の漢字だよ！`,
            stat: "logic"
          };
        } else {
          return {
            story: `${interest.character}の小学${grade}年生・漢字クイズ！「${item.reading}」（${item.meaning}）を表す正しい漢字はどれかな？`,
            formula: `「 ${item.reading} 」の漢字はどれ？`,
            answer: item.kanji,
            choices: shuffle([item.kanji, ...others.map(x => x.kanji)]),
            hint: `「${item.meaning}」をイメージして漢字の形を見てみよう！`,
            stat: "logic"
          };
        }
      }
    };
  }

  function makeEnglishWordTopic(grade) {
    const list = getEnglishListForGrade(grade);
    const sample = list[0] || { word: "apple", jp: "りんご" };
    return {
      id: `en_g${grade}_words_drill`,
      subject: "english",
      grade,
      domain: "words",
      icon: "🔤",
      title: `小学${grade}年生の 英単語マスター（全${list.length}語）`,
      subtitle: `小${grade}の範囲ぜんぶ（${list.slice(0, 3).map(x => x.word).join(" / ")} など${list.length}語・発音つき）からランダム出題！`,
      stat: "spark",
      coreConcept: `英単語は「ネイティブの音」と「意味のイメージ」をセットで覚えるのが一番早い！`,
      getPatterns(interest) {
        return buildTenPatterns({
          coreRule: `小${grade}英単語「${sample.word}」＝ ${sample.jp}！音を聞いてまねしよう！`,
          formulaText: `英語の音（${sample.word}） ⇄ 意味（${sample.jp}）`,
          sampleEq: `${sample.word} ＝ ${sample.jp}`,
          speakEn: list.slice(0, 3).map(x => x.word).join(". "),
          visualMain: svgEnglishBlocksAnim(list[0].word, list[0].jp, list[1].word, list[1].jp, list[2].word, list[2].jp),
          visualLine: svgNumberLine("音をきく", "意味がわかる！", `${sample.word} → ${sample.jp}`),
          tableRows: list.slice(0, 4).map(item => [item.word, "英語をきこう", item.jp]),
          rhythmChant: `${list.slice(0, 3).map(x => `${x.word}は${x.jp}`).join("！")}！`,
          whyReason: "英語は文字だけ眺めるより、耳で聞いて口でまねする（音声ループ）ことで3倍早く覚えられるんだよ！",
          everydayExample: `身の回りで見つけたときに「あ、${sample.word} だ！」と英語でつぶやいてみよう！`,
          storyTemplate: it => `${it.character}が英語カードを発見！「${sample.word}」は「${sample.jp}」のことだよ！`,
          gameMetaphor: it => `小${grade}英単語全${list.length}語コレクション！「🗣️ 英語をきく」で発音をゲットしよう！`,
          stepList: [
            "「🗣️ 英語をきく」ボタンを押して発音をきく。",
            `声に出して「${sample.word}！」とまねしてみる。`,
            `「${sample.jp}」のイメージと結びつけよう！`
          ]
        }, interest);
      },
      generateProblem(interest) {
        const item = pickOne(list);
        const others = shuffle(list.filter(x => x.word !== item.word)).slice(0, 3);
        const askJp = Math.random() < 0.6;
        if (askJp) {
          return {
            story: `${interest.character}の小学${grade}年生・英単語クイズ！「${item.word}」は日本語でどういう意味かな？（🗣️ボタンで発音も聞けるよ）`,
            formula: `${item.word} ＝ ？`,
            answer: item.jp,
            choices: shuffle([item.jp, ...others.map(x => x.jp)]),
            hint: `「🗣️ 英語をきく」で音をきいてみるとピンとくるかも！`,
            speakEn: item.word,
            stat: "spark"
          };
        } else {
          return {
            story: `${interest.character}の小学${grade}年生・英単語クイズ！日本語の「${item.jp}」を英語で言うとどれかな？`,
            formula: `「 ${item.jp} 」を英語で言うと？`,
            answer: item.word,
            choices: shuffle([item.word, ...others.map(x => x.word)]),
            hint: `頭文字は「${item.word[0]}」からはじまる単語だよ！`,
            speakEn: item.word,
            stat: "spark"
          };
        }
      }
    };
  }

  function makeQuizGenerator(pool, stat) {
    return (interest) => {
      const q = pickOne(pool);
      return {
        story: q.story.replace(/\{char\}/g, interest.character).replace(/\{place\}/g, interest.place).replace(/\{item\}/g, interest.item),
        formula: q.formula,
        answer: q.answer,
        choices: shuffle(q.choices),
        hint: q.hint,
        speakEn: q.speakEn || null,
        stat
      };
    };
  }

  // =========================================================
  // 全5教科トピック定義（算数・国語・理科・社会・英語）
  // =========================================================
  const TOPICS = [
    // ==================== 1. 算数（MATH） ====================
    {
      id: "m_g1_add", subject: "math", grade: 1, domain: "addition", icon: "➕",
      title: "くり上がりの たし算", subtitle: "8＋5 など「10のかたまり」をつくるしくみ", stat: "calc",
      coreConcept: "まず10のかたまりをつくってから、のこりをたす",
      getPatterns(interest) {
        return buildTenPatterns({
          coreRule: "8にあと2たして10をつくり、のこりの3をたすと13",
          formulaText: "10のかたまり ＋ のこり", sampleEq: "8 ＋ 5 ＝ 13",
          visualMain: svgBlocksAddition(8, 5),
          visualLine: svgNumberLine("8", "13", "まず+2で10、あと+3"),
          tableRows: [["8＋2", "ちょうど10", "10"], ["8＋3", "10と1", "11"], ["8＋5", "10と3", "13"]],
          rhythmChant: "8はあと2で10になる！5を2と3にわけて13！",
          whyReason: "数の世界は10こ集まると左のくらいへ1つくり上がるから、10を先につくるのが一番ラクなんだよ。",
          everydayExample: "10こ入りのたまごパックに8こ入っていて5こ買い足すと、2こで満タン10こ＋あまり3こ＝13こだよ。",
          storyTemplate: it => `${it.character}が${it.item}を8${it.unit}持っていて、${it.friend}から5${it.unit}もらったよ！`,
          gameMetaphor: it => `${it.character}のエネルギー8に＋5チャージ！10でパワーアップして13になるぞ！`,
          stepList: ["8にあと何こで10になるか考える（→2）。", "5を2と3にわける。", "10＋3＝13！"]
        }, interest);
      },
      generateProblem(interest) {
        const a = randInt(6, 9), b = randInt(11 - a, 9), ans = a + b;
        return {
          story: `${interest.character}が ${interest.item}を ${a}${interest.unit} もっています。${b}${interest.unit} もらうと あわせて 何${interest.unit}？`,
          formula: `${a} ＋ ${b} ＝ ？`, answer: `${ans}`,
          choices: makeNumChoices(ans, "", [-2, -1, 1, 2, 3]),
          hint: `${a}は あと${10 - a}で 10になるよ。${b}を ${10 - a}と ${b - (10 - a)} にわけてみよう！`, stat: "calc"
        };
      }
    },
    {
      id: "m_g1_sub", subject: "math", grade: 1, domain: "subtraction", icon: "➖",
      title: "くり下がりの ひき算", subtitle: "13−5 など「10から先に引く」しくみ", stat: "calc",
      coreConcept: "10のまとまりから先に引いて、のこりと合わせる",
      getPatterns(interest) {
        return buildTenPatterns({
          coreRule: "13を10と3にわけて、10−5＝5、5＋3＝8にする",
          formulaText: "(10 − ひく数) ＋ 1のくらい", sampleEq: "13 − 5 ＝ 8",
          visualMain: svgSubtractionAnim(13, 5),
          visualLine: svgNumberLine("13", "8", "まず-3で10、あと-2"),
          tableRows: [["11−5", "10−5＋1", "6"], ["12−5", "10−5＋2", "7"], ["13−5", "10−5＋3", "8"]],
          rhythmChant: "13を10と3にわけて、10ひく5は5、5たす3で8！",
          whyReason: "3から5は引けないから、13の中にある「10のまとまり」から先に引くとスッキリ計算できるよ。",
          everydayExample: "10円玉1まいと1円玉3まいで13円。5円のおかしを10円玉で買っておつり5円＋3円＝8円！",
          storyTemplate: it => `${it.item}が13${it.unit}あるよ。${it.character}が5${it.unit}つかうと、のこりは何${it.unit}？`,
          gameMetaphor: it => `${it.character}のHP13が5ダメージ！まず3へって10、あと2へってHPは8だ！`,
          stepList: ["13を「10」と「3」にわける。", "10から5を引く（10−5＝5）。", "のこりの3を足す（5＋3＝8）！"]
        }, interest);
      },
      generateProblem(interest) {
        const a = randInt(11, 17), b = randInt(a - 9, 9), ans = a - b;
        return {
          story: `${interest.item}が ${a}${interest.unit} あります。${b}${interest.unit} つかうと のこりは 何${interest.unit}？`,
          formula: `${a} − ${b} ＝ ？`, answer: `${ans}`,
          choices: makeNumChoices(ans, "", [-2, -1, 1, 2, 3]),
          hint: `${a}を10と${a - 10}にわけて、10−${b}＝${10 - b}。それに${a - 10}をたそう！`, stat: "calc"
        };
      }
    },
    {
      id: "m_g2_mult", subject: "math", grade: 2, domain: "multiplication", icon: "✖️",
      title: "かけ算・九九のしくみ", subtitle: "「1つ分の数 × いくつ分」で考えるしくみ", stat: "calc",
      coreConcept: "同じ数をくり返したす計算をスッキリ表したのがかけ算",
      getPatterns(interest) {
        return buildTenPatterns({
          coreRule: "4×3は「4このまとまりが3つ分（4＋4＋4）」",
          formulaText: "1つ分の数 × いくつ分 ＝ ぜんぶの数", sampleEq: "4 × 3 ＝ 12",
          visualMain: svgMultArrayAnim(4, 3),
          visualLine: svgNumberLine("0", "12", "4ずつ 3回ジャンプ！"),
          tableRows: [["4×1", "4が1つ", "4"], ["4×2", "4＋4", "8"], ["4×3", "4＋4＋4", "12"]],
          rhythmChant: "しいちが4、しにが8、しさん12！（4ずつふえるよ）",
          whyReason: "4＋4＋4…と何回も書くかわりに「4が3つ分＝4×3」と表すと一瞬で量がわかるからだよ。",
          everydayExample: "タイヤが4つの車が3台あると、タイヤは4＋4＋4＝12こ！",
          storyTemplate: it => `1つの箱に${it.item}が4${it.unit}ずつ。箱が3つあるとぜんぶで何${it.unit}？`,
          gameMetaphor: it => `${it.character}の「4ダメージこうげき」が3回れんぞくヒット！合計12ダメージ！`,
          stepList: ["1つのまとまりにいくつあるか見る（4）。", "それがいくつ分あるか数える（3）。", "4を3回たす（4→8→12）！"]
        }, interest);
      },
      generateProblem(interest) {
        const a = randInt(2, 9), b = randInt(2, 9), ans = a * b;
        return {
          story: `1つのふくろに ${interest.item}が ${a}${interest.unit} ずつ入っています。${b}ふくろで ぜんぶで 何${interest.unit}？`,
          formula: `${a} × ${b} ＝ ？`, answer: `${ans}`,
          choices: makeNumChoices(ans, "", [-a, a, -1, 1, 2, -2]),
          hint: `${a}が ${b}つ分だよ。${a}×${b - 1}＝${a * (b - 1)} にもう1回 ${a}をたそう！`, stat: "calc"
        };
      }
    },
    {
      id: "m_g2_len", subject: "math", grade: 2, domain: "length", icon: "📏",
      title: "長さ（cm・mm）と水のかさ", subtitle: "1cm＝10mm、1L＝10dL の単位のしくみ", stat: "measure",
      coreConcept: "大きな単位を10こに細かく分けたものが小さな単位",
      getPatterns(interest) {
        return buildTenPatterns({
          coreRule: "1cmの中に細かい目盛り1mmがちょうど10こ入っている",
          formulaText: "1cm ＝ 10mm ／ 1L ＝ 10dL", sampleEq: "2cm 5mm ＝ 25mm",
          visualMain: svgRulerAnim(2, 5),
          visualLine: svgNumberLine("0mm", "25mm", "10mm＋10mm＋5mm"),
          tableRows: [["1cm", "10mm×1", "10mm"], ["2cm 5mm", "20＋5", "25mm"], ["1L 3dL", "10＋3", "13dL"]],
          rhythmChant: "1センチは10ミリ！ センチのうしろに0をつけるとミリになる！",
          whyReason: "「m（ミリ）」はとても細かいという意味。1cmより小さい長さを正確に表すために10等分したんだよ。",
          everydayExample: "指のつめの幅くらいが1cm（10mm）。牛乳パック1本が1L（10dL）だよ。",
          storyTemplate: it => `${it.character}が${it.snack}の長さを測ったら2cm5mmだったよ。何mmかな？`,
          gameMetaphor: it => `10mmあつめると「1cmブロック」に進化！2cm5mmは25mmパワーだ！`,
          stepList: ["cmの数を10倍してmmにする（2cm→20mm）。", "のこりのmmをたす（20＋5）。", "あわせて25mm！"]
        }, interest);
      },
      generateProblem(interest) {
        const cm = randInt(1, 8), mm = randInt(1, 9), ans = cm * 10 + mm;
        return {
          story: `${interest.character}が測った ${interest.item} の長さは ${cm}cm ${mm}mm でした。mmだけで表すと？`,
          formula: `${cm}cm ${mm}mm ＝ ？mm`, answer: `${ans}mm`,
          choices: makeNumChoices(ans, "mm", [-10, 10, -1, 1, 5, -5]),
          hint: `1cm＝10mmだから、${cm}cm＝${cm * 10}mm。それに${mm}mmをたそう！`, stat: "measure"
        };
      }
    },
    {
      id: "m_g3_div", subject: "math", grade: 3, domain: "division", icon: "➗",
      title: "わり算のしくみ", subtitle: "「同じ数ずつ分ける」＝九九のぎゃく探し", stat: "logic",
      coreConcept: "わり算は「公平に同じ数ずつ分けること」＝かけ算の逆",
      getPatterns(interest) {
        return buildTenPatterns({
          coreRule: "12÷3は「3×□＝12」になる□を九九から探すしくみ",
          formulaText: "ぜんぶの数 ÷ 人数 ＝ 1人分", sampleEq: "12 ÷ 3 ＝ 4",
          visualMain: svgDivDistributeAnim(12, 3),
          visualLine: svgNumberLine("12", "0", "3ずつ4回とれる！"),
          tableRows: [["6÷3", "3×2＝6", "2"], ["12÷3", "3×4＝12", "4"], ["18÷3", "3×6＝18", "6"]],
          rhythmChant: "12わる3は、3のだんで12をさがせ！さんし12でこたえは4！",
          whyReason: "「3人に4こずつ配ると12こ」を逆から見ているだけだから、九九の答えから逆引きできるよ。",
          everydayExample: "12まいのクッキーを3人でケンカしないように1まいずつ配ると、ちょうど4まいずつ！",
          storyTemplate: it => `${it.item}が12${it.unit}あるよ。${it.character}たち3人で同じ数ずつ分けると1人いくつ？`,
          gameMetaphor: it => `12この宝物を3人パーティで山分け！3の段の呪文「3×□＝12」で1人4こゲット！`,
          stepList: ["わる数「3」の九九を思い出す。", "答えが12になるかけ算をさがす（3×4＝12）。", "見つけた「4」が答え！"]
        }, interest);
      },
      generateProblem(interest) {
        const b = randInt(2, 9), ans = randInt(2, 9), a = b * ans;
        return {
          story: `${interest.item}が ${a}${interest.unit} あります。${b}人で同じ数ずつ分けると 1人 何${interest.unit}？`,
          formula: `${a} ÷ ${b} ＝ ？`, answer: `${ans}`,
          choices: makeNumChoices(ans, "", [-2, -1, 1, 2, 3]),
          hint: `${b}の段の九九で、答えが${a}になる数をさがそう！（${b} × ？ ＝ ${a}）`, stat: "logic"
        };
      }
    },
    {
      id: "m_g3_time_len", subject: "math", grade: 3, domain: "time", icon: "⏰",
      title: "時間と時刻（60進法）・kmとm", subtitle: "1時間＝60分、1km＝1000m のくり上がりルール", stat: "measure",
      coreConcept: "時計は60分で1時間、長さは1000mで1kmにくり上がる",
      getPatterns(interest) {
        return buildTenPatterns({
          coreRule: "分は60で1時間に両替！まずは「ちょうど○時」を中継する",
          formulaText: "1時間 ＝ 60分 ／ 1km ＝ 1000m", sampleEq: "2時40分 ＋ 30分 ＝ 3時10分",
          visualMain: svgClockAnim(),
          visualLine: svgNumberLine("2:40", "3:10", "+20分で3:00 → +10分"),
          tableRows: [["60分", "ちょうど1時間", "1時間0分"], ["90分", "60分＋30分", "1時間30分"], ["2km 300m", "2000m＋300m", "2300m"]],
          rhythmChant: "時計は60でくり上がる！まずはちょうど○時まで進もう！",
          whyReason: "60は2・3・4・5・6のどれでも割り切れる便利な数だから、むかしの人が1時間を60分にしたんだよ。",
          everydayExample: "2時40分から30分あそぶとき、まず20分でちょうど3時、のこりの10分で3時10分になるね。",
          storyTemplate: it => `${it.place}に2時40分に着いて30分あそんだよ。おわりは何時何分？`,
          gameMetaphor: it => `時計ゲージは60でレベルアップ！40＋30＝70だから1時間アップ＋あまり10分だ！`,
          stepList: ["次の「ちょうど○時」まであと何分か見る（→20分）。", "30分を20分と10分にわける。", "ちょうど3時＋10分＝3時10分！"]
        }, interest);
      },
      generateProblem(interest) {
        const h = randInt(1, 9), startMin = randInt(3, 5) * 10, addMin = randInt(2, 4) * 10;
        const total = startMin + addMin, endH = h + Math.floor(total / 60), endM = total % 60;
        const fmt = (hh, mm) => `${hh}時${mm === 0 ? "ちょうど" : `${mm}分`}`;
        const ans = fmt(endH, endM);
        const set = new Set([ans]);
        for (const c of [`${h}時${total}分`, fmt(endH, (endM + 10) % 60), fmt(endH + 1, endM), fmt(endH, (endM + 20) % 60)]) {
          if (set.size < 4) set.add(c);
        }
        return {
          story: `${interest.character}は ${h}時${startMin}分 に出発して ${addMin}分間 すすみました。着いた時刻は？`,
          formula: `${h}時${startMin}分 ＋ ${addMin}分 ＝ ？`, answer: ans, choices: shuffle([...set]),
          hint: `ちょうど${h + 1}時まであと${60 - startMin}分だよ。のこりの分をたそう！`, stat: "measure"
        };
      }
    },
    {
      id: "m_g4_area", subject: "math", grade: 4, domain: "geometry", icon: "📐",
      title: "面積のしくみ（長方形・三角形）", subtitle: "1cm²のタイルが何まい並ぶかで公式の理由がわかる", stat: "logic",
      coreConcept: "長方形＝たて×よこ、三角形はそのぴったり半分（÷2）",
      getPatterns(interest) {
        return buildTenPatterns({
          coreRule: "面積は1cm角のタイルが何まい敷きつめられるかの数",
          formulaText: "長方形＝たて×よこ ／ 三角形＝底辺×高さ÷2", sampleEq: "たて3cm × よこ5cm ＝ 15cm²",
          visualMain: svgAreaGridAnim(5, 3),
          visualLine: svgNumberLine("0cm²", "15cm²", "5まいずつ 3だん"),
          tableRows: [["たて2・よこ5", "5×2", "10cm²"], ["たて3・よこ5", "5×3", "15cm²"], ["三角形(底4高3)", "4×3÷2", "6cm²"]],
          rhythmChant: "面積は1センチタイルのまい数だ！三角形は長方形のちょうど半分！",
          whyReason: "同じ三角形を2つ合体させると長方形や平行四辺形になるから、三角形は最後に「÷2」するんだよ！",
          everydayExample: "板チョコがたて3列・よこ5列なら15こ。ななめに半分に割ったら三角形になるよね！",
          storyTemplate: it => `${it.place}にたて3cm・よこ5cmの${it.item}ボードがあるよ。1cmシールは何まい貼れる？`,
          gameMetaphor: it => `マップのマス目をぬりつぶせ！たて3マス×よこ5マス＝15マス（15cm²）だ！`,
          stepList: ["1cm²タイルがよこに何まい並ぶか見る。", "たてに何だんあるかかける。", "三角形なら最後に半分（÷2）にする！"]
        }, interest);
      },
      generateProblem(interest) {
        const h = randInt(2, 8), w = randInt(3, 9), ans = h * w;
        return {
          story: `${interest.character}の たて ${h}cm、よこ ${w}cm の長方形ボードの面積は何cm²？`,
          formula: `たて ${h}cm × よこ ${w}cm ＝ ？cm²`, answer: `${ans}cm²`,
          choices: makeNumChoices(ans, "cm²", [-h, h, -w, w, 2, -2]),
          hint: `1cm²タイルがよこに${w}まい、たてに${h}だん並んでいるよ！`, stat: "logic"
        };
      }
    },
    {
      id: "m_g5_frac_ratio", subject: "math", grade: 5, domain: "fraction", icon: "🍕",
      title: "分数と割合（％）のしくみ", subtitle: "分数のたし算と「100％＝もとの大きさ」の考え方", stat: "logic",
      coreConcept: "分母はピースの大きさ、％は全体を100等分したうちのいくつ分",
      getPatterns(interest) {
        return buildTenPatterns({
          coreRule: "分母が同じなら分子だけたす。割合は「くらべる量 ÷ もとにする量」",
          formulaText: "a/c ＋ b/c ＝ (a+b)/c ／ 100％ ＝ 1", sampleEq: "2/5 ＋ 1/5 ＝ 3/5",
          visualMain: svgFractionAnim(2, 1, 5),
          visualLine: svgNumberLine("0％", "100％", "50％はちょうど真ん中！"),
          tableRows: [["2/5 ＋ 1/5", "1/5が3こ", "3/5"], ["50％", "100の半分", "半分"], ["10％", "100の1/10", "10分の1"]],
          rhythmChant: "分母はピースの大きさそのまま！パーセントは100でわった数！",
          whyReason: "ピザを5等分した2切れと1切れを合わせても大きさ（5等分）は変わらないから分母はそのままなんだよ！",
          everydayExample: "お店の「50％OFF（半額）」は、100等分したうちの50こ分＝ちょうど半分やすくなるという意味だよ。",
          storyTemplate: it => `大きな${it.snack}を5つに分けたうち、${it.character}が2つ、${it.friend}が1つ食べたよ！`,
          gameMetaphor: it => `HPゲージが100％満タン！50％ダメージならちょうど半分、25％なら4分の1へるぞ！`,
          stepList: ["分母（ピースの大きさ）が同じか見る。", "分母はそのまま、分子（個数）だけたす。", "％は100％＝ぜんたい、50％＝半分とイメージしよう！"]
        }, interest);
      },
      generateProblem(interest) {
        const den = randInt(5, 9), a = randInt(1, Math.floor(den / 2)), b = randInt(1, den - a - 1);
        const ansNum = a + b, ans = `${ansNum}/${den}`;
        const set = new Set([ans, `${ansNum}/${den * 2}`, `${Math.max(1, ansNum - 1)}/${den}`, `${Math.min(den, ansNum + 1)}/${den}`]);
        return {
          story: `${den}等分した ${interest.snack} を ${a}/${den} と ${b}/${den} 食べました。あわせていくつ？`,
          formula: `${a}/${den} ＋ ${b}/${den} ＝ ？`, answer: ans, choices: shuffle([...set]),
          hint: `下の数（${den}）はそのまま！上の数 ${a}＋${b} だけ計算しよう。`, stat: "logic"
        };
      }
    },
    {
      id: "m_g6_speed", subject: "math", grade: 6, domain: "speed", icon: "🚄",
      title: "速さ・道のり・時間のしくみ", subtitle: "「1時間あたり」で考える速さの本質", stat: "measure",
      coreConcept: "速さとは「1時間（1分・1秒）に進む距離」＝1あたり量",
      getPatterns(interest) {
        return buildTenPatterns({
          coreRule: "時速60kmは「1時間で60kmすすむ」。3時間なら60×3＝180km！",
          formulaText: "道のり ＝ 速さ × 時間", sampleEq: "時速60km × 3時間 ＝ 180km",
          visualMain: svgSpeedTrainAnim(60, 3),
          visualLine: svgNumberLine("0km", "180km", "60kmずつ 3時間ジャンプ"),
          tableRows: [["1時間", "60×1", "60km"], ["2時間", "60×2", "120km"], ["3時間", "60×3", "180km"]],
          rhythmChant: "時速は1時間あたり！進んだ時間をかければ道のりが出る！",
          whyReason: "「1こ60円のパンを3こ買うと180円」とまったく同じしくみ。「はじき」を丸暗記しなくても意味で解けるよ！",
          everydayExample: "1時間に4km歩く人が2時間歩けば4×2＝8km進める。これが速さの基本だよ。",
          storyTemplate: it => `${it.vehicle}は1時間に60kmすすむよ。3時間走ると何kmすすむかな？`,
          gameMetaphor: it => `${it.vehicle}のスピードは1ターン60マス！3ターンで180マス先のゴールだ！`,
          stepList: ["「時速○km」を「1時間で○km」と言い換える。", "何時間進んだか確認する。", "1時間分 × 時間 で道のりを計算！"]
        }, interest);
      },
      generateProblem(interest) {
        const speed = randInt(3, 9) * 10, hours = randInt(2, 5), dist = speed * hours;
        return {
          story: `${interest.vehicle}は 時速${speed}km（1時間に${speed}km）で進みます。${hours}時間進むと 何km？`,
          formula: `時速 ${speed}km × ${hours}時間 ＝ ？km`, answer: `${dist}km`,
          choices: makeNumChoices(dist, "km", [-speed, speed, -10, 10, 20]),
          hint: `1時間で${speed}km進むのが${hours}時間分あるよ！${speed}×${hours}を計算しよう。`, stat: "measure"
        };
      }
    },

    {
      id: "m_g1_clock_shapes", subject: "math", grade: 1, domain: "clock", icon: "🕒",
      title: "とけい（何時・何時半）とかたち", subtitle: "長い針と短い針のルール・丸や三角や四角のなかま", stat: "measure",
      coreConcept: "短い針が「時」、長い針が12なら「ちょうど」、6なら「半（30分）」",
      getPatterns(interest) {
        return buildTenPatterns({
          coreRule: "短い針＝「何時」、長い針が12＝「00分」、6＝「30分（半）」！",
          formulaText: "みじかい針（時） ＋ ながい針（分）", sampleEq: "短い針が3・長い針が6 → 3時半（3:30）",
          visualMain: svgClockAnim(),
          visualLine: svgNumberLine("長い針12(00分)", "長い針6(30分)", "ぐるっと半分で30分！"),
          tableRows: [["短い針4・長い針12", "4時ちょうど", "4:00"], ["短い針7・長い針6", "7時半", "7:30"], ["サイコロの形", "しかく（立方体）", "面が6つ"]],
          rhythmChant: "みじかいはりが「じ」！ながいはり12は「ちょうど」、6は「はん」！",
          whyReason: "時計の長い針は60分で1周するから、半分の6まで来るとちょうど30分（半）になるんだよ。",
          everydayExample: "おやつの3時や、朝の学校に行く時間を見るときに短い針から読んでみよう！",
          storyTemplate: it => `${it.character}が${it.place}の時計を見たよ。短い針が8と9のあいだ、長い針が6なら8時半！`,
          gameMetaphor: it => `タイムレーダー起動！針の長さを読みとけば時間の扉が開くぞ！`,
          stepList: ["短い針がどの数字をすぎたか見る（→何時）。", "長い針が12なら「ちょうど」、6なら「半（30分）」。", "かたちは角のかずや丸さに注目しよう！"]
        }, interest);
      },
      generateProblem(interest) {
        const mode = randInt(0, 2);
        if (mode === 0) {
          const h = randInt(1, 12);
          const half = randInt(0, 1) === 1;
          const ans = half ? `${h}時半（${h}時30分）` : `${h}時ちょうど`;
          const otherH = (h % 12) + 1;
          return {
            story: `${interest.character}が 時計を見ています。短い針が「${h}${half ? `と${otherH}のあいだ` : ""}」、長い針が「${half ? 6 : 12}」をさしているとき何時かな？`,
            formula: `短い針:${h} / 長い針:${half ? 6 : 12} ＝ ？`,
            answer: ans,
            choices: shuffle([ans, half ? `${h}時ちょうど` : `${h}時半（${h}時30分）`, `${otherH}時ちょうど`, `${otherH}時半（${otherH}時30分）`]),
            hint: half ? "長い針が6のときは「半（30分）」だよ！" : "長い針が12のときは「ちょうど」だよ！",
            stat: "measure"
          };
        } else if (mode === 1) {
          const h = randInt(1, 10);
          const addH = randInt(1, 3);
          const ans = h + addH;
          return {
            story: `${interest.character}は ${h}時30分から ${addH}時間あそびました。あそびおわったのは 何時何分かな？`,
            formula: `${h}時30分 ＋ ${addH}時間 ＝ ？`,
            answer: `${ans}時30分`,
            choices: shuffle([`${ans}時30分`, `${ans}時ちょうど`, `${ans + 1}時30分`, `${Math.max(1, ans - 1)}時30分`]),
            hint: "「時間」をたすときは、分の30はそのままで「時」だけたそう！",
            stat: "measure"
          };
        } else {
          const shapes = [
            ["サイコロ", "しかく（立方体）", ["しかく（立方体）", "まる（球）", "さんかく", "えんすい"]],
            ["サッカーボール", "まる（球）", ["まる（球）", "しかく（立方体）", "さんかく", "つつ（円柱）"]],
            ["かんジュース", "つつ（円柱）", ["つつ（円柱）", "まる（球）", "さんかくすい", "しかく（立方体）"]],
            ["さんかくじょうぎ", "さんかく（三角形）", ["さんかく（三角形）", "まる（円）", "しかく（四角形）", "ほし形"]]
          ];
          const [obj, ans, ch] = pickOne(shapes);
          return {
            story: `${interest.character}が ${interest.place}で「${obj}」を見つけました。どの形のなかまかな？`,
            formula: `「${obj}」の形はどれ？`,
            answer: ans,
            choices: shuffle(ch),
            hint: "まわりを見まわして 形の特徴をイメージしてみよう！",
            stat: "measure"
          };
        }
      }
    },
    {
      id: "m_g2_add_sub_3digit", subject: "math", grade: 2, domain: "calculation", icon: "🔢",
      title: "3けたのたし算・ひき算と水のかさ", subtitle: "100のくらい・リットル（L）とデシリットル（dL）", stat: "calc",
      coreConcept: "くらいをそろえて計算し、水のかさは 1L ＝ 10dL で考える",
      getPatterns(interest) {
        return buildTenPatterns({
          coreRule: "100のくらい・10のくらい・1のくらいをたてにそろえる！ 1L ＝ 10dL！",
          formulaText: "1L ＝ 10dL ＝ 1000mL", sampleEq: "240 ＋ 150 ＝ 390 / 2L ＝ 20dL",
          visualMain: svgBlocksAddition(20, 15),
          visualLine: svgNumberLine("0dL", "10dL (1L)", "10dL集まると1Lにレベルアップ！"),
          tableRows: [["1L", "10dL", "1000mL"], ["2L 3dL", "23dL", "2300mL"], ["300＋250", "300と200で500", "550"]],
          rhythmChant: "くらいをそろえて筆算だ！1リットルは10デシリットル！",
          whyReason: "水のかさの「d（デシ）」は10分の1という意味だから、10個集まると1L（リットル）になるんだよ。",
          everydayExample: "牛乳パック1本がちょうど1L（＝10dL＝1000mL）だよ！",
          storyTemplate: it => `${it.character}が${it.item}を150${it.unit}と240${it.unit}あつめたよ！あわせて390${it.unit}！`,
          gameMetaphor: it => `3ケタ計算と水のかさマスター！単位へんかんを使いこなしてレベルアップ！`,
          stepList: ["1のくらい→10のくらい→100のくらいの順に計算する。", "水のかさは「1L＝10dL」を思い出す。", "dLにそろえてからたし算・ひき算しよう！"]
        }, interest);
      },
      generateProblem(interest) {
        const mode = randInt(0, 2);
        if (mode === 0) {
          const a = randInt(12, 48) * 10, b = randInt(11, 45) * 10, ans = a + b;
          return {
            story: `${interest.character}は ${interest.item}を ${a}${interest.unit}、友だちは ${b}${interest.unit} 集めました。あわせて 何${interest.unit}？`,
            formula: `${a} ＋ ${b} ＝ ？`,
            answer: `${ans}`,
            choices: makeNumChoices(ans, "", [-20, -10, 10, 20, 100]),
            hint: "10のくらいどうし・100のくらいどうしをそろえてたそう！",
            stat: "calc"
          };
        } else if (mode === 1) {
          const a = randInt(35, 89) * 10, b = randInt(11, 30) * 10, ans = a - b;
          return {
            story: `${interest.character}のショップに ${a}枚のシールがありました。${b}枚うれると のこりは 何枚？`,
            formula: `${a} － ${b} ＝ ？`,
            answer: `${ans}枚`,
            choices: makeNumChoices(ans, "枚", [-20, -10, 10, 20, 100]),
            hint: "10のまとまりが何こ減るか考えてみよう！",
            stat: "calc"
          };
        } else {
          const l = randInt(1, 5), dl = randInt(1, 9);
          const ans = l * 10 + dl;
          return {
            story: `${interest.character}が バケツに ${l}L ${dl}dL の水を入れました。ぜんぶで 何dL（デシリットル）かな？`,
            formula: `${l}L ${dl}dL ＝ ？ dL`,
            answer: `${ans}dL`,
            choices: makeNumChoices(ans, "dL", [-10, -1, 1, 10, 2]),
            hint: "1L ＝ 10dL だから、Lの数を10倍して dL をたそう！",
            stat: "measure"
          };
        }
      }
    },
    {
      id: "m_g3_decimal_frac", subject: "math", grade: 3, domain: "fraction", icon: "🍰",
      title: "小数（0.1）と分数のきほん", subtitle: "1より小さい数を「10こにわけた1つ分」で表すしくみ", stat: "logic",
      coreConcept: "1を10等分した1つが「0.1（10分の1）」、n等分した1つが「n分の1」",
      getPatterns(interest) {
        return buildTenPatterns({
          coreRule: "0.1が10こ集まると「1」！ 小数点をそろえて計算しよう！",
          formulaText: "0.1 × 10 ＝ 1 / 1/4が3つで 3/4", sampleEq: "0.4 ＋ 0.5 ＝ 0.9 / 2/5 ＋ 1/5 ＝ 3/5",
          visualMain: svgFractionAnim(2, 1, 5),
          visualLine: svgNumberLine("0", "1", "0.1, 0.2, 0.3 ... 0.9, 1.0！"),
          tableRows: [["0.1が7つ", "0.7", "1より0.3小さい"], ["0.6＋0.4", "1.0（＝1）", "10こでくり上がり"], ["2/7＋3/7", "5/7", "分母はそのまま"]],
          rhythmChant: "小数点をたてにそろえる！分数は分母そのまま分子だけたす！",
          whyReason: "「1」にたりないハンパな量も、10こや4こに公平に分ければ数字で表せるんだよ！",
          everydayExample: "1リットルのジュースを10等分したコップ1ぱいが「0.1L」、ピザを4等分した1切れが「1/4」だよ。",
          storyTemplate: it => `${it.character}が0.3Lと0.5Lのジュースをまぜたら、あわせて0.8Lになったよ！`,
          gameMetaphor: it => `ミクロ単位の魔法！1を細かく切りわけて正確にパワーを計算しよう！`,
          stepList: ["小数のたし算・ひき算は「小数点」の位置をそろえる。", "0.1がいくつ分あるかで考える。", "分数は下の数（分母）を変えずに上の数（分子）だけ計算しよう！"]
        }, interest);
      },
      generateProblem(interest) {
        if (Math.random() < 0.55) {
          const a = randInt(2, 9), b = randInt(1, 9);
          const isAdd = Math.random() < 0.6 || a <= b;
          const big = Math.max(a, b), small = Math.min(a, b);
          const val = isAdd ? (a + b) / 10 : (big - small) / 10;
          const ansStr = Number.isInteger(val) ? `${val}` : val.toFixed(1);
          const formula = isAdd ? `${(a / 10).toFixed(1)} ＋ ${(b / 10).toFixed(1)} ＝ ？` : `${(big / 10).toFixed(1)} － ${(small / 10).toFixed(1)} ＝ ？`;
          const cands = [ansStr, (val + 0.1).toFixed(1), (Math.max(0.1, val - 0.1)).toFixed(1), (val + 1).toFixed(1)].map(s => s.endsWith(".0") ? s.slice(0, -2) : s);
          return {
            story: `${interest.character}が ジュースをはかっています。答えは いくつになるかな？`,
            formula,
            answer: ansStr,
            choices: shuffle([...new Set(cands)].length >= 4 ? [...new Set(cands)].slice(0, 4) : [ansStr, "0.2", "1.1", "0.5"].filter((v, i, arr) => arr.indexOf(v) === i).slice(0, 4)),
            hint: "0.1がいくつ分あるか 整数と同じように考えて、あとで小数点をつけよう！",
            stat: "calc"
          };
        } else {
          const den = pickOne([4, 5, 6, 7, 8, 9]);
          const a = randInt(1, den - 2), b = randInt(1, den - a);
          const ans = `${a + b}/${den}`;
          return {
            story: `${interest.character}が ケーキを ${den}等分したうちの ${a}切れと ${b}切れをもらいました。あわせて 全体のどれだけ？`,
            formula: `${a}/${den} ＋ ${b}/${den} ＝ ？`,
            answer: ans,
            choices: shuffle([ans, `${a + b}/${den * 2}`, `${Math.max(1, a + b - 1)}/${den}`, `${a}/${den}`]),
            hint: `分母の ${den} はそのまま！分子（上の数）の ${a} と ${b} をたそう。`,
            stat: "calc"
          };
        }
      }
    },
    {
      id: "m_g4_angle_div", subject: "math", grade: 4, domain: "geometry", icon: "📐",
      title: "角の大きさ（度）と2けたのわり算", subtitle: "直角＝90°・1周＝360° のルールと筆算", stat: "measure",
      coreConcept: "1直角は90°、一直線は180°、1回転は360°！",
      getPatterns(interest) {
        return buildTenPatterns({
          coreRule: "直角＝90°、一直線＝180°、1周＝360°！ 三角形の3つの角の和は180°！",
          formulaText: "一直線(180°) － わかっている角 ＝ 残りの角", sampleEq: "180° － 65° ＝ 115° / 84 ÷ 12 ＝ 7",
          visualMain: svgConceptDiagram("角度の基本", "直角 90°", "×2", "一直線 180°", "1周 360°", "#ff8c24"),
          visualLine: svgNumberLine("0°", "180°(一直線)", "90°が直角！4つで360°！"),
          tableRows: [["1直角", "90°", "三角定規の直角"], ["一直線", "180°", "直角2つ分"], ["1周（1回転）", "360°", "直角4つ分"]],
          rhythmChant: "ちょっかく90、いっちょくせん180、ぐるっと1しゅう360度！",
          whyReason: "円の1周を360等分した1つ分を「1度（1°）」と決めたから、半周が180°、4分の1が90°になるんだよ。",
          everydayExample: "時計の3時の針の角度がちょうど直角（90°）、6時の針の角度が一直線（180°）だよ！",
          storyTemplate: it => `${it.character}が角度レーダーで測定！一直線180°から70°をひくと110°になるよ。`,
          gameMetaphor: it => `レーザー角度を調整せよ！90°・180°・360°の基準を使えば狙い撃ちだ！`,
          stepList: ["一直線の上にある角なら、合計が180°になることを使う。", "180°からわかっている角度をひく。", "わり算は「10のまとまり」で答えの見当（仮の商）をつけよう！"]
        }, interest);
      },
      generateProblem(interest) {
        const mode = randInt(0, 2);
        if (mode === 0) {
          const a = randInt(25, 145);
          const ans = 180 - a;
          return {
            story: `${interest.character}が まっすぐな直線（180°）の上に線を引きました。片方の角が ${a}° のとき、もう片方の角は何度？`,
            formula: `180° － ${a}° ＝ ？`,
            answer: `${ans}°`,
            choices: makeNumChoices(ans, "°", [-20, -10, 10, 20, 5]),
            hint: "一直線の角度は 180° だから、180 からひき算しよう！",
            stat: "measure"
          };
        } else if (mode === 1) {
          const a = randInt(30, 80), b = randInt(30, 80);
          const ans = 180 - a - b;
          return {
            story: `三角形の2つの角が ${a}° と ${b}° です。のこりの1つの角は 何度かな？`,
            formula: `180° － (${a}° ＋ ${b}°) ＝ ？`,
            answer: `${ans}°`,
            choices: makeNumChoices(ans, "°", [-15, -10, 10, 15, 20]),
            hint: "どんな三角形も、3つの角をぜんぶたすと 180° になるよ！",
            stat: "measure"
          };
        } else {
          const divisor = randInt(12, 29), q = randInt(3, 9);
          const dividend = divisor * q;
          return {
            story: `${interest.character}が ${dividend}枚のカードを ${divisor}人に同じ数ずつ分けます。1人分は何枚？`,
            formula: `${dividend} ÷ ${divisor} ＝ ？`,
            answer: `${q}枚`,
            choices: makeNumChoices(q, "枚", [-2, -1, 1, 2, 3]),
            hint: `${divisor} に何をかけたら ${dividend} になるか考えてみよう！`,
            stat: "calc"
          };
        }
      }
    },
    {
      id: "m_g4_decimal_round", subject: "math", grade: 4, domain: "calculation", icon: "🎯",
      title: "がい数（四捨五入）と小数のかけ算", subtitle: "およその数の見つけ方・小数×整数のしくみ", stat: "calc",
      coreConcept: "四捨五入は「0〜4は切りすて、5〜9は切り上げ」！",
      getPatterns(interest) {
        return buildTenPatterns({
          coreRule: "四捨五入は「求める位の1つ右」を見て、0〜4なら切り捨て、5〜9なら切り上げ！",
          formulaText: "0,1,2,3,4 → 捨てる(0) / 5,6,7,8,9 → 上げる(+1)", sampleEq: "3640を上から2けたのがい数 → 3600",
          visualMain: svgNumberLine("3600", "3700", "3640は3600に近い！3650以上は3700！"),
          visualLine: svgConceptDiagram("がい数のルール", "求める位", "の1つ右", "5以上なら+1", "4以下は0にする", "#ff8c24"),
          tableRows: [["2480を百の位まで", "10の位(8)を切り上げ", "2500"], ["1.2 × 4", "12×4=48 → 小数点", "4.8"], ["2.5 × 3", "25×3=75 → 小数点", "7.5"]],
          rhythmChant: "よんいか切りすて！ごいじょう切りあげ！求める位のすぐ右を見よう！",
          whyReason: "大きな数字をざっくりつかむとき、「だいたい何千」というがい数にするとニュースや買い物ですぐ計算できるんだよ。",
          everydayExample: "1980円のおもちゃと2980円のゲームを「だいたい2000円＋3000円＝5000円！」と暗算できるよ！",
          storyTemplate: it => `${it.character}が4280を百の位までのがい数に！10の位の8を切り上げて4300になったよ。`,
          gameMetaphor: it => `ざっくり予測スキル「がい数」を習得！買い物も計算もスピードアップだ！`,
          stepList: ["どの位までのがい数にするか確認する。", "その「1つ右の数字」を見る。", "0〜4ならそのまま0に、5〜9なら求める位に1たそう！"]
        }, interest);
      },
      generateProblem(interest) {
        if (Math.random() < 0.5) {
          const base = randInt(1, 8) * 1000;
          const hundreds = randInt(1, 8) * 100;
          const tens = pickOne([1, 2, 3, 4, 5, 6, 7, 8, 9]) * 10;
          const num = base + hundreds + tens;
          const ans = tens >= 50 ? base + hundreds + 100 : base + hundreds;
          return {
            story: `${interest.character}が「${num}」を四捨五入して「百の位までのがい数」にします。いくつになるかな？`,
            formula: `${num}（百の位までのがい数）＝ ？`,
            answer: `${ans}`,
            choices: makeNumChoices(ans, "", [-200, -100, 100, 200]),
            hint: `百の位の1つ右（10の位の「${tens / 10}」）が 0〜4なら切り捨て、5〜9なら切り上げだよ！`,
            stat: "calc"
          };
        } else {
          const a = randInt(12, 45), b = randInt(2, 8);
          const ansNum = (a * b) / 10;
          const ans = Number.isInteger(ansNum) ? `${ansNum}` : ansNum.toFixed(1);
          const cands = [ans, (ansNum + 0.2).toFixed(1), (Math.max(0.2, ansNum - 0.2)).toFixed(1), `${a * b}`].map(s => s.endsWith(".0") ? s.slice(0, -2) : s);
          return {
            story: `1本 ${(a / 10).toFixed(1)}m のリボンが ${b}本あります。ぜんぶつなぐと 何m？`,
            formula: `${(a / 10).toFixed(1)} × ${b} ＝ ？`,
            answer: `${ans}m`,
            choices: shuffle([...new Set(cands)].slice(0, 4).map(s => `${s}m`)),
            hint: `いったん ${a} × ${b} を計算してから、右から1けた目に小数点をつけよう！`,
            stat: "calc"
          };
        }
      }
    },
    {
      id: "m_g5_avg_volume", subject: "math", grade: 5, domain: "measure", icon: "📦",
      title: "平均と体積（たて×横×高さ）", subtitle: "ならした大きさ（平均）と立体の大きさ（cm³）", stat: "measure",
      coreConcept: "平均 ＝ 合計 ÷ 個数 ／ 直方体の体積 ＝ たて × 横 × 高さ",
      getPatterns(interest) {
        return buildTenPatterns({
          coreRule: "平均＝ぜんぶの合計 ÷ 個数 ／ 体積＝たて × 横 × 高さ",
          formulaText: "体積(cm³) ＝ たて × 横 × 高さ", sampleEq: "(4+6+8)÷3 ＝ 6 / 3×4×5 ＝ 60cm³",
          visualMain: svgConceptDiagram("体積と平均", "たて×横", "×", "高さ", "体積(cm³)", "#ff8c24"),
          visualLine: svgNumberLine("合計を出す", "個数でわる", "凸凹を平らにならす＝平均！"),
          tableRows: [["平均", "合計 ÷ 個数", "ならした値"], ["直方体の体積", "たて×横×高さ", "単位は cm³"], ["1Lの体積", "10×10×10", "1000 cm³"]],
          rhythmChant: "へいきんは ごうけい わる こすう！たいせきは たて よこ たかさ！",
          whyReason: "面積は「たて×横」の2方向だったけれど、立体はそこに「高さ」が加わるから3つをかけるんだよ！",
          everydayExample: "テスト3回の平均点を出したり、ダンボール箱にどれくらい入るかを体積で比べたりできるよ。",
          storyTemplate: it => `${it.character}の宝箱は たて4cm・横5cm・高さ3cm！体積は 4×5×3＝60cm³ だ！`,
          gameMetaphor: it => `3D空間スキャン！たて・よこ・高さをかけ合わせて容積を完全計算！`,
          stepList: ["平均は「まず全部たす」→「個数でわる」。", "体積は「たて × 横 × 高さ」の3つをかける。", "答えの単位（cm³ や 点）も確認しよう！"]
        }, interest);
      },
      generateProblem(interest) {
        if (Math.random() < 0.5) {
          const base = randInt(5, 18);
          const diff = randInt(1, 4);
          const a = base - diff, b = base, c = base + diff;
          return {
            story: `${interest.character}が3回ゲームをして、得点は ${a}点、${b}点、${c}点でした。3回の平均は何点？`,
            formula: `(${a} ＋ ${b} ＋ ${c}) ÷ 3 ＝ ？`,
            answer: `${base}点`,
            choices: makeNumChoices(base, "点", [-2, -1, 1, 2, 3]),
            hint: "3つの点数をぜんぶたしてから、3でわろう！",
            stat: "calc"
          };
        } else {
          const l = randInt(2, 6), w = randInt(2, 6), h = randInt(2, 6);
          const ans = l * w * h;
          return {
            story: `たて ${l}cm、横 ${w}cm、高さ ${h}cm の直方体の箱があります。体積は何cm³？`,
            formula: `${l} × ${w} × ${h} ＝ ？`,
            answer: `${ans}cm³`,
            choices: makeNumChoices(ans, "cm³", [-12, -6, 6, 12, 10]),
            hint: "たて × 横 × 高さ を順番にかけ算しよう！",
            stat: "measure"
          };
        }
      }
    },
    {
      id: "m_g5_ratio_percent", subject: "math", grade: 5, domain: "ratio", icon: "💯",
      title: "割合（百分率％・〇割）と円周", subtitle: "もとにする量×割合・円周＝直径×3.14", stat: "logic",
      coreConcept: "くらべる量 ＝ もとにする量 × 割合 ／ 円周 ＝ 直径 × 3.14",
      getPatterns(interest) {
        return buildTenPatterns({
          coreRule: "20% ＝ 0.2（2割）！ 30%引き ＝ 70%（0.7）で買える！ 円周 ＝ 直径 × 3.14",
          formulaText: "割合 ＝ くらべる量 ÷ もとにする量", sampleEq: "1000円の20% ＝ 200円 / 直径10cmの円周 ＝ 31.4cm",
          visualMain: svgConceptDiagram("割合の公式", "もとにする量", "×", "割合(小数)", "くらべる量", "#ff8c24"),
          visualLine: svgNumberLine("0% (0)", "100% (1.0)", "50%＝0.5（半分）！"),
          tableRows: [["10%", "0.1", "1割"], ["25%", "0.25", "4分の1"], ["50%", "0.5", "半分（5割）"]],
          rhythmChant: "パーセントは100でわって小数に！「〜の何％」はかけ算だ！",
          whyReason: "「もとにする量」を1（100%）と決めることで、値段の違う商品のお得さや打率を同じ基準で比べられるんだよ。",
          everydayExample: "スーパーの「30%引き」シール！1000円なら300円引きで700円になるとすぐわかるよ！",
          storyTemplate: it => `${it.character}が500円のアイテムを20%引きで発見！500×0.8＝400円でゲットしたよ！`,
          gameMetaphor: it => `ショップ割引スキャナー発動！％や割を小数になおせば一発で値段がわかる！`,
          stepList: ["「％」を100でわって小数になおす（例：30%→0.3）。", "「もとにする量 × 割合」を計算する。", "円周は「半径ではなく直径 × 3.14」なので注意！"]
        }, interest);
      },
      generateProblem(interest) {
        if (Math.random() < 0.65) {
          const base = randInt(2, 10) * 100;
          const pct = pickOne([10, 20, 30, 40, 50, 60, 80]);
          const ans = (base * pct) / 100;
          return {
            story: `${base}円のアイテムの ${pct}%（${pct / 10}割）は いくらになるかな？`,
            formula: `${base} × ${(pct / 100).toFixed(1)} ＝ ？`,
            answer: `${ans}円`,
            choices: makeNumChoices(ans, "円", [-100, -50, 50, 100, 200]),
            hint: `${pct}% は小数にすると ${(pct / 100).toFixed(1)} だよ！もとの値段にかけよう。`,
            stat: "calc"
          };
        } else {
          const d = pickOne([2, 4, 5, 10, 20]);
          const ans = Number((d * 3.14).toFixed(2));
          return {
            story: `直径が ${d}cm の丸いお皿があります。まわりの長さ（円周）は何cm？（円周率は3.14）`,
            formula: `${d} × 3.14 ＝ ？`,
            answer: `${ans}cm`,
            choices: shuffle([`${ans}cm`, `${Number((d * 2 * 3.14).toFixed(2))}cm`, `${Number(((d / 2) * 3.14).toFixed(2))}cm`, `${Number((ans + 3.14).toFixed(2))}cm`]),
            hint: "円周 ＝ 直径 × 3.14 だよ！",
            stat: "measure"
          };
        }
      }
    },
    {
      id: "m_g6_frac_mul_div", subject: "math", grade: 6, domain: "fraction", icon: "✖️",
      title: "分数のかけ算・わり算", subtitle: "分母どうし・分子どうし／わり算はひっくり返してかける！", stat: "calc",
      coreConcept: "分数×分数はそのまま上下をかける／分数÷分数は「逆数」をかける",
      getPatterns(interest) {
        return buildTenPatterns({
          coreRule: "かけ算は「分母×分母、分子×分子」！ わり算は「わる数をひっくり返してかけ算」！",
          formulaText: "a/b ÷ c/d ＝ a/b × d/c", sampleEq: "2/3 × 4/5 ＝ 8/15 / 3/4 ÷ 2/5 ＝ 15/8",
          visualMain: svgFractionAnim(2, 3, 5),
          visualLine: svgConceptDiagram("分数のわり算", "わる分数 (c/d)", "ひっくり返す", "逆数 (d/c)", "かけ算に変身！", "#ff8c24"),
          tableRows: [["2/3 × 4/5", "2×4 / 3×5", "8/15"], ["1/2 ÷ 1/4", "1/2 × 4/1", "2"], ["約分のコツ", "かける前に斜めで割る", "計算がラク！"]],
          rhythmChant: "かけ算そのまま上下をかける！わり算ひっくり返してかける！",
          whyReason: "「1/4でわる」ということは「1を4等分したものがいくつ入るか」を数えることだから、4倍する（逆数をかける）のと同じになるんだよ！",
          everydayExample: "1/2リットルの水を 1/4リットルずつのコップに分けると、1/2 ÷ 1/4 ＝ 2はい分になるよ。",
          storyTemplate: it => `${it.character}が2/3 × 4/5を計算！上どうし・下どうしをかけて8/15になったよ。`,
          gameMetaphor: it => `分数反転マジック！わり算の後ろをクルッとひっくり返せばかけ算に変わるぞ！`,
          stepList: ["わり算なら、後ろの分数の分母と分子をひっくり返す（逆数）。", "分子どうし・分母どうしをかける。", "同じ数でわれるなら「約分」しよう！"]
        }, interest);
      },
      generateProblem(interest) {
        const gcd = (x, y) => (y === 0 ? x : gcd(y, x % y));
        const a = pickOne([1, 2, 3, 4]), b = pickOne([3, 5, 7]);
        const c = pickOne([1, 2, 3]), d = pickOne([4, 5, 7]);
        if (Math.random() < 0.5) {
          const num = a * c, den = b * d, g = gcd(num, den);
          const ans = den / g === 1 ? `${num / g}` : `${num / g}/${den / g}`;
          const wrong1 = `${num + 1}/${den}`;
          const wrong2 = `${num}/${den + 1}`;
          const wrong3 = `${a * d}/${b * c}`;
          return {
            story: `${interest.character}が分数の計算に挑戦！ 答えをいちばん簡単な分数で表すと？`,
            formula: `${a}/${b} × ${c}/${d} ＝ ？`,
            answer: ans,
            choices: shuffle([...new Set([ans, wrong1, wrong2, wrong3])].slice(0, 4)),
            hint: "分母どうし・分子どうしをかけて、約分できれば約分しよう！",
            stat: "calc"
          };
        } else {
          const num = a * d, den = b * c, g = gcd(num, den);
          const ans = den / g === 1 ? `${num / g}` : `${num / g}/${den / g}`;
          const wrong1 = `${a * c}/${b * d}`;
          const wrong2 = `${num + 1}/${den}`;
          const wrong3 = `${num}/${den + 2}`;
          return {
            story: `${interest.character}が分数のわり算に挑戦！ ひっくり返して計算すると？`,
            formula: `${a}/${b} ÷ ${c}/${d} ＝ ？`,
            answer: ans,
            choices: shuffle([...new Set([ans, wrong1, wrong2, wrong3])].slice(0, 4)),
            hint: `÷ ${c}/${d} は × ${d}/${c} と同じだよ！`,
            stat: "calc"
          };
        }
      }
    },
    {
      id: "m_g6_circle_ratio", subject: "math", grade: 6, domain: "geometry", icon: "⭕",
      title: "円の面積と比例・反比例", subtitle: "半径×半径×3.14 と「ともなって変わる2つの量」", stat: "measure",
      coreConcept: "円の面積 ＝ 半径 × 半径 × 3.14 ／ 比例は y ＝ 決まった数 × x",
      getPatterns(interest) {
        return buildTenPatterns({
          coreRule: "円の面積 ＝ 半径 × 半径 × 3.14！（直径ではなく「半径」を2回かける！）",
          formulaText: "円の面積 ＝ 半径 × 半径 × 3.14", sampleEq: "半径10cmの円の面積 ＝ 10×10×3.14 ＝ 314cm²",
          visualMain: svgAreaGridAnim(10, 10),
          visualLine: svgConceptDiagram("比例のしくみ", "xが2倍,3倍", "→", "yも2倍,3倍", "y ＝ a × x", "#ff8c24"),
          tableRows: [["半径2cmの円", "2×2×3.14", "12.56 cm²"], ["半径5cmの円", "5×5×3.14", "78.5 cm²"], ["比例 (y=3x)", "x=4のとき", "y=12"]],
          rhythmChant: "えん の めんせき はんけい かける はんけい かける さんてんいちよん！",
          whyReason: "円を細かくピザのように切って交互に並べると、たてが「半径」、横が「円周の半分（半径×3.14）」の長方形になるからだよ！",
          everydayExample: "Mサイズのピザ（直径20cm→半径10cm）とLサイズ（直径30cm→半径15cm）は、面積が2倍以上ちがうんだよ！",
          storyTemplate: it => `${it.character}が半径10cmの魔法陣を計算！10×10×3.14＝314cm² だ！`,
          gameMetaphor: it => `魔法陣の面積計算！半径の2乗に3.14をかけてエリアの広さを割り出せ！`,
          stepList: ["直径が書かれていたら、まず半分にして「半径」を出す。", "半径 × 半径 を先に計算する。", "最後に × 3.14 をかけよう！"]
        }, interest);
      },
      generateProblem(interest) {
        if (Math.random() < 0.55) {
          const r = pickOne([2, 3, 4, 5, 10]);
          const ans = Number((r * r * 3.14).toFixed(2));
          return {
            story: `半径が ${r}cm の丸いマットがあります。面積は何cm²？（円周率は3.14）`,
            formula: `${r} × ${r} × 3.14 ＝ ？`,
            answer: `${ans}cm²`,
            choices: shuffle([`${ans}cm²`, `${Number((r * 2 * 3.14).toFixed(2))}cm²`, `${Number((r * 3.14).toFixed(2))}cm²`, `${Number((ans + 3.14).toFixed(2))}cm²`]),
            hint: "半径 × 半径 × 3.14 だよ！直径とまちがえないでね。",
            stat: "measure"
          };
        } else {
          const k = randInt(3, 9), x = randInt(4, 12), ans = k * x;
          return {
            story: `1分間に ${k}L ずつ水が出るじゃ口があります（比例）。${x}分間出しつづけると、何L たまるかな？`,
            formula: `y ＝ ${k} × ${x} ＝ ？`,
            answer: `${ans}L`,
            choices: makeNumChoices(ans, "L", [-k, -2, 2, k]),
            hint: `1分あたり ${k}L だから、${k} × ${x} で求められるよ！`,
            stat: "logic"
          };
        }
      }
    },

    // ==================== 2. 国語（JAPANESE） ====================
    {
      id: "jp_g1_subject", subject: "japanese", grade: 1, domain: "grammar", icon: "📝",
      title: "主語（だれが）と述語（どうする）", subtitle: "文のいちばん大事な「ほねぐみ」を見つけるしくみ", stat: "logic",
      coreConcept: "どんな長い文でも「だれが（主語）＋ どうする（述語）」のペアでできている",
      getPatterns(interest) {
        return buildTenPatterns({
          coreRule: "「なにが・だれが」が主語、「どうする・どんなだ」が述語！",
          formulaText: "主語（〜は／〜が） ＋ 述語（文のおわり）", sampleEq: "いぬが（主語） はしる（述語）",
          visualMain: svgConceptDiagram("文のほねぐみ", "主語(だれが)", "＋", "述語(どうする)", "1つの文！", "#ff5c8a"),
          visualLine: svgNumberLine("だれが(頭)", "どうする(しっぽ)", "主語と述語は文の頭としっぽでペア！"),
          tableRows: [["いぬが はしる", "いぬが＝主語", "はしる＝述語"], ["花が きれい だ", "花が＝主語", "きれいだ＝述語"], ["ぼくは 食べる", "ぼくは＝主語", "食べる＝述語"]],
          rhythmChant: "しゅごは「だれが・なにが」！じゅつごは文のおわり「どうする」！",
          whyReason: "長い文を読むときに、まず「だれが＋どうした」の2つだけ抜き出すと、話の意味が一瞬でわかるようになるんだよ。",
          everydayExample: "「きのう公園で赤いぼうしのぼくが大きな声でわらった」→ ほねぐみは「ぼくが わらった」だけ！",
          storyTemplate: it => `${it.character}が${it.place}でジャンプしたよ！主語は「${it.character}が」、述語は「ジャンプした」だね。`,
          gameMetaphor: it => `文章スキャナー発動！「主語＋述語」のコアを抜き出せば、どんな長い呪文も解読できるぞ！`,
          stepList: ["まず文のいちばん終わり（述語：どうする）を見つける。", "「だれが（なにが）そうするの？」とたずねる。", "その答え（〜は／〜が）が主語だよ！"]
        }, interest);
      },
      generateProblem: makeQuizGenerator([
        {
          story: "つぎの文の「主語（だれが・なにが）」はどれかな？\n『きのう {char}が {place}で 元気に はしった。』",
          formula: "この文の「主語」は？", answer: "{char}が",
          choices: ["{char}が", "はしった", "きのう", "元気に"],
          hint: "「はしった」のはだれかな？「〜が」がつく言葉を探そう！"
        },
        {
          story: "つぎの文の「述語（どうする・どんなだ）」はどれかな？\n『あおい 空に しろい 雲が うかぶ。』",
          formula: "この文の「述語」は？", answer: "うかぶ",
          choices: ["うかぶ", "雲が", "あおい", "しろい"],
          hint: "文のいちばん終わりにあって、「どうする」を表す言葉だよ！"
        }
      ].map(q => ({
        ...q,
        // placeholder handled in wrapper
      })), "logic")
    },
    {
      id: "jp_g3_kanji", subject: "japanese", grade: 3, domain: "kanji", icon: "✍️",
      title: "漢字のなりたちと部首のヒミツ", subtitle: "絵からできた漢字（象形）と、パーツの組み合わせ（会意・形声）", stat: "logic",
      coreConcept: "漢字は暗記じゃなくて「絵」と「意味パーツ（部首）」の合体パズル！",
      getPatterns(interest) {
        return buildTenPatterns({
          coreRule: "「休」は「人(亻)＋木」＝人が木のそばで休む！部首を見れば意味がわかる！",
          formulaText: "意味のパーツ（部首） ＋ 音や形のパーツ ＝ 漢字", sampleEq: "さんずい(氵)＝水に関係（海・泳・池）",
          visualMain: svgKanjiCombineAnim(),
          visualLine: svgNumberLine("ものの絵", "いまの漢字", "山・川・木 → 線のイラストから変身！"),
          tableRows: [["氵(さんずい)", "水に関係する", "海・川・泳・池"], ["木(きへん)", "木に関係する", "林・森・村・机"], ["亻(にんべん)", "人に関係する", "休・体・作・住"]],
          rhythmChant: "さんずいは水！きへんは木！にんべんは人のしるしだよ！",
          whyReason: "漢字はただの線の集まりじゃなくて「意味のアイコン」の組み合わせ。部首を知っていれば、初めて見る漢字も意味を推理できるよ！",
          everydayExample: "「海」「池」「泳」「波」にはぜんぶ左に「氵（さんずい）」がついているね。水に関係する仲間だからだよ！",
          storyTemplate: it => `${it.character}が漢字の暗号を解読！「人＋木＝休」みたいに絵にしてみよう。`,
          gameMetaphor: it => `漢字クラフト！パーツ（部首）を合体させると新しい漢字アイテムが完成するぞ！`,
          stepList: ["漢字を「左と右」または「上と下」のパーツにわける。", "部首（さんずい＝水など）から意味をイメージする。", "パーツの意味をストーリーにして覚えよう！"]
        }, interest);
      },
      generateProblem: makeQuizGenerator([
        {
          story: "{char}が漢字の部首を調べています。「海・池・泳・波」に共通する部首「氵（さんずい）」は、何に関係する意味かな？",
          formula: "「氵（さんずい）」が表す意味は？", answer: "水（みず）",
          choices: ["水（みず）", "火（ひ）", "木（き）", "人（ひと）"],
          hint: "海も池も泳ぐのも、ぜんぶアレに関係しているよ！"
        },
        {
          story: "「人（亻）」と「木」が合体してできた漢字『休』は、どんな様子から生まれたかな？",
          formula: "「休」のなりたちは？", answer: "人が木のそばで休んでいる様子",
          choices: ["人が木のそばで休んでいる様子", "木を切っている様子", "人が木にのぼる様子", "木が水を飲む様子"],
          hint: "暑い日に木のかげでひと休みするイメージだよ！"
        }
      ], "logic")
    },
    {
      id: "jp_g4_connect", subject: "japanese", grade: 4, domain: "grammar", icon: "🔗",
      title: "つなぎ言葉（接続語）とことわざ", subtitle: "「だから」「しかし」「たとえば」で文章の流れが見える！", stat: "logic",
      coreConcept: "接続語は「つぎにどんな話が来るか」を教えてくれる道路標識！",
      getPatterns(interest) {
        return buildTenPatterns({
          coreRule: "「だから」＝理由→結果、「しかし」＝逆の展開、「たとえば」＝具体例！",
          formulaText: "前の文 ＋ 接続語（標識） ＋ 後ろの文", sampleEq: "雨がふった。だから、かさをさした。",
          visualMain: svgConceptDiagram("接続語の標識", "雨がふった", "だから(順接)", "かさをさす", "流れがわかる！", "#ff5c8a"),
          visualLine: svgNumberLine("前の文", "後ろの文", "しかし ＝ Uターン（逆の話になるよ！）"),
          tableRows: [["だから", "理由 → 結果", "まっすぐ進む"], ["しかし", "予想と反対", "Uターンする"], ["たとえば", "わかりやすい例", "ズームイン"]],
          rhythmChant: "だからはまっすぐ！しかしは逆転Uターン！たとえば具体例！",
          whyReason: "接続語に印をつけるだけで、長い国語の説明文も「あ、ここから逆の意見だな」と地図みたいに読めるようになるんだよ。",
          everydayExample: "「ねむい。しかし、ゲームがしたい！」←「しかし」があるから反対の気持ちが来るとすぐわかるね！",
          storyTemplate: it => `${it.character}は${it.snack}が食べたかった。しかし、売り切れだった！逆転の「しかし」だね。`,
          gameMetaphor: it => `文章のナビ標識を読みとれ！「しかし」が出たら急カーブ注意だ！`,
          stepList: ["前の文と後ろの文が「同じ向き」か「逆向き」か見る。", "理由→結果なら「だから」。", "予想と反対なら「しかし・けれども」を選ぼう！"]
        }, interest);
      },
      generateProblem: makeQuizGenerator([
        {
          story: "（　）に入るぴったりなつなぎ言葉はどれかな？\n『雨が 強く ふってきた。（　）、遠足は 中止になった。』",
          formula: "理由 → 結果 をつなぐ言葉は？", answer: "だから",
          choices: ["だから", "しかし", "たとえば", "または"],
          hint: "雨がふったことが「理由」で、中止になったのが「結果」だよ！"
        },
        {
          story: "（　）に入るぴったりなつなぎ言葉はどれかな？\n『{char}は とても つかれていた。（　）、最後まで 走りきった。』",
          formula: "反対（逆転）をつなぐ言葉は？", answer: "しかし",
          choices: ["しかし", "だから", "つまり", "そして"],
          hint: "つかれていたのに走りきった！予想と反対の展開だよ。"
        },
        {
          story: "ことわざクイズ！「さるも木から落ちる」はどんな意味かな？",
          formula: "「さるも木から落ちる」の意味は？", answer: "どんな名人でも失敗することがある",
          choices: ["どんな名人でも失敗することがある", "さるは木登りが下手だ", "高い所には登ってはいけない", "あわてると転ぶ"],
          hint: "木登りが大得意なさるでさえ、たまにはミスをするという意味だよ！"
        }
      ], "logic")
    },
    {
      id: "jp_g6_keigo_jukugo", subject: "japanese", grade: 6, domain: "vocab", icon: "🗣️",
      title: "敬語と熟語の組み立て", subtitle: "丁寧語・尊敬語・謙譲語のちがい／反対の意味の熟語", stat: "logic",
      coreConcept: "敬語は「だれを高めるか」で3種類。熟語は漢字どうしの関係でわかれる",
      getPatterns(interest) {
        return buildTenPatterns({
          coreRule: "相手を高める＝尊敬語（いらっしゃる）、自分を低くする＝謙譲語（まいる）、ていねい＝丁寧語（です・ます）",
          formulaText: "相手アップ＝尊敬語 ／ 自分ダウン＝謙譲語", sampleEq: "先生がいらっしゃる（尊敬）／ わたしがうかがう（謙譲）",
          visualMain: svgConceptDiagram("敬語の3タイプ", "相手を上げる", "⬆", "尊敬語", "いらっしゃる", "#ff5c8a"),
          visualLine: svgNumberLine("自分(謙譲語)", "相手(尊敬語)", "自分が下がる(まいる) / 相手が上がる(いらっしゃる)"),
          tableRows: [["丁寧語", "です・ます・ございます", "ていねいに話す"], ["尊敬語", "いらっしゃる・おっしゃる", "相手の行動に使う"], ["反対の熟語", "上下・大小・勝敗", "逆の意味のペア"]],
          rhythmChant: "相手を上げるそんけい語！自分をさげるけんじょう語！です・ますていねい語！",
          whyReason: "「先生、わたしがまいります（謙譲語）」と「先生がご来校されます（尊敬語）」のように、主語が「相手」か「自分」かを見れば一発で区別できるよ！",
          everydayExample: "お客さんに「こちらへどうぞお座りください（尊敬）」、自分が「お持ちします（謙譲）」と使うよ。",
          storyTemplate: it => `${it.character}が王さまにインタビュー！王さまの動きには「尊敬語」を使おう。`,
          gameMetaphor: it => `ことばの礼儀スキル！主語が「相手」ならアップ呪文（尊敬語）、「自分」ならダウン呪文（謙譲語）だ！`,
          stepList: ["「です・ます」がつく基本は丁寧語。", "行動しているのが「目上の相手」なら尊敬語。", "行動しているのが「自分」で相手を立てるなら謙譲語！"]
        }, interest);
      },
      generateProblem: makeQuizGenerator([
        {
          story: "「先生がいらっしゃる」のように、目上の相手の行動を高めて表す敬語を何というかな？",
          formula: "相手の行動を高める敬語は？", answer: "尊敬語（そんけいご）",
          choices: ["尊敬語（そんけいご）", "謙譲語（けんじょうご）", "丁寧語（ていねいご）", "流行語"],
          hint: "相手を「尊敬」して高く表す言葉だよ！"
        },
        {
          story: "「勝敗（しょうはい）」や「売買（ばいばい）」のように、反対の意味の漢字が組み合わさった熟語はどれかな？",
          formula: "反対の意味の漢字のペアは？", answer: "高低（こうてい）",
          choices: ["高低（こうてい）", "岩石（がんせき）", "読書（どくしょ）", "頭痛（ずつう）"],
          hint: "「高い」と「低い」みたいに逆の意味になっているものを探そう！"
        }
      ], "logic")
    },

    // ==================== 3. 理科（SCIENCE） ====================
    {
      id: "s_g3_plant_insect", subject: "science", grade: 3, domain: "life", icon: "🦋",
      title: "植物のつくりと昆虫のからだ", subtitle: "根・くき・葉のはたらき／昆虫の足は「胸から6本」", stat: "logic",
      coreConcept: "昆虫のからだは「頭・胸・腹」の3つに分かれ、足は胸から6本",
      getPatterns(interest) {
        return buildTenPatterns({
          coreRule: "昆虫は「あたま・むね・はら」の3パーツ。足はぜんぶ「むね」から6本！",
          formulaText: "昆虫 ＝ 頭 ＋ 胸（足6本・羽） ＋ 腹", sampleEq: "カブトムシ・チョウ＝昆虫（クモは足8本でちがう）",
          visualMain: svgConceptDiagram("昆虫の3パーツ", "あたま", "＋", "むね(足6本)", "はら", "#16b889"),
          visualLine: svgNumberLine("たまご", "成虫", "よう虫 → さなぎ → 成虫（完全変態）"),
          tableRows: [["チョウ", "たまご→よう虫→さなぎ→成虫", "足6本・昆虫"], ["バッタ", "さなぎにならない", "足6本・昆虫"], ["クモ", "足8本", "昆虫じゃない"]],
          rhythmChant: "こんちゅうは あたま・むね・はら！ あし6ぽんは ぜんぶ「むね」！",
          whyReason: "むねの中には足や羽を動かす強い筋肉がぎっしりつまっているから、足も羽も全部「むね」についているんだよ。",
          everydayExample: "アリは足6本で昆虫だけど、ダンゴムシは足14本、クモは足8本だから昆虫の仲間じゃないよ！",
          storyTemplate: it => `${it.character}が${it.place}で虫を観察！足が6本で胸から生えているかチェックしよう。`,
          gameMetaphor: it => `虫図鑑コンプリート作戦！「頭・胸・腹＋足6本」の条件をみたす昆虫モンスターを探せ！`,
          stepList: ["からだが「頭・胸・腹」の3つに分かれているか見る。", "足が6本あるか数える。", "足がぜんぶ「胸」から出ているか確かめる！"]
        }, interest);
      },
      generateProblem: makeQuizGenerator([
        {
          story: "{char}が公園で昆虫を観察しています。昆虫の6本の足は、からだのどこから生えているかな？",
          formula: "昆虫の足が生えている場所は？", answer: "むね（胸）",
          choices: ["むね（胸）", "あたま（頭）", "はら（腹）", "しっぽ"],
          hint: "足や羽をうごかす強い筋肉があつまっている真ん中のパーツだよ！"
        },
        {
          story: "{char}が虫カードを集めています。つぎの中で「昆虫」ではない生き物はどれかな？",
          formula: "昆虫ではないものはどれ？", answer: "クモ（足が8本）",
          choices: ["クモ（足が8本）", "カブトムシ", "モンシロチョウ", "トノサマバッタ"],
          hint: "昆虫は足が6本だよ。8本ある生き物を探そう！"
        }
      ], "logic")
    },
    {
      id: "s_g3_circuit", subject: "science", grade: 3, domain: "energy", icon: "💡",
      title: "電気の通り道（回路）とじしゃく", subtitle: "＋極から−極へ輪になると光る／鉄を引きつけるじしゃく", stat: "logic",
      coreConcept: "電気は＋極から−極まで「1つの輪（回路）」でつながると流れる",
      getPatterns(interest) {
        return buildTenPatterns({
          coreRule: "電池の＋極と−極が、電気を通す金属で1つの輪になると豆電球が光る",
          formulaText: "回路（輪っか）完成 ＝ 電気が流れてピカッ！", sampleEq: "鉄＝電気○・じしゃく○ ／ アルミ＝電気○・じしゃく×",
          visualMain: svgCircuit(),
          visualLine: svgNumberLine("＋極", "−極", "導線 → 豆電球 → 導線（1つの輪）"),
          tableRows: [["鉄のくぎ", "電気○・じしゃく○", "どっちもOK"], ["アルミ缶", "電気○・じしゃく×", "電気だけ通す"], ["プラスチック", "電気×・じしゃく×", "通さない"]],
          rhythmChant: "でんきは輪っかでピカッと光る！じしゃくにつくのは「鉄」だけだ！",
          whyReason: "電気のつぶ（電子）はグルグルまわる道がつながっていないと進めないんだ。",
          everydayExample: "部屋のスイッチを「切」にすると、電線の輪っかが少しだけ切れて電気が止まるしくみだよ！",
          storyTemplate: it => `${it.character}の${it.place}でライトをつけよう！電池と豆電球を1つの輪につなぐと光るよ。`,
          gameMetaphor: it => `エネルギー回路をつなげ！＋から−まで道がつながった瞬間、ライトが発動するぞ！`,
          stepList: ["電池の＋極と−極の両方に導線をつなぐ。", "豆電球の横と底の金属につなぐ。", "すき間なく1つの輪になったらピカッと光る！"]
        }, interest);
      },
      generateProblem: makeQuizGenerator([
        {
          story: "{char}がじしゃくの実験をしています。じしゃくにピッタリくっつく金属はどれかな？",
          formula: "じしゃくにつくものは？", answer: "鉄（てつ）のクリップ",
          choices: ["鉄（てつ）のクリップ", "1円玉（アルミニウム）", "プラスチックの定規", "木のわりばし"],
          hint: "電気は通しても、じしゃくにつかない金属（アルミなど）があるよ。つくのは鉄！"
        },
        {
          story: "じしゃくのN極とS極を近づけると、どうなるかな？",
          formula: "N極 と S極 を近づけると？", answer: "引きつけあう",
          choices: ["引きつけあう", "しりぞけあう", "何も起きない", "あたたかくなる"],
          hint: "ちがう極どうし（NとS）は仲良し！同じ極どうしは反発するよ。"
        }
      ], "logic")
    },
    {
      id: "s_g4_air_heat", subject: "science", grade: 4, domain: "matter", icon: "🔥",
      title: "空気・水の性質とものの温まり方", subtitle: "空気は縮む・水は縮まない／金属・水・空気の熱の伝わり方", stat: "measure",
      coreConcept: "空気はおすと縮み、あたためると体積が大きくなる（水は縮みにくい）",
      getPatterns(interest) {
        return buildTenPatterns({
          coreRule: "金属は「熱した所からじゅん番に」、水や空気は「あたたまったものが上へ」動く！",
          formulaText: "金属＝伝導 ／ 水・空気＝対流（上へ移動）", sampleEq: "空気でっぽう＝縮んだ空気がもとにもどる力",
          visualMain: svgConvectionAnim(),
          visualLine: svgNumberLine("冷たい(下)", "あたたかい(上)", "あたたかい水や空気は軽くなって上へ！"),
          tableRows: [["閉じこめた空気", "おすと縮む", "手ごたえ大"], ["閉じこめた水", "おしても縮まない", "体積かわらない"], ["水・空気の熱", "下から温めると上へ", "全体が温まる"]],
          rhythmChant: "金属はとなりへじゅん番！水と空気はあったまると上へのぼる！",
          whyReason: "水や空気は温まるとふくらんで少し軽くなるから、上へ浮かび上がって冷たいのと入れかわるんだよ！",
          everydayExample: "お風呂をわかすと上の方があつくて下の方がつめたいことがあるよね。あたたかいお湯が上に集まるからだよ！",
          storyTemplate: it => `${it.character}が空気でっぽうで遊んだよ。空気をギュッと縮めるとポンッと飛び出すね！`,
          gameMetaphor: it => `熱エネルギーの移動ルールを見ぬけ！金属はドミノ倒し、水と空気は上昇気流だ！`,
          stepList: ["空気はおすと縮むが、水はほぼ縮まないことを覚える。", "金属は熱した点からとなりに伝わる。", "水と空気は温まると上へ動いて全体が温まる！"]
        }, interest);
      },
      generateProblem: makeQuizGenerator([
        {
          story: "{char}が注射器に「空気」と「水」を閉じこめて押しました。押すと体積が縮むのはどっち？",
          formula: "押すと体積が縮むのは？", answer: "空気",
          choices: ["空気", "水", "どちらも縮まない", "どちらも半分になる"],
          hint: "空気でっぽうがポンッと飛ぶのは、空気がギュッと縮むからだよ！"
        },
        {
          story: "ビーカーに入れた水を下から温めると、温まった水はまずどちらへ動くかな？",
          formula: "温まった水や空気の動きは？", answer: "上へ動く",
          choices: ["上へ動く", "下へしずむ", "まったく動かない", "横だけに動く"],
          hint: "お風呂の上の方があつくなりやすいのを思い出してみよう！"
        }
      ], "measure")
    },
    {
      id: "s_g5_dissolve_pendulum", subject: "science", grade: 5, domain: "matter", icon: "🧪",
      title: "もののとけ方・ふりこ・天気の変化", subtitle: "重さは変わらない／ふりこの1往復は「長さ」だけで決まる！", stat: "logic",
      coreConcept: "ふりこの1往復の時間は、おもりの重さではなく「ひもの長さ」で決まる",
      getPatterns(interest) {
        return buildTenPatterns({
          coreRule: "水に塩がとけて見えなくなっても全体の重さは変わらない！ふりこは長さで決まる！",
          formulaText: "とけた後 ＝ 水＋塩 ／ ふりこ＝長さだけ", sampleEq: "水100g ＋ 塩10g ＝ 110g",
          visualMain: svgPendulumAnim(),
          visualLine: svgNumberLine("西の空", "東の空", "日本の天気はだいたい西から東へ動く！"),
          tableRows: [["食塩水", "とけても透明", "重さはたし算"], ["ふりこの長さ", "長くするとゆっくり", "時間に影響○"], ["ふりこの重さ", "重くしても同じ", "時間に影響×"]],
          rhythmChant: "ふりこを決めるは「ひもの長さ」！重さもふれはばも関係ない！",
          whyReason: "重いおもりは強く引かれるけど動きにくくもあるから、ちょうど打ち消し合って「長さ」だけで決まるんだよ。",
          everydayExample: "公園の長いブランコはゆったり、短いブランコは速く揺れるよね。大人が乗っても子どもが乗っても1往復の時間はほぼ同じ！",
          storyTemplate: it => `${it.character}が${it.place}の大きなブランコで実験！おもりの重さを変えても1往復の時間は同じだったよ。`,
          gameMetaphor: it => `ふりこ時計のなぞを解け！スピードを変えたいなら「ひもの長さ」だけを調整せよ！`,
          stepList: ["食塩が水に溶けても重さは減らない（たし算）。", "ふりこの1往復を変えるのは「ふりこの長さ」だけ。", "日本の雲や天気は「西から東」へ動く！"]
        }, interest);
      },
      generateProblem: makeQuizGenerator([
        {
          story: "{char}が100gの水に15gの食塩を完全にとかしました。できた食塩水の重さは何gかな？",
          formula: "水100g ＋ 食塩15g ＝ ？g", answer: "115g",
          choices: ["115g", "100g", "85g", "130g"],
          hint: "見えなくなっても食塩は水の中にあるよ！そのまま足し算しよう。"
        },
        {
          story: "ふりこが1往復する時間を変えることができるのは、次のうちどれかな？",
          formula: "ふりこの1往復の時間を変えるのは？", answer: "ふりこの長さ",
          choices: ["ふりこの長さ", "おもりの重さ", "ふれはば（角度）", "おもりの色"],
          hint: "公園の長いブランコと短いブランコをくらべてみよう！"
        }
      ], "logic")
    },
    {
      id: "s_g6_lever_burn", subject: "science", grade: 6, domain: "energy", icon: "⚖️",
      title: "てこのはたらき・燃え方・水溶液", subtitle: "支点・力点・作用点／酸素と二酸化炭素", stat: "logic",
      coreConcept: "てこは「支点から力点が遠いほど」小さな力で重いものを持ち上げられる",
      getPatterns(interest) {
        return buildTenPatterns({
          coreRule: "てこの3点（支点・力点・作用点）。支点から力点を遠くすると小さな力で動く！",
          formulaText: "左の(重さ×距離) ＝ 右の(重さ×距離)", sampleEq: "燃える＝酸素がつかわれ、二酸化炭素ができる",
          visualMain: svgLever(),
          visualLine: svgNumberLine("酸性(赤)", "中性(緑)", "アルカリ性(青) ← リトマス紙の色"),
          tableRows: [["力点を遠く", "てこの原理", "小さい力でOK"], ["酸素", "ものを燃やす", "火が激しくなる"], ["二酸化炭素", "石灰水を白くにごらせる", "燃えたあと増える"]],
          rhythmChant: "してん・りきてん・さようてん！力点が遠いほどラクラク持ち上がる！",
          whyReason: "支点から遠い場所を押すと、手を動かす距離は長くなるかわりに、必要な力がグッと小さくなるんだよ。",
          everydayExample: "ハサミで硬いものを切るとき、刃の奥（支点に近い所）ではさむと簡単に切れるよね！",
          storyTemplate: it => `${it.character}が重い岩を棒で持ち上げるよ！支点から遠い端っこを押すと軽々うごいた！`,
          gameMetaphor: it => `てこスキル発動！「重さ×きょり」をつり合わせれば、どんな巨大な扉も開けられるぞ！`,
          stepList: ["支点・力点・作用点を見つける。", "力点を支点から遠くすると小さな力で動く！", "燃えたあとに石灰水を白くにごらせる気体は二酸化炭素。"]
        }, interest);
      },
      generateProblem: makeQuizGenerator([
        {
          story: "{char}がてこを使って重い荷物を持ち上げます。より小さな力で持ち上げるコツは？",
          formula: "小さな力で持ち上げるコツは？", answer: "力点を支点から遠くする",
          choices: ["力点を支点から遠くする", "力点を支点に近づける", "作用点を支点から遠くする", "棒を短くする"],
          hint: "長い棒のはしっこを押すほどラクに動くよ！"
        },
        {
          story: "ろうそくが燃えたあとのびんに「石灰水」を入れて振ると白くにごりました。できた気体は？",
          formula: "石灰水を白くにごらせる気体は？", answer: "二酸化炭素",
          choices: ["二酸化炭素", "酸素", "ちっ素", "水素"],
          hint: "私たちが息をはくときにも出てくる気体だよ！"
        }
      ], "logic")
    },

    // ==================== 4. 社会（SOCIAL） ====================
    {
      id: "soc_g3_map", subject: "social", grade: 3, domain: "community", icon: "🧭",
      title: "地図記号・方位とくらしを守る仕事", subtitle: "東西南北と地図記号の意味／消防・警察のしくみ", stat: "measure",
      coreConcept: "地図は原則「上が北」。地図記号は建物や場所の形から作られている",
      getPatterns(interest) {
        return buildTenPatterns({
          coreRule: "地図記号は丸暗記じゃない！実際の形やマークから作られたイラストだよ",
          formulaText: "上が北・下が南・右が東・左が西", sampleEq: "〒＝郵便局 ／ 文＝小・中学校",
          visualMain: svgConceptDiagram("方位と地図記号", "上＝北(N)", "🧭", "右＝東・左＝西", "下＝南(S)", "#3a86ff"),
          visualLine: svgNumberLine("119番通報", "消防車出動", "指令室 → いちばん近い消防署へ連絡！"),
          tableRows: [["文", "文字を学ぶ場所", "小・中学校"], ["〒", "郵便マーク", "郵便局"], ["119番", "火事・救急", "消防署"]],
          rhythmChant: "うえが北、したは南、みぎが東、ひだりは西！文は学校、〒はゆうびん！",
          whyReason: "地図に全部文字で書くとゴチャゴチャして読めないから、ひと目でわかる記号にしたんだよ。",
          everydayExample: "街のポストの「〒」マークがそのまま地図記号になっているよ！",
          storyTemplate: it => `${it.character}が${it.place}の宝の地図をゲット！北を上にして地図記号を読み解こう。`,
          gameMetaphor: it => `ミニマップ解読クエスト！方位と地図記号が読めれば、どんな町でも迷わず冒険できるぞ！`,
          stepList: ["地図の上が北、右が東、左が西、下が南。", "記号の形が何に似ているかで覚える。", "火事・救急は119番、警察は110番！"]
        }, interest);
      },
      generateProblem: makeQuizGenerator([
        {
          story: "{char}が町の地図を見ています。地図記号の「文」は、何の場所を表しているかな？",
          formula: "地図記号「文」の意味は？", answer: "小学校・中学校",
          choices: ["小学校・中学校", "図書館", "郵便局", "市役所"],
          hint: "文字や文章を勉強する場所だよ！"
        },
        {
          story: "地図の上が「北」のとき、右側は何の方位かな？",
          formula: "上が北のとき、右は？", answer: "東（ひがし）",
          choices: ["東（ひがし）", "西（にし）", "南（みなみ）", "北東"],
          hint: "太陽がのぼる方向だよ！"
        }
      ], "measure")
    },
    {
      id: "soc_g4_prefecture", subject: "social", grade: 4, domain: "geography", icon: "🗾",
      title: "47都道府県と水道・ごみのしくみ", subtitle: "1都1道2府43県／浄水場とリサイクル", stat: "logic",
      coreConcept: "日本は47の都道府県に分かれ、水道やごみ処理の仕組みが毎日を支える",
      getPatterns(interest) {
        return buildTenPatterns({
          coreRule: "日本は1都（東京）1道（北海道）2府（大阪・京都）43県＝合計47都道府県！",
          formulaText: "1都 ＋ 1道 ＋ 2府 ＋ 43県 ＝ 47都道府県", sampleEq: "川の水 → 浄水場できれいに → 家のじゃぐちへ",
          visualMain: svgConceptDiagram("水道のしくみ", "ダム・川の水", "⇒", "浄水場", "お家の水道", "#3a86ff"),
          visualLine: svgNumberLine("北海道", "沖縄県", "東北 → 関東 → 中部 → 近畿 → 中国・四国 → 九州"),
          tableRows: [["1都", "日本の首都", "東京都"], ["1道", "いちばん大きい", "北海道"], ["2府", "関西の中心", "大阪府・京都府"]],
          rhythmChant: "いっと・いちどう・にふ・43けん！あわせて47とどうふけん！",
          whyReason: "日本全体は広くて気候も文化も違うから、47の地域ごとに知事や議会をおいて暮らしやすくしているんだよ。",
          everydayExample: "ペットボトルを分別して出すと、リサイクル工場で新しいボトルや洋服に生まれ変わるよ！",
          storyTemplate: it => `${it.vehicle}に乗って日本一周の旅！北の北海道から南の沖縄まで47都道府県をめぐろう。`,
          gameMetaphor: it => `日本列島47エリア制覇クエスト！1都1道2府43県のマップを解放しよう！`,
          stepList: ["合計は47（1都1道2府43県）。", "「府」は大阪府と京都府の2つだけ！", "水をきれいにする施設は「浄水場」。"]
        }, interest);
      },
      generateProblem: makeQuizGenerator([
        {
          story: "{char}が日本地図を見ています。日本の都道府県はぜんぶでいくつあるかな？",
          formula: "日本の都道府県の数は？", answer: "47",
          choices: ["47", "45", "50", "43"],
          hint: "1都・1道・2府・43県をぜんぶたしてみよう！"
        },
        {
          story: "川やダムから取り入れた水を、飲めるようにきれいにする施設を何というかな？",
          formula: "水をきれいにする施設は？", answer: "浄水場（じょうすいじょう）",
          choices: ["浄水場（じょうすいじょう）", "清掃工場", "発電所", "変電所"],
          hint: "水を「浄（きよ）」める場所と書くよ！"
        }
      ], "logic")
    },
    {
      id: "soc_g5_industry", subject: "social", grade: 5, domain: "geography", icon: "🌾",
      title: "日本の農業・水産業・工業生産", subtitle: "米づくりと平野・太平洋ベルトと貿易", stat: "logic",
      coreConcept: "日本の地形や気候をいかして農業・漁業・高度な工業が発展している",
      getPatterns(interest) {
        return buildTenPatterns({
          coreRule: "資源を輸入し、高い技術で製品を作って輸出する！工業地帯は海ぞいの太平洋ベルトに集中。",
          formulaText: "原料を輸入 → 工場で加工 → 製品を輸出", sampleEq: "米づくり＝東北・新潟の平野 ／ 工業＝太平洋ベルト",
          visualMain: svgConceptDiagram("日本の工業", "原料を輸入", "⇒", "高い技術で生産", "製品を輸出", "#3a86ff"),
          visualLine: svgNumberLine("田植え(春)", "稲刈り(秋)", "水やり・草取り → 黄金色の稲穂！"),
          tableRows: [["米づくり", "庄内平野・越後平野", "東北・新潟が盛ん"], ["促成栽培", "あたたかい高知・宮崎", "冬でも野菜を育てる"], ["工業地帯", "東京〜福岡の海ぞい", "太平洋ベルト"]],
          rhythmChant: "米は東北・にいがた平野！工業あつまる太平洋ベルト！",
          whyReason: "大きな工業地帯が海ぞいに集まっているのは、船で原料を運んで製品を輸出するのに超便利だからだよ！",
          everydayExample: "冬でもスーパーにきゅうりやピーマンが並んでいるのは、あたたかい宮崎県や高知県のおかげだよ。",
          storyTemplate: it => `${it.character}が日本の食べ物と工場を取材！お米や車がどうやって届くか調べよう。`,
          gameMetaphor: it => `日本産業シミュレーション！港の近くに工場を建てると輸送効率がMAXになるぞ！`,
          stepList: ["お米は水が豊かで広い平野でたくさん作られる。", "工業地帯が海ぞいに並ぶのは「船で運びやすいから」。", "この帯状の地域を「太平洋ベルト」と呼ぶ！"]
        }, interest);
      },
      generateProblem: makeQuizGenerator([
        {
          story: "{char}が日本の工業地帯の地図を見ています。関東から九州の海ぞいに広がる工業地域を何と呼ぶ？",
          formula: "工業が集まる海ぞいの地域は？", answer: "太平洋ベルト",
          choices: ["太平洋ベルト", "日本海ロード", "アルプスライン", "北海道ゾーン"],
          hint: "太平洋がわにベルトのようにつながっているよ！"
        }
      ], "logic")
    },
    {
      id: "soc_g6_history", subject: "social", grade: 6, domain: "history", icon: "🏯",
      title: "日本の歴史（縄文〜江戸〜現代）", subtitle: "時代の順番と、世の中を変えた人物のつながり", stat: "logic",
      coreConcept: "歴史は「前の時代の変化」が次の時代をつくるストーリー",
      getPatterns(interest) {
        return buildTenPatterns({
          coreRule: "縄文→弥生(米)→奈良・平安(貴族)→鎌倉〜江戸(武士)→明治(近代化)！",
          formulaText: "縄文 → 弥生 → 平安 → 鎌倉 → 江戸 → 明治", sampleEq: "徳川家康（江戸幕府・約260年の平和）",
          visualMain: svgTimeline(["縄文・弥生", "奈良・平安", "鎌倉・室町", "江戸", "明治〜現代"]),
          visualLine: svgNumberLine("縄文時代", "現代", "米づくり → 貴族 → 武士 → 近代化"),
          tableRows: [["弥生時代", "米づくり開始", "ムラからクニへ"], ["鎌倉時代", "源頼朝が幕府", "武士の世の中へ"], ["江戸時代", "徳川家康・鎖国", "約260年の平和"]],
          rhythmChant: "じょうもん・やよい・なら・へいあん！かまくら・むろまち・えど・めいじ！",
          whyReason: "「なんで時代が変わったの？」を見るとストーリーがつながって一気に覚えやすくなるよ！",
          everydayExample: "お寿司やそば、花火大会の文化の多くは、平和が続いた江戸時代に花開いたんだよ！",
          storyTemplate: it => `${it.character}がタイムマシンで日本の歴史を大冒険！縄文から現代まで順番にめぐろう。`,
          gameMetaphor: it => `歴史タイムトラベル編！各時代のキーパーソン（頼朝・家康・龍馬）のイベントをクリアせよ！`,
          stepList: ["「縄文→弥生→平安→鎌倉→江戸→明治」の流れをつかむ。", "鎌倉幕府＝源頼朝、江戸幕府＝徳川家康。", "お米づくりが広まったのは弥生時代！"]
        }, interest);
      },
      generateProblem: makeQuizGenerator([
        {
          story: "{char}がタイムマシンで日本へ！お米づくり（稲作）が本格的に広まった時代はどれかな？",
          formula: "お米づくりが広まった時代は？", answer: "弥生（やよい）時代",
          choices: ["弥生（やよい）時代", "縄文（じょうもん）時代", "江戸時代", "明治時代"],
          hint: "縄文時代のつぎの時代だよ！"
        },
        {
          story: "約260年つづく江戸幕府を開いた人物はだれかな？",
          formula: "江戸幕府を開いた人物は？", answer: "徳川家康",
          choices: ["徳川家康", "源頼朝", "聖徳太子", "伊藤博文"],
          hint: "「鳴かぬなら 鳴くまで待とう ホトトギス」で有名な武将だよ！"
        }
      ], "logic")
    },
    {
      id: "soc_g6_civics", subject: "social", grade: 6, domain: "civics", icon: "⚖️",
      title: "日本国憲法と政治のしくみ", subtitle: "憲法の3原則と三権分立（国会・内閣・裁判所）", stat: "logic",
      coreConcept: "権力が1か所に集まらないように「国会・内閣・裁判所」の3つでチェックし合う",
      getPatterns(interest) {
        return buildTenPatterns({
          coreRule: "日本国憲法の3原則「国民主権・基本的人権の尊重・平和主義」と三権分立！",
          formulaText: "国会(つくる) ／ 内閣(行う) ／ 裁判所(さばく)", sampleEq: "18歳から選挙で代表を選べる！",
          visualMain: svgConceptDiagram("三権分立", "国会(つくる)", "⚖️", "内閣(おこなう)", "裁判所(チェック)", "#3a86ff"),
          visualLine: svgNumberLine("国民の選挙", "くらしのルール", "選挙 → 国会で話し合い → 法律決定"),
          tableRows: [["国会", "法律・予算を決める", "立法権"], ["内閣", "法律をもとに政治実行", "行政権"], ["裁判所", "憲法・法律で判断", "司法権"]],
          rhythmChant: "こっかい(つくる)・ないかく(やる)・さいばんしょ(チェック)！3つでバランス三権分立！",
          whyReason: "1人に権力が集まるとわがままな政治になってしまうから、3つに分けて見張り合うのが民主主義の知恵なんだよ。",
          everydayExample: "クラス会で決めたルール（国会）を係の人（内閣）が実行して、困ったときは審判（裁判所）が公平に判断するのに似ているよ！",
          storyTemplate: it => `${it.place}のみんなが仲良く暮らすための憲法を作ろう！3つの原則が大切な柱だよ。`,
          gameMetaphor: it => `公平ワールドの設計図！3つの機関のバランスを保って平和な国を守ろう！`,
          stepList: ["憲法の3原則：国民主権・基本的人権の尊重・平和主義。", "三権分立：国会・内閣・裁判所。", "選挙権は満18歳以上！"]
        }, interest);
      },
      generateProblem: makeQuizGenerator([
        {
          story: "{char}が政治のしくみを調べています。日本の法律や予算を話し合って決める国の機関はどこ？",
          formula: "法律をつくる機関は？", answer: "国会",
          choices: ["国会", "内閣", "裁判所", "警察署"],
          hint: "国民が選挙で選んだ議員さんたちが集まって話し合う場所だよ！"
        },
        {
          story: "日本国憲法の3つの原則は「国民主権」「平和主義」と、もう1つは何かな？",
          formula: "日本国憲法の3原則の1つは？", answer: "基本的人権の尊重",
          choices: ["基本的人権の尊重", "鎖国のルール", "武士のきまり", "税金ゼロ"],
          hint: "だれもが生まれながらに持っている大切な権利を守ることだよ！"
        }
      ], "logic")
    },

    // ==================== 5. 英語（ENGLISH） ====================
    {
      id: "en_g3_greet", subject: "english", grade: 3, domain: "greet", icon: "👋",
      title: "あいさつと気持ち（How are you?）", subtitle: "Hello! / I'm happy! / I'm fine! のやりとり", stat: "spark",
      coreConcept: "英語は「あいさつ → 気持ち（I'm 〜.）」のシンプル2ステップで通じる！",
      getPatterns(interest) {
        return buildTenPatterns({
          coreRule: "「元気？」は How are you? 「うれしい！」は I'm happy! 「元気だよ」は I'm fine!",
          formulaText: "How are you?  ⇄  I'm [きもち].", sampleEq: "I'm happy!（うれしい！） / I'm hungry!（おなかすいた！）",
          speakEn: "Hello! How are you? I'm happy!",
          visualMain: svgConceptDiagram("英語のあいさつ", "How are you?", "💬", "I'm ...", "happy / fine!", "#8b5cf6"),
          visualLine: svgNumberLine("Hello!", "Nice to meet you!", "How are you? → I'm happy!"),
          tableRows: [["I'm happy.", "ニコニコ顔", "うれしい！"], ["I'm fine.", "グッドサイン", "げんき！"], ["I'm hungry.", "おなかペコペコ", "おなかすいた！"]],
          rhythmChant: "ハウ アー ユー？ アイム ハッピー！ アイム ファイン！",
          whyReason: "「I'm（アイム）」は「わたしは〜です」という意味。うしろに気持ちの単語（happy / sleepy / hungry）をポンッと置くだけで英語の文になるよ！",
          everydayExample: "朝起きたら「Good morning!」、ごはん前は「I'm hungry!」、楽しかったら「I'm happy!」って言ってみよう！",
          storyTemplate: it => `${it.character}が外国のお友だちに会ったよ！笑顔で「Hello! How are you?」と話しかけてみよう。`,
          gameMetaphor: it => `英語チャット解放！「I'm ＋ 気持ちワード」で世界中の仲間と仲良くなれるぞ！`,
          stepList: ["「🔊 英語をきく」ボタンでネイティブの発音をきいてみよう。", "「I'm ＋ 気持ち」の形を声に出して言ってみる。", "ジェスチャーをつけながら言うと一発で覚えられるよ！"]
        }, interest);
      },
      generateProblem: makeQuizGenerator([
        {
          story: "{char}が友だちから「How are you?（元気？）」と聞かれました。「うれしいよ！」と答える英語はどれ？",
          formula: "「うれしいよ！」＝ ？", answer: "I'm happy.",
          choices: ["I'm happy.", "I'm sleepy.", "I'm hungry.", "Good night."],
          hint: "ハッピーバースデーの「happy」が入っているよ！",
          speakEn: "How are you? I'm happy."
        },
        {
          story: "おなかがペコペコなときに使う英語はどれかな？",
          formula: "「おなかがすいた！」＝ ？", answer: "I'm hungry.",
          choices: ["I'm hungry.", "I'm fine.", "Thank you.", "See you."],
          hint: "ハングリー（hungry）はおなかが空いているという意味だよ！",
          speakEn: "I'm hungry."
        }
      ], "spark")
    },
    {
      id: "en_g4_like", subject: "english", grade: 4, domain: "like", icon: "❤️",
      title: "好きなものを伝える（I like 〜）", subtitle: "I like apples. / Do you like 〜? のしくみ", stat: "spark",
      coreConcept: "英語は「だれが ＋ どうする ＋ なにを」の順番！（わたしは・好き・りんご）",
      getPatterns(interest) {
        return buildTenPatterns({
          coreRule: "日本語と語順がちがうだけ！「I（わたしは）＋ like（すき）＋ モノ」のブロック順！",
          formulaText: "I like [すきなもの]. ／ Do you like [もの]?", sampleEq: "I like soccer. / Yes, I do.",
          speakEn: "I like apples. Do you like apples? Yes, I do!",
          visualMain: svgEnglishBlocksAnim("I", "わたしは", "like", "すき", "apples.", "りんご"),
          visualLine: svgNumberLine("I (だれが)", "apples (なにを)", "真ん中に「like（すき）」が来るよ！"),
          tableRows: [["I like 〜.", "すきを伝える", "わたしは〜がすき"], ["Do you like 〜?", "相手にきく", "〜はすきですか？"], ["Yes, I do.", "はい！", "No, I don't.(いいえ)"]],
          rhythmChant: "アイ ライク 〇〇！ ドゥ ユー ライク 〇〇？ イエス アイ ドゥ！",
          whyReason: "英語は結論（好き！・食べる！・できる！）をすぐ2番目に言う言語なんだ。だから「I」のすぐ次に「like」が来るよ！",
          everydayExample: "好きな色や食べ物を「I like blue.」「I like curry.」と毎日1つ言ってみよう！",
          storyTemplate: it => `${it.character}が好きなものを紹介するよ！「I like ${it.name}!」と英語で言ってみよう。`,
          gameMetaphor: it => `英語ブロック組み立て！「I」→「like」→「アイテム」の3ブロックを並べれば完成だ！`,
          stepList: ["1番目：だれが（I＝わたしは）", "2番目：どうする（like＝すき）", "3番目：なにを（好きなもの）。質問は頭に「Do you」をつけるだけ！"]
        }, interest);
      },
      generateProblem: makeQuizGenerator([
        {
          story: "{char}が「わたしはリンゴが好きです」と英語で言いたいよ。正しい順番はどれ？",
          formula: "「わたしはリンゴが好きです」＝ ？", answer: "I like apples.",
          choices: ["I like apples.", "I apples like.", "Like I apples.", "Apples like I."],
          hint: "英語は「だれが（I）→ どうする（like）→ なにを（apples）」の順番だよ！",
          speakEn: "I like apples."
        },
        {
          story: "「Do you like music?（音楽は好きですか？）」と聞かれて、「はい、好きです！」と答えるときは？",
          formula: "「はい、好きです！」＝ ？", answer: "Yes, I do.",
          choices: ["Yes, I do.", "No, I do.", "Yes, I don't.", "Hello, I like."],
          hint: "「Do you 〜?」で聞かれたら「do」を使って答えるよ！",
          speakEn: "Do you like music? Yes, I do."
        }
      ], "spark")
    },
    {
      id: "en_g5_can", subject: "english", grade: 5, domain: "can", icon: "💪",
      title: "できることを話す（I can 〜）", subtitle: "I can swim. / Can you 〜? のしくみ", stat: "spark",
      coreConcept: "「I」と動きの言葉のあいだに「can（できる）」を入れるだけ！",
      getPatterns(interest) {
        return buildTenPatterns({
          coreRule: "「I can ＋ 動き（swim / run / cook）」で「わたしは〜できる！」になるよ。",
          formulaText: "I can [動き]. ／ Can you [動き]?", sampleEq: "I can swim.（泳げるよ！） / Yes, I can.",
          speakEn: "I can swim. Can you swim? Yes, I can!",
          visualMain: svgEnglishBlocksAnim("I", "わたしは", "can", "できる", "swim.", "およぐ"),
          visualLine: svgNumberLine("I", "swim", "あいだに「can」をはさむだけ！"),
          tableRows: [["I can swim.", "泳げるよ", "できる！"], ["I can't swim.", "泳げないよ", "できない"], ["Can you 〜?", "〜できる？", "Yes, I can."]],
          rhythmChant: "アイ キャン スイム！ キャン ユー スイム？ イエス アイ キャン！",
          whyReason: "「can」は「パワーを持っている（できる）」という魔法のブロック。質問するときは「Can」を先頭に引っ越すだけだよ！",
          everydayExample: "得意なことを「I can run fast.（速く走れる）」「I can draw.（絵がかける）」と言ってみよう！",
          storyTemplate: it => `${it.character}の特技を発表！「I can jump high!」みたいに特技を英語で伝えよう。`,
          gameMetaphor: it => `スキルカード「can」を装備！I ＋ can ＋ アクション で自分の特技を発動しよう！`,
          stepList: ["「I（わたしは）」の次に「can（できる）」を置く。", "うしろに動きの言葉（swim / play / cook）をつなぐ。", "質問は「Can you 〜?」、答えは「Yes, I can.」！"]
        }, interest);
      },
      generateProblem: makeQuizGenerator([
        {
          story: "{char}が「わたしは泳ぐことができます」と言いたいよ。正しい英語はどれ？",
          formula: "「わたしは泳げます」＝ ？", answer: "I can swim.",
          choices: ["I can swim.", "I swim can.", "Can I swim.", "I like can."],
          hint: "「I」のすぐうしろに「can（できる）」、そのつぎに「swim（およぐ）」だよ！",
          speakEn: "I can swim."
        },
        {
          story: "「Can you play soccer?（サッカーはできますか？）」に「はい、できます！」と答える英語は？",
          formula: "「はい、できます！」＝ ？", answer: "Yes, I can.",
          choices: ["Yes, I can.", "Yes, I do.", "No, I can.", "I can you."],
          hint: "「Can you 〜?」で聞かれたら「can」を使って答えよう！",
          speakEn: "Can you play soccer? Yes, I can."
        }
      ], "spark")
    },
    {
      id: "en_g6_dream", subject: "english", grade: 6, domain: "dream", icon: "🌟",
      title: "将来の夢を語ろう（I want to be 〜）", subtitle: "I want to be a doctor. / 職業の英語", stat: "spark",
      coreConcept: "「I want to be a 〜.」で「わたしは将来〜になりたい！」が言える",
      getPatterns(interest) {
        return buildTenPatterns({
          coreRule: "want(したい) ＋ to be(〜になる) ＝「〜になりたい！」うしろに職業を入れるだけ！",
          formulaText: "I want to be a [しょくぎょう].", sampleEq: "I want to be a teacher.（先生になりたい）",
          speakEn: "I want to be a doctor. What do you want to be?",
          visualMain: svgEnglishBlocksAnim("I want", "したい", "to be", "〜になる", "a doctor.", "お医者さん"),
          visualLine: svgNumberLine("いまの自分", "未来の夢", "I want to be a 〜."),
          tableRows: [["teacher", "学校の先生", "ティーチャー"], ["doctor", "お医者さん", "ドクター"], ["baker / chef", "パン屋・料理人", "ベーカー／シェフ"]],
          rhythmChant: "アイ ウォントゥ ビー ア 〇〇！（わたしは〇〇になりたい！）",
          whyReason: "「want to」は「〜したい」、「be」は「〜になる」。2つをくっつけて「なりたい！」という意味になるんだよ。",
          everydayExample: "卒業文集や英語スピーチでもそのまま使える、小学校6年生のクライマックス表現だよ！",
          storyTemplate: it => `${it.character}が未来の夢をスピーチ！「I want to be a ...」で発表しよう！`,
          gameMetaphor: it => `未来ジョブチェンジ宣言！「I want to be a ＋ 職業」で伝説のジョブを目指せ！`,
          stepList: ["「I want to be a（アイ ウォントゥ ビー ア）」を1つのかたまりで覚える。", "うしろになりたい職業（doctor / teacher / vet など）を入れる。", "「🔊 英語をきく」でリズムをまねしてみよう！"]
        }, interest);
      },
      generateProblem: makeQuizGenerator([
        {
          story: "{char}が「わたしは将来、先生になりたいです」とスピーチします。正しい英語はどれ？",
          formula: "「先生になりたいです」＝ ？", answer: "I want to be a teacher.",
          choices: ["I want to be a teacher.", "I like a teacher.", "I can teacher.", "I am hungry."],
          hint: "「〜になりたい」は「I want to be a 〜.」だよ！",
          speakEn: "I want to be a teacher."
        },
        {
          story: "英語で「お医者さん」を表す単語はどれかな？",
          formula: "「お医者さん」＝ ？", answer: "doctor",
          choices: ["doctor", "baker", "pilot", "farmer"],
          hint: "日本語でも「ドクター」って言うよね！",
          speakEn: "I want to be a doctor."
        }
      ], "spark")
    }
  ];

  // 追加問題バンク（data/question-banks.js の EXTRA_QUIZ_POOLS）から分野別トピックを一括生成
  const extraPools = (BANKS && BANKS.EXTRA_QUIZ_POOLS) || {};

  function makePoolTopic(cfg) {
    const pool = extraPools[cfg.id] || [];
    const sample = pool[0] || { formula: cfg.title, answer: cfg.coreConcept };
    return {
      id: cfg.id,
      subject: cfg.subject,
      grade: cfg.grade,
      domain: cfg.domain,
      icon: cfg.icon,
      title: cfg.title,
      subtitle: cfg.subtitle,
      stat: cfg.stat || "logic",
      coreConcept: cfg.coreConcept,
      getPatterns(interest) {
        return buildTenPatterns({
          coreRule: cfg.coreConcept,
          formulaText: cfg.formulaText || cfg.title,
          sampleEq: `${sample.formula} → ${sample.answer}`,
          speakEn: cfg.speakEn || null,
          visualMain: svgConceptDiagram(cfg.title, cfg.left || "ポイント", "→", cfg.right || "しくみ", "わかった！", cfg.color || "#3a86ff"),
          visualLine: svgNumberLine("まずは基本", "バッチリ応用！", cfg.coreConcept),
          tableRows: pool.slice(0, 3).map(q => [q.formula, "ポイント", q.answer]),
          rhythmChant: cfg.rhythmChant || `${cfg.title}！ポイントをつかんでクリアしよう！`,
          whyReason: cfg.whyReason || `${cfg.coreConcept}を押さえると、初見の問題もスッキリ解けるようになるよ！`,
          everydayExample: cfg.everydayExample || `身のまわりの生活や会話の中で「${cfg.title}」を見つけてみよう！`,
          storyTemplate: it => `${it.character}が${it.place}で「${cfg.title}」のミッションに挑戦！`,
          gameMetaphor: it => `${cfg.title}マスター！全問クリアをめざして経験値をゲットしよう！`,
          stepList: cfg.stepList || [
            "問題文の中のキーワードをよく読む。",
            "「なぜそうなるか」を頭の中でイメージする。",
            "4つの選択肢からいちばんぴったりな答えを選ぼう！"
          ]
        }, interest);
      },
      generateProblem: makeQuizGenerator(pool, cfg.stat || "logic")
    };
  }

  [
    // --- 国語 追加トピック（全学年3項目以上） ---
    { id: "jp_g1_hiragana_rules", subject: "japanese", grade: 1, domain: "grammar", icon: "✏️", title: "くっつき言葉（は・を・へ）とのばす音", subtitle: "「がっこうへ いく」「おとうさん」の正しい書き方", stat: "logic", coreConcept: "くっつき言葉の「わ・お・え」は「は・を・へ」と書く！", color: "#ff5c8a" },
    { id: "jp_g2_opposite_words", subject: "japanese", grade: 2, domain: "vocab", icon: "🔄", title: "はんたいことば・なかま言葉", subtitle: "「大きい⇄小さい」や言葉のグループ分け", stat: "spark", coreConcept: "反対の意味や同じグループで言葉をまとめると語いがふえる！", color: "#ff5c8a" },
    { id: "jp_g2_story_order", subject: "japanese", grade: 2, domain: "writing", icon: "📓", title: "日記のじゅんじょ・かぎかっこ「 」", subtitle: "はじめ・なか・おわりと会話文のルール", stat: "logic", coreConcept: "「いつ・どこで・だれが」を最初に書くとわかりやすい文になる！", color: "#ff5c8a" },
    { id: "jp_g3_romaji_dict", subject: "japanese", grade: 3, domain: "vocab", icon: "🔤", title: "ローマ字と国語辞典の引き方", subtitle: "50音順の並び方とローマ字のしくみ", stat: "spark", coreConcept: "ローマ字は子音＋母音（a・i・u・e・o）の組み合わせ！", color: "#ff5c8a" },
    { id: "jp_g3_kotowaza", subject: "japanese", grade: 3, domain: "idiom", icon: "🏮", title: "ことわざ・昔の人の知恵", subtitle: "「サルも木から落ちる」「石の上にも三年」など", stat: "spark", coreConcept: "短い言葉に人生の大切な教訓がギュッとつまっている！", color: "#ff5c8a" },
    { id: "jp_g4_kanji_bushu", subject: "japanese", grade: 4, domain: "kanji", icon: "🧩", title: "漢字の部首・同音異義語・慣用句", subtitle: "「きへん」「さんずい」などのパーツの意味", stat: "logic", coreConcept: "部首を見れば漢字の意味のグループがすぐわかる！", color: "#ff5c8a" },
    { id: "jp_g5_keigo_base", subject: "japanese", grade: 5, domain: "keigo", icon: "🙇", title: "敬語の基本と古典・俳句（5・7・5）", subtitle: "丁寧語・尊敬語・謙譲語とリズムの決まり", stat: "logic", coreConcept: "相手への思いやりを言葉の形で表すのが敬語だよ！", color: "#ff5c8a" },
    { id: "jp_g5_summary_opinion", subject: "japanese", grade: 5, domain: "reading", icon: "📰", title: "文章の要約・事実と意見の区別", subtitle: "ニュースや説明文を正しく読みとくコツ", stat: "logic", coreConcept: "「事実（だれが見ても同じ）」と「意見（自分の考え）」を分けて読む！", color: "#ff5c8a" },
    { id: "jp_g6_idioms_kanbun", subject: "japanese", grade: 6, domain: "idiom", icon: "📜", title: "四字熟語・故事成語と古典の知恵", subtitle: "「一致団結」「温故知新」など意味を深める表現", stat: "spark", coreConcept: "4つの漢字や昔のお話にこめられた意味を生活にいかそう！", color: "#ff5c8a" },

    // --- 理科（生活・自然）追加トピック（全学年3項目以上） ---
    { id: "s_g1_season_nature", subject: "science", grade: 1, domain: "nature", icon: "🌼", title: "せいかつ：きせつの花と虫", subtitle: "春夏秋冬で見つかる草花や虫のひみつ", stat: "logic", coreConcept: "季節が変わると、さく花や出てくる虫も変わる！", color: "#16b889" },
    { id: "s_g1_animals_body", subject: "science", grade: 1, domain: "biology", icon: "🐇", title: "せいかつ：どうぶつと体のしくみ", subtitle: "生き物の耳・口・足の数など観察しよう", stat: "logic", coreConcept: "生き物の体には、くらし方に合わせた工夫がいっぱい！", color: "#16b889" },
    { id: "s_g1_water_sand", subject: "science", grade: 1, domain: "matter", icon: "🫧", title: "せいかつ：水・すな・かぜのふしぎ", subtitle: "しゃぼん玉・水でっぽう・かぜぐるまで実験！", stat: "logic", coreConcept: "水や空気の動きをつかうと楽しいおもちゃが動くよ！", color: "#16b889" },
    { id: "s_g2_vegetables", subject: "science", grade: 2, domain: "biology", icon: "🍅", title: "せいかつ：夏やさいのそだて方", subtitle: "トマトやさつまいもの成長とたねのふしぎ", stat: "logic", coreConcept: "植物は「水・空気・あたたかさ」で芽を出して育つ！", color: "#16b889" },
    { id: "s_g2_living_things", subject: "science", grade: 2, domain: "biology", icon: "🦞", title: "せいかつ：水辺や身近な生き物", subtitle: "ザリガニ・ヤゴ・だんごむしのくらし", stat: "logic", coreConcept: "生き物によって すみかや身の守り方がちがう！", color: "#16b889" },
    { id: "s_g2_toys_science", subject: "science", grade: 2, domain: "physics", icon: "🚗", title: "せいかつ：うごくおもちゃと光のふしぎ", subtitle: "ゴムの力・糸電話・かがみの反射", stat: "logic", coreConcept: "ゴムの力や音のふるえなど、身近なところに理科のルールがある！", color: "#16b889" },
    { id: "s_g3_light_weight", subject: "science", grade: 3, domain: "physics", icon: "☀️", title: "光とかげ・ものの重さくらべ", subtitle: "虫めがねで光をあつめる・形と重さの関係", stat: "measure", coreConcept: "粘土は形を変えても重さは変わらない！光はまっすぐ進む！", color: "#16b889" },
    { id: "s_g4_electricity", subject: "science", grade: 4, domain: "physics", icon: "🔋", title: "電気のはたらき（直列・並列と光電池）", subtitle: "乾電池2本のつなぎ方でパワーはどう変わる？", stat: "logic", coreConcept: "直列は電流が強くなり、並列は明るさ同じで長持ちする！", color: "#16b889" },
    { id: "s_g4_stars_weather", subject: "science", grade: 4, domain: "earth", icon: "✨", title: "星の動きと水のすがた（蒸発・ふっとう）", subtitle: "夜空の星の移動と水が水蒸気になるしくみ", stat: "measure", coreConcept: "星は東から西へ動く！水は温めると水蒸気になる！", color: "#16b889" },
    { id: "s_g5_river_weather", subject: "science", grade: 5, domain: "earth", icon: "🌊", title: "流れる水のはたらきと日本の天気", subtitle: "しん食・運ぱん・たい積と台風・天気の移動", stat: "measure", coreConcept: "川は「けずる・運ぶ・つもらせる」！天気は西から東へ変わる！", color: "#16b889" },
    { id: "s_g5_electromagnet", subject: "science", grade: 5, domain: "physics", icon: "🧲", title: "電磁石の性質とメダカのたんじょう", subtitle: "コイルのまき数・電流と磁石の強さ", stat: "logic", coreConcept: "電流が流れている間だけ磁石になるのが「電磁石」！", color: "#16b889" },
    { id: "s_g6_human_plants", subject: "science", grade: 6, domain: "biology", icon: "🫀", title: "人の体のつくりと植物の光合成", subtitle: "呼吸・血液・消化と葉のでんぷん", stat: "logic", coreConcept: "肺で酸素をとりこみ、心臓のポンプで全身に送る！", color: "#16b889" },
    { id: "s_g6_earth_moon", subject: "science", grade: 6, domain: "earth", icon: "🌙", title: "大地のつくり（地層）と月の満ち欠け", subtitle: "れき・すな・どろの重なりと月が光る理由", stat: "measure", coreConcept: "月は太陽の光を反射して光り、位置によって形が変わって見える！", color: "#16b889" },

    // --- 社会（生活・地域）追加トピック（全学年3項目以上） ---
    { id: "soc_g1_school_town", subject: "social", grade: 1, domain: "life", icon: "🚸", title: "せいかつ：通学路と学校のやくそく", subtitle: "横断歩道のわたり方・信号・学校の部屋", stat: "logic", coreConcept: "「とまって 右・左・右」で自分の安全を守ろう！", color: "#3a86ff" },
    { id: "soc_g1_family_help", subject: "social", grade: 1, domain: "life", icon: "🏠", title: "せいかつ：おうちのお手伝いと安全", subtitle: "あいさつ・リサイクル・知っておきたいルール", stat: "logic", coreConcept: "家族と協力し、ルールを知ると毎日がもっと楽しく安全になる！", color: "#3a86ff" },
    { id: "soc_g1_seasons_events", subject: "social", grade: 1, domain: "culture", icon: "🎏", title: "せいかつ：日本のきせつの行事", subtitle: "お正月・節分・こどもの日・七夕", stat: "logic", coreConcept: "季節ごとの行事は みんなの健康や幸せを願う大切な文化だよ！", color: "#3a86ff" },
    { id: "soc_g2_town_shops", subject: "social", grade: 2, domain: "town", icon: "🏪", title: "せいかつ：まちのお店と公共施設", subtitle: "郵便局・図書館・スーパーマーケットの工夫", stat: "logic", coreConcept: "まちのお店や施設は みんなの暮らしを便利にする工夫がいっぱい！", color: "#3a86ff" },
    { id: "soc_g2_transport_work", subject: "social", grade: 2, domain: "work", icon: "🚃", title: "せいかつ：のりものとはたらく人々", subtitle: "電車・トラック・バスと安全なまちづくり", stat: "logic", coreConcept: "いろいろな仕事がつながり合って 私たちの生活を支えている！", color: "#3a86ff" },
    { id: "soc_g2_rules_safety", subject: "social", grade: 2, domain: "safety", icon: "🚒", title: "せいかつ：まちの安全と110番・119番", subtitle: "消防署・警察署・地震のときの避難", stat: "logic", coreConcept: "ピンチのときは110番・119番や「子ども110番の家」を思い出そう！", color: "#3a86ff" },
    { id: "soc_g3_safety", subject: "social", grade: 3, domain: "safety", icon: "🚨", title: "くらしを守る消防と警察の仕事", subtitle: "消火栓・火災報知器・119番と110番", stat: "logic", coreConcept: "火事や事故から街を守るため、24時間体制で動く仕組みがある！", color: "#3a86ff" },
    { id: "soc_g3_history_life", subject: "social", grade: 3, domain: "history", icon: "🕰️", title: "昔のくらしと道具のうつりかわり", subtitle: "氷冷蔵庫・洗濯板・かまどと現代の生活", stat: "logic", coreConcept: "道具の進化によって 家事の時間が短くなり生活が便利になった！", color: "#3a86ff" },
    { id: "soc_g4_water_waste", subject: "social", grade: 4, domain: "life", icon: "🚰", title: "水道の水・ごみのしょりと3R", subtitle: "浄水場・下水処理場・ダムとリサイクル", stat: "logic", coreConcept: "きれいな水が届く仕組みと ごみを資源に戻す「3R」が大切！", color: "#3a86ff" },
    { id: "soc_g4_disaster", subject: "social", grade: 4, domain: "safety", icon: "🗺️", title: "自然災害から命を守る（ハザードマップ）", subtitle: "非常持ち出し袋・津波避難・自助と共助", stat: "measure", coreConcept: "ハザードマップで危険な場所と避難経路を事前に確認しておこう！", color: "#3a86ff" },
    { id: "soc_g5_land_climate", subject: "social", grade: 5, domain: "geo", icon: "⛰️", title: "日本の国土・地形（山地と平野）と気候", subtitle: "関東平野・日本海側の雪・沖縄の気候", stat: "measure", coreConcept: "日本は国土の約7割が山地で、季節風や海流で地域の気候が変わる！", color: "#3a86ff" },
    { id: "soc_g5_info_env", subject: "social", grade: 5, domain: "info", icon: "💻", title: "情報社会のマナーと森林・環境保全", subtitle: "ネットのルール・POSシステム・緑のダム", stat: "logic", coreConcept: "情報は正しく安全に使い、豊かな森林と環境を未来へ残そう！", color: "#3a86ff" },
    { id: "soc_g6_world_sdgs", subject: "social", grade: 6, domain: "global", icon: "🌐", title: "世界とつながる日本・国連とSDGs", subtitle: "国際連合・ユニセフ・2030年までの17の目標", stat: "logic", coreConcept: "地球規模の課題を世界中の国と協力して解決していこう！", color: "#3a86ff" },

    // --- 英語 追加トピック（全学年3項目以上） ---
    { id: "en_g1_greetings", subject: "english", grade: 1, domain: "greet", icon: "👋", title: "やさしい あいさつ（Good morning! / Thank you!）", subtitle: "朝・夜・ありがとう・さようならの英語", stat: "spark", coreConcept: "笑顔で「Good morning!」「Thank you!」と言ってみよう！", color: "#845ec2", speakEn: "Good morning! Thank you!" },
    { id: "en_g1_colors_numbers", subject: "english", grade: 1, domain: "vocab", icon: "🌈", title: "いろ（Colors）とかず（1〜10）の会話", subtitle: "I like blue. / How many? の表現", stat: "spark", coreConcept: "好きな色やものの数を英語で伝えられるようになろう！", color: "#845ec2", speakEn: "I like blue. One, two, three!" },
    { id: "en_g2_feelings_animals", subject: "english", grade: 2, domain: "talk", icon: "🐶", title: "きもち（How are you?）とどうぶつ", subtitle: "I'm fine! / I'm hungry. / It's a cat.", stat: "spark", coreConcept: "「元気？」「おなかすいた！」や動物の名前を英語で言ってみよう！", color: "#845ec2", speakEn: "How are you? I'm fine, thank you!" },
    { id: "en_g2_weather_actions", subject: "english", grade: 2, domain: "action", icon: "☀️", title: "てんき（Sunny / Rainy）とうごきの表現", subtitle: "It's sunny. / Let's jump! / Stand up!", stat: "spark", coreConcept: "天気の言い方と「いっしょに〜しよう（Let's ...）」を使ってみよう！", color: "#845ec2", speakEn: "It's sunny. Let's jump!" },
    { id: "en_g3_do_you_like", subject: "english", grade: 3, domain: "talk", icon: "⚽", title: "Do you like ...? と曜日（Monday〜Sunday）", subtitle: "Yes, I do. / I don't like ... の答え方", stat: "spark", coreConcept: "Do you like...? には Yes, I do. / No, I don't. で答えよう！", color: "#845ec2", speakEn: "Do you like soccer? Yes, I do." },
    { id: "en_g4_can_time", subject: "english", grade: 4, domain: "talk", icon: "⏰", title: "時間（What time is it?）と場所・Can you...?", subtitle: "It's eight o'clock. / Where is the library?", stat: "spark", coreConcept: "時間・できること・場所を英語で質問して答えよう！", color: "#845ec2", speakEn: "What time is it? It's eight o'clock." },
    { id: "en_g5_want_can", subject: "english", grade: 5, domain: "talk", icon: "🧭", title: "将来の夢・道案内・毎日の習慣", subtitle: "I want to be... / Go straight and turn right.", stat: "spark", coreConcept: "なりたい職業や道案内、いつもの習慣を英語で説明しよう！", color: "#845ec2", speakEn: "Go straight and turn right." },
    { id: "en_g6_past_future", subject: "english", grade: 6, domain: "grammar", icon: "🎓", title: "過去形（went / ate / was）と中学校の目標", subtitle: "思い出の出来事とこれからの目標を英語で話そう", stat: "spark", coreConcept: "過去のことは動詞の過去形（went, ate, was など）で表すよ！", color: "#845ec2", speakEn: "I went to Kyoto. It was fun!" }
  ].forEach(cfg => TOPICS.push(makePoolTopic(cfg)));

  // 小1〜小6の学年別「漢字」＆「英単語」トピックを自動追加！
  [1, 2, 3, 4, 5, 6].forEach(g => {
    TOPICS.push(makeKanjiTopic(g));
    TOPICS.push(makeEnglishWordTopic(g));
  });

  // 理社国の追加問題プールを各トピックへ統合 ＋ プレースホルダ置換ラッパ
  TOPICS.forEach(t => {
    const origGen = t.generateProblem;
    const extras = extraPools[t.id];
    t.generateProblem = (interest) => {
      let p;
      if (extras && extras.length > 0 && Math.random() < 0.65) {
        const eq = pickOne(extras);
        p = {
          story: eq.story,
          formula: eq.formula,
          answer: eq.answer,
          choices: shuffle(eq.choices),
          hint: eq.hint,
          speakEn: eq.speakEn || null,
          stat: t.stat || "logic"
        };
      } else {
        p = origGen(interest);
      }
      const rep = s => String(s).replace(/\{char\}/g, interest.character).replace(/\{place\}/g, interest.place).replace(/\{item\}/g, interest.item);
      return {
        ...p,
        story: rep(p.story),
        formula: rep(p.formula),
        answer: rep(p.answer),
        choices: p.choices.map(rep),
        hint: rep(p.hint)
      };
    };
  });

  function getTopicById(id) {
    return TOPICS.find(t => t.id === id);
  }

  function getTopicsBySubject(subjectId) {
    return TOPICS.filter(t => t.subject === subjectId);
  }

  // 小学生ぜんぶの分野 総合テスト（全5教科 × 各10問 ＝ 計50問 × 2点 ＝ 100点満点）
  function generateGrandFinalExam(interest) {
    const questions = [];
    SUBJECTS.forEach(sub => {
      const topics = getTopicsBySubject(sub.id);
      const seenFormulas = new Set();
      let count = 0;
      let attempts = 0;
      while (count < 10 && attempts < 120) {
        attempts++;
        const topic = topics[count % topics.length];
        const p = topic.generateProblem(interest);
        // できるだけ同じ問題の重複を避ける（数学は動的生成なので常に新鮮）
        const key = `${topic.id}::${p.formula}`;
        if (seenFormulas.has(key) && attempts < 45) continue;
        seenFormulas.add(key);
        questions.push({
          ...p,
          subject: topic.subject,
          topicTitle: topic.title,
          grade: topic.grade
        });
        count++;
      }
    });
    return questions; // 教科ごとに10問ずつ順番に出題（算数10→国語10→理科10→社会10→英語10）
  }

  return {
    SUBJECTS,
    DOMAINS_BY_SUBJECT,
    TOPICS,
    getTopicById,
    getTopicsBySubject,
    generateGrandFinalExam
  };
})();
