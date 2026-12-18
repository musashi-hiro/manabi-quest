/* =========================================================
   まなびクエスト - メインアプリケーションコントローラ
   5教科(算数・国語・理科・社会・英語) × 地図形式ぼうけんMAP
   × 全教科Lv.99で解放されるLv.100総合テスト × 音声読み上げ＆メモ帳
   ========================================================= */

(() => {
  const STORAGE_KEY = "manabi_quest_state_v3";
  const PED = window.MANABI_PEDAGOGY;
  const CUR = window.MANABI_CURRICULUM;
  const GAME = window.MANABI_GAME;
  const FX = window.MANABI_FX;

  // ふりがな辞書（長い語句を先にマッチさせて誤変換を防止）
  const FURIGANA_DICT = [
    ["二酸化炭素", "にさんかたんそ"], ["基本的人権", "きほんてきじんけん"], ["太平洋ベルト", "たいへいようベルト"],
    ["都道府県", "とどうふけん"], ["三権分立", "さんけんぶんりつ"], ["国民主権", "こくみんしゅけん"],
    ["平和主義", "へいわしゅぎ"], ["日本国憲法", "にほんこくけんぽう"], ["江戸幕府", "えどばくふ"],
    ["鎌倉幕府", "かまくらばくふ"], ["免許皆伝", "めんきょかいでん"], ["小学校", "しょうがっこう"],
    ["中学校", "ちゅうがっこう"], ["浄水場", "じょうすいじょう"], ["地図記号", "ちずきごう"],
    ["裁判所", "さいばんしょ"], ["消防署", "しょうぼうしょ"], ["郵便局", "ゆうびんきょく"],
    ["長方形", "ちょうほうけい"], ["三角形", "さんかくけい"], ["平行四辺形", "へいこうしへんけい"],
    ["食塩水", "しょくえんすい"], ["水溶液", "すいようえき"], ["豆電球", "まめでんきゅう"],
    ["注射器", "ちゅうしゃき"], ["石灰水", "せっかいすい"], ["尊敬語", "そんけいご"],
    ["謙譲語", "けんじょうご"], ["丁寧語", "ていねいご"], ["接続語", "せつぞくご"],
    ["経験値", "けいけんち"], ["総合テスト", "そうごうテスト"], ["学習方針", "がくしゅうほうしん"],
    ["算数", "さんすう"], ["国語", "こくご"], ["理科", "りか"], ["社会", "しゃかい"], ["英語", "えいご"],
    ["小学", "しょうがく"], ["年生", "ねんせい"], ["学年", "がくねん"], ["教科", "きょうか"],
    ["問題", "もんだい"], ["正解", "せいかい"], ["挑戦", "ちょうせん"], ["解説", "かいせつ"],
    ["修行", "しゅぎょう"], ["道場", "どうじょう"], ["特訓", "とっくん"], ["段位", "だんい"],
    ["師範代", "しはんだい"], ["累計", "るいけい"], ["最高", "さいこう"], ["連続", "れんぞく"],
    ["伝説", "でんせつ"], ["封印", "ふういん"], ["解放", "かいほう"], ["完全制覇", "かんぜんせいは"],
    ["制覇", "せいは"], ["冒険", "ぼうけん"], ["地図", "ちず"], ["大陸", "たいりく"], ["諸島", "しょとう"],
    ["作戦", "さくせん"], ["特性", "とくせい"], ["学習", "がくしゅう"], ["方針", "ほうしん"],
    ["計算", "けいさん"], ["面積", "めんせき"], ["体積", "たいせき"], ["速さ", "はやさ"],
    ["道のり", "みちのり"], ["時間", "じかん"], ["時刻", "じこく"], ["長さ", "ながさ"],
    ["分数", "ぶんすう"], ["割合", "わりあい"], ["単位", "たんい"], ["図形", "ずけい"],
    ["公式", "こうしき"], ["法則", "ほうそく"], ["昆虫", "こんちゅう"], ["植物", "しょくぶつ"],
    ["電気", "でんき"], ["回路", "かいろ"], ["電池", "でんち"], ["磁石", "じしゃく"],
    ["空気", "くうき"], ["金属", "きんぞく"], ["食塩", "しょくえん"], ["酸素", "さんそ"],
    ["支点", "してん"], ["力点", "りきてん"], ["作用点", "さようてん"], ["実験", "じっけん"],
    ["観察", "かんさつ"], ["天気", "てんき"], ["歴史", "れきし"], ["時代", "じだい"],
    ["農業", "のうぎょう"], ["水産業", "すいさんぎょう"], ["工業", "こうぎょう"],
    ["憲法", "けんぽう"], ["政治", "せいじ"], ["国会", "こっかい"], ["内閣", "ないかく"],
    ["選挙", "せんきょ"], ["主語", "しゅご"], ["述語", "じゅつご"], ["漢字", "かんじ"],
    ["部首", "ぶしゅ"], ["熟語", "じゅくご"], ["敬語", "けいご"], ["文章", "ぶんしょう"],
    ["将来", "しょうらい"], ["職業", "しょくぎょう"], ["気持ち", "きもち"], ["発音", "はつおん"],
    ["記憶", "きおく"], ["記録", "きろく"], ["効果音", "こうかおん"], ["表示", "ひょうじ"],
    ["変更", "へんこう"], ["確認", "かくにん"], ["獲得", "かくとく"], ["到達", "とうたつ"],
    ["成長", "せいちょう"], ["進化", "しんか"], ["現在", "げんざい"], ["項目", "こうもく"],
    ["全学年", "ぜんがくねん"], ["試験", "しけん"], ["満点", "まんてん"], ["合計", "ごうけい"]
  ];
  const FURI_MAP = Object.fromEntries(FURIGANA_DICT);
  const FURI_REGEX = new RegExp(FURIGANA_DICT.map(([k]) => k).join("|"), "g");

  function decorateFurigana(root) {
    if (!state.ui.furigana || !root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        const p = node.parentNode;
        if (!p) return NodeFilter.FILTER_REJECT;
        const tag = p.nodeName.toUpperCase();
        if (["SCRIPT", "STYLE", "RUBY", "RT", "RP", "INPUT", "TEXTAREA", "SVG", "TEXT"].includes(tag)) {
          return NodeFilter.FILTER_REJECT;
        }
        if (p.closest && p.closest("svg, ruby")) return NodeFilter.FILTER_REJECT;
        FURI_REGEX.lastIndex = 0;
        return FURI_REGEX.test(node.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    const nodes = [];
    let cur;
    while ((cur = walker.nextNode())) nodes.push(cur);

    nodes.forEach(textNode => {
      FURI_REGEX.lastIndex = 0;
      const text = textNode.nodeValue;
      const frag = document.createDocumentFragment();
      let lastIdx = 0;
      let match;
      while ((match = FURI_REGEX.exec(text)) !== null) {
        if (match.index > lastIdx) {
          frag.appendChild(document.createTextNode(text.slice(lastIdx, match.index)));
        }
        const ruby = document.createElement("ruby");
        ruby.textContent = match[0];
        const rt = document.createElement("rt");
        rt.textContent = FURI_MAP[match[0]];
        ruby.appendChild(rt);
        frag.appendChild(ruby);
        lastIdx = match.index + match[0].length;
      }
      if (lastIdx < text.length) {
        frag.appendChild(document.createTextNode(text.slice(lastIdx)));
      }
      textNode.parentNode.replaceChild(frag, textNode);
    });
  }

  function getPartnerId(profile) {
    if (!profile) return "fox";
    if (profile.partnerId && FX.PARTNERS.some(p => p.id === profile.partnerId)) {
      return profile.partnerId;
    }
    return "fox";
  }

  // =========================================================
  // 状態管理
  // =========================================================
  function loadState() {
    const defaultUi = {
      calmMode: false,
      soundEnabled: true,
      largeText: false,
      fontSize: "medium",
      furigana: true
    };
    const defaultGame = GAME.createInitialGameState();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.game) {
          const mergedUi = { ...defaultUi, ...(parsed.ui || {}) };
          if (!(parsed.ui && parsed.ui.fontSize) && mergedUi.largeText) {
            mergedUi.fontSize = "large";
          }
          return {
            profile: parsed.profile || null,
            ui: mergedUi,
            game: {
              ...defaultGame,
              ...parsed.game,
              subjectXp: { ...defaultGame.subjectXp, ...(parsed.game.subjectXp || {}) },
              stats: { ...defaultGame.stats, ...(parsed.game.stats || {}) },
              topicProgress: parsed.game.topicProgress || {},
              patternsTried: Array.isArray(parsed.game.patternsTried) ? parsed.game.patternsTried : [],
              unlockedTrophies: Array.isArray(parsed.game.unlockedTrophies) ? parsed.game.unlockedTrophies : []
            }
          };
        }
      }
    } catch (e) {
      console.warn("Load failed:", e);
    }
    return {
      profile: null,
      ui: defaultUi,
      game: defaultGame
    };
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn("Save failed:", e);
    }
  }

  const viewState = {
    currentView: state.profile ? "home" : "onboarding",
    onboardingStep: 1,
    draftProfile: state.profile
      ? JSON.parse(JSON.stringify(state.profile))
      : {
          name: "",
          grade: 1,
          partnerId: "fox",
          traits: [],
          interest: "dino",
          strengths: [],
          weaknesses: []
        },
    selectedSubject: "math",
    zoomedLandId: null,
    selectedGradeFilter: "all",
    selectedDomainFilter: "all",
    activeTopicId: null,
    studyMode: "explain",
    activePatternIdx: 0,
    quiz: null,
    finalExam: null,
    dojo: null, // { mode, subjectChoice, question, count, correct, combo, maxCombo, earnedXpBySub, timeLeft, timerId, finished }
    dojoSubjectChoice: "math",
    dojoGradeScope: "my_grade", // 'my_grade' | 'all_grades'
    recentQuestionKeys: [],
    trophyFilter: "all",
    checkedSteps: {},
    miniCheckResult: null,
    scratchOpen: false,
    penColor: "#272343"
  };

  // =========================================================
  // 効果音 & 音声読み上げ（Web Speech API：日本語＋英語ネイティブ）
  // =========================================================
  let audioCtx = null;
  function playTone(freq, duration = 0.14, delay = 0, type = "sine") {
    if (!state.ui.soundEnabled) return;
    try {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        audioCtx = new Ctx();
      }
      const now = audioCtx.currentTime + delay;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.11, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch (_) {}
  }

  function soundCorrect() {
    playTone(523.25, 0.11, 0, "triangle");
    playTone(659.25, 0.12, 0.09, "triangle");
    playTone(783.99, 0.18, 0.18, "triangle");
  }

  function soundFanfare() {
    playTone(523.25, 0.12, 0, "triangle");
    playTone(659.25, 0.12, 0.1, "triangle");
    playTone(783.99, 0.12, 0.2, "triangle");
    playTone(1046.5, 0.34, 0.3, "triangle");
  }

  function soundSwitch() {
    playTone(460, 0.08, 0, "sine");
  }

  function speakText(text, lang = "ja-JP") {
    if (!("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang;
      u.rate = lang.startsWith("en") ? 0.88 : 0.95;
      u.pitch = 1.05;
      window.speechSynthesis.speak(u);
    } catch (_) {}
  }

  // =========================================================
  // モーダル（右ポップアップ/トーストは廃止）
  // =========================================================
  function showModal(htmlContent) {
    document.getElementById("modal-body").innerHTML = htmlContent;
    document.getElementById("modal-overlay").hidden = false;
  }

  function closeModal() {
    document.getElementById("modal-overlay").hidden = true;
  }

  function grantReward({ xp = 0, subjectId = null, subjectXp = 0, stat = null, statDelta = 0, burstAt = null }) {
    state.game.xp += xp;
    if (!state.game.subjectXp) {
      state.game.subjectXp = { math: 0, japanese: 0, science: 0, social: 0, english: 0 };
    }
    if (subjectId && subjectXp > 0) {
      state.game.subjectXp[subjectId] = (state.game.subjectXp[subjectId] || 0) + subjectXp;
    }
    if (stat && state.game.stats[stat] !== undefined) {
      state.game.stats[stat] += statDelta;
    }
    const newTrophies = GAME.evaluateTrophies(state);
    saveState();
    updateChrome();

    if (burstAt && FX) {
      FX.burst(burstAt.x, burstAt.y, 24, 6.5);
      const popVal = subjectXp || xp;
      if (popVal > 0) FX.floatText(`+${popVal} EXP!`, burstAt.x, burstAt.y - 16, "#ff595e");
    }

    if (newTrophies.length > 0) {
      soundFanfare();
      if (FX) FX.fireworks(2);
      const t = newTrophies[0];
      showModal(`
        <div style="font-size:3.2rem;margin-bottom:8px;">${t.icon}</div>
        <h2 style="margin:0 0 8px;">トロフィーかくとく！</h2>
        <p style="font-size:1.15rem;font-weight:900;margin:0 0 6px;">${t.name}</p>
        <p style="margin:0;color:var(--ink-muted);font-weight:700;">${t.desc}</p>
      `);
    }
  }

  // =========================================================
  // UI同期
  // =========================================================
  function getFontSize() {
    const fs = state.ui && state.ui.fontSize;
    return (fs === "small" || fs === "medium" || fs === "large") ? fs : "medium";
  }

  function setFontSize(size) {
    if (size !== "small" && size !== "medium" && size !== "large") return;
    state.ui.fontSize = size;
    state.ui.largeText = size === "large";
    saveState();
    applyUiPrefs();
  }

  function applyUiPrefs() {
    const fs = getFontSize();
    const rootEl = document.documentElement;
    rootEl.classList.remove("font-sm", "font-md", "font-lg");
    rootEl.classList.add(fs === "small" ? "font-sm" : fs === "large" ? "font-lg" : "font-md");

    document.body.classList.toggle("calm-mode", Boolean(state.ui.calmMode));
    document.body.classList.toggle("large-text", fs === "large");
    if (FX) FX.setCalmMode(Boolean(state.ui.calmMode));

    document.querySelectorAll("[data-font-size]").forEach(btn => {
      const active = btn.getAttribute("data-font-size") === fs;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    const furiBtn = document.getElementById("btn-furigana-toggle");
    if (furiBtn) {
      furiBtn.setAttribute("aria-pressed", String(Boolean(state.ui.furigana)));
      furiBtn.classList.toggle("furi-active", Boolean(state.ui.furigana));
    }
    const calmBtn = document.getElementById("btn-calm-toggle");
    if (calmBtn) {
      calmBtn.setAttribute("aria-pressed", String(Boolean(state.ui.calmMode)));
      calmBtn.classList.toggle("calm-active", Boolean(state.ui.calmMode));
    }
    const soundBtn = document.getElementById("btn-sound-toggle");
    if (soundBtn) {
      soundBtn.textContent = state.ui.soundEnabled ? "🔊" : "🔇";
      soundBtn.setAttribute("aria-pressed", String(Boolean(state.ui.soundEnabled)));
    }
  }

  function updateChrome() {
    applyUiPrefs();
    const hasProfile = Boolean(state.profile);
    document.getElementById("top-status").hidden = !hasProfile;
    document.getElementById("bottom-nav").hidden = !hasProfile;

    if (hasProfile) {
      const ov = GAME.getOverallLevelInfo(state.game);
      const pill = document.getElementById("header-level-pill");
      document.getElementById("header-level").textContent = `総合 Lv.${ov.level}`;
      document.getElementById("header-crown").textContent = ov.isLevel100 ? "👑" : "⭐";
      pill.classList.toggle("is-100", ov.isLevel100);
    }

    document.querySelectorAll(".nav-item").forEach(btn => {
      const target = btn.getAttribute("data-view");
      const active =
        target === viewState.currentView ||
        (viewState.currentView === "study" && target === "curriculum");
      btn.classList.toggle("active", active);
    });
  }

  function stopDojoTimer() {
    if (viewState.dojo && viewState.dojo.timerId) {
      clearInterval(viewState.dojo.timerId);
      viewState.dojo.timerId = null;
    }
  }

  function navigate(view) {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    stopDojoTimer();
    viewState.currentView = view;
    window.scrollTo({ top: 0, behavior: state.ui.calmMode ? "auto" : "smooth" });
    render();
  }

  function render() {
    updateChrome();
    const main = document.getElementById("main-content");
    switch (viewState.currentView) {
      case "onboarding": renderOnboarding(main); break;
      case "home": renderHome(main); break;
      case "curriculum": renderAdventureMap(main); break;
      case "study": renderStudyArena(main); break;
      case "dojo": renderDojoView(main); break;
      case "final_exam": renderFinalExamView(main); break;
      case "policy": renderPolicyView(main); break;
      case "hero": renderHeroView(main); break;
      default: renderHome(main);
    }
    decorateFurigana(main);
  }

  function subjectBtnClass(subId) {
    if (subId === "math") return "btn-math";
    if (subId === "japanese") return "btn-jp";
    if (subId === "science") return "btn-sci";
    if (subId === "social") return "btn-soc";
    return "btn-en";
  }

  // =========================================================
  // 1. オンボーディング
  // =========================================================
  function renderOnboarding(root) {
    const step = viewState.onboardingStep;
    const d = viewState.draftProfile;
    const dots = [1, 2, 3, 4]
      .map(n => `<div class="step-dot ${n < step ? "done" : n === step ? "current" : ""}"></div>`)
      .join("");

    let bodyHtml = "";
    if (step === 1) {
      bodyHtml = `
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;">
          ${FX.mascotSvg("happy", 72)}
          <div>
            <h1 class="section-title" style="margin-bottom:2px;">ようこそ！ まなびクエストへ</h1>
            <p class="section-desc" style="margin:0;">5つの土地（算数・国語・理科・社会・英語）を制覇してLv.100をめざそう！</p>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="input-name">ニックネーム（よび名）</label>
          <input id="input-name" class="text-input" type="text" placeholder="例：ゆうき、あかり" value="${escapeHtml(d.name)}" maxlength="16" />
        </div>

        <div class="form-group">
          <label class="form-label">いまの学年</label>
          <div class="chip-grid compact">
            ${[1, 2, 3, 4, 5, 6].map(g => `
              <button type="button" class="chip-card ${d.grade === g ? "selected" : ""}" data-grade="${g}">
                <span class="chip-title">小学 ${g}年生</span>
              </button>
            `).join("")}
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">
            パートナーアイコン
            <span class="evolution-badge">
              ${FX.getGradeStage(d.grade) === 1 ? "小1〜2：ちび絵本スタイル" : FX.getGradeStage(d.grade) === 2 ? "小3〜4：冒険アニメスタイル" : "小5〜6：リアル精密スタイル"}
            </span>
          </label>
          <p class="section-desc" style="margin-bottom:8px;">学年が上がるほど、パートナーがカッコよくリアルに進化するよ！（学年をタップして見比べてみてね）</p>
          <div class="chip-grid compact">
            ${FX.PARTNERS.map(pt => `
              <button type="button" class="chip-card ${getPartnerId(d) === pt.id ? "selected" : ""}" data-partner="${pt.id}" style="align-items:center;text-align:center;">
                ${FX.partnerSvg(pt.id, d.grade, 66)}
                <span class="chip-title" style="margin-top:4px;font-size:0.86rem;">${pt.name}</span>
              </button>
            `).join("")}
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">ふりがなの表示・文字の大きさ</label>
          <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
            <button type="button" class="btn ${state.ui.furigana ? "btn-accent" : "btn-outline"} btn-sm" id="ob-furi-toggle">
              あ ふりがな：${state.ui.furigana ? "ON（表示する）" : "OFF（表示しない）"}
            </button>
            <div class="font-size-group" role="group" aria-label="文字の大きさ">
              <span class="font-size-label" aria-hidden="true">文字</span>
              <button type="button" class="font-size-btn ${getFontSize() === "small" ? "active" : ""}" data-font-size="small" aria-pressed="${getFontSize() === "small"}">小</button>
              <button type="button" class="font-size-btn ${getFontSize() === "medium" ? "active" : ""}" data-font-size="medium" aria-pressed="${getFontSize() === "medium"}">中</button>
              <button type="button" class="font-size-btn ${getFontSize() === "large" ? "active" : ""}" data-font-size="large" aria-pressed="${getFontSize() === "large"}">大</button>
            </div>
          </div>
        </div>`;
    } else if (step === 2) {
      bodyHtml = `
        <h1 class="section-title">🧩 じぶんの特性・学び方のタイプ</h1>
        <p class="section-desc">あてはまるものをいくつでも選んでね（おうちの人と選んでもOK！）。</p>
        <div class="chip-grid">
          ${PED.TRAITS.map(t => `
            <button type="button" class="chip-card ${d.traits.includes(t.id) ? "selected" : ""}" data-trait="${t.id}">
              <span class="chip-title">${t.icon} ${t.shortName}</span>
              <span class="chip-sub">${t.desc}</span>
            </button>
          `).join("")}
        </div>`;
    } else if (step === 3) {
      bodyHtml = `
        <h1 class="section-title">❤️ 好きなこと・ワクワクテーマ</h1>
        <p class="section-desc">選んだテーマが、5教科のストーリーや問題に大変身するよ！</p>
        <div class="chip-grid">
          ${PED.INTERESTS.map(it => `
            <button type="button" class="chip-card ${d.interest === it.id ? "selected" : ""}" data-interest="${it.id}">
              <span class="chip-title">${it.icon} ${it.name}</span>
              <span class="chip-sub">「${it.character}」や「${it.item}」が登場！</span>
            </button>
          `).join("")}
        </div>`;
    } else if (step === 4) {
      bodyHtml = `
        <h1 class="section-title">✨ とくいなこと・にがてなこと</h1>
        <p class="section-desc">にがてなところほど、わかりやすい教え方からスタートするよ！</p>
        <div class="form-group">
          <label class="form-label">とくいなこと</label>
          <div class="chip-grid">
            ${PED.STRENGTHS.map(s => `
              <button type="button" class="chip-card ${d.strengths.includes(s.id) ? "selected" : ""}" data-strength="${s.id}">
                <span class="chip-title">${s.icon} ${s.name}</span>
              </button>
            `).join("")}
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">にがてなこと</label>
          <div class="chip-grid">
            ${PED.WEAKNESSES.map(w => `
              <button type="button" class="chip-card ${d.weaknesses.includes(w.id) ? "selected" : ""}" data-weakness="${w.id}">
                <span class="chip-title">${w.icon} ${w.name}</span>
              </button>
            `).join("")}
          </div>
        </div>`;
    }

    root.innerHTML = `
      <div class="card">
        <div class="stepper">${dots}</div>
        <div style="font-size:0.84rem;font-weight:900;color:var(--royal);margin-bottom:8px;">ステップ ${step} / 4</div>
        ${bodyHtml}
        <div style="display:flex;justify-content:space-between;gap:12px;margin-top:22px;flex-wrap:wrap;">
          ${step > 1
            ? `<button class="btn btn-outline" id="ob-prev">← もどる</button>`
            : state.profile ? `<button class="btn btn-outline" id="ob-cancel">キャンセル</button>` : `<span></span>`}
          <button class="btn btn-primary" id="ob-next">
            ${step < 4 ? "つぎへ →" : "🗺️ ぼうけん地図へ出発！"}
          </button>
        </div>
      </div>`;

    if (step === 1) {
      root.querySelector("#input-name").addEventListener("input", e => { d.name = e.target.value; });
      root.querySelectorAll("[data-grade]").forEach(btn => btn.addEventListener("click", () => {
        d.grade = Number(btn.getAttribute("data-grade")); soundSwitch(); render();
      }));
      root.querySelectorAll("[data-partner]").forEach(btn => btn.addEventListener("click", () => {
        d.partnerId = btn.getAttribute("data-partner"); soundSwitch(); render();
      }));
      root.querySelector("#ob-furi-toggle").addEventListener("click", () => {
        state.ui.furigana = !state.ui.furigana;
        saveState();
        render();
      });
      root.querySelectorAll("[data-font-size]").forEach(btn => btn.addEventListener("click", () => {
        setFontSize(btn.getAttribute("data-font-size"));
        soundSwitch();
      }));
    } else if (step === 2) {
      root.querySelectorAll("[data-trait]").forEach(btn => btn.addEventListener("click", () => {
        toggleInArray(d.traits, btn.getAttribute("data-trait")); soundSwitch(); render();
      }));
    } else if (step === 3) {
      root.querySelectorAll("[data-interest]").forEach(btn => btn.addEventListener("click", () => {
        d.interest = btn.getAttribute("data-interest"); soundSwitch(); render();
      }));
    } else if (step === 4) {
      root.querySelectorAll("[data-strength]").forEach(btn => btn.addEventListener("click", () => {
        toggleInArray(d.strengths, btn.getAttribute("data-strength")); soundSwitch(); render();
      }));
      root.querySelectorAll("[data-weakness]").forEach(btn => btn.addEventListener("click", () => {
        toggleInArray(d.weaknesses, btn.getAttribute("data-weakness")); soundSwitch(); render();
      }));
    }

    const prev = root.querySelector("#ob-prev");
    if (prev) prev.addEventListener("click", () => { viewState.onboardingStep--; render(); });
    const cancel = root.querySelector("#ob-cancel");
    if (cancel) cancel.addEventListener("click", () => navigate("home"));

    root.querySelector("#ob-next").addEventListener("click", e => {
      if (step === 1 && !d.name.trim()) d.name = "ぼうけん者";
      if (step < 4) {
        viewState.onboardingStep++;
        soundSwitch();
        render();
      } else {
        const isFirst = !state.profile;
        state.profile = JSON.parse(JSON.stringify(viewState.draftProfile));
        const policy = PED.generateStudyPolicy(state.profile);
        if (isFirst) {
          state.ui.calmMode = policy.recommendedUI.calmMode;
          state.ui.soundEnabled = !policy.recommendedUI.muteSound;
          state.ui.largeText = policy.recommendedUI.largeText;
          if (state.ui.furigana === undefined) state.ui.furigana = state.profile.grade <= 3;
        }
        saveState();
        if (isFirst) {
          grantReward({
            xp: 20, stat: "effort", statDelta: 3,
            burstAt: { x: e.clientX || window.innerWidth / 2, y: e.clientY || 240 }
          });
        }
        navigate("curriculum");
      }
    });
  }

  // =========================================================
  // 2. ホーム画面（5教科ワールド進捗サマリー）
  // =========================================================
  function renderHome(root) {
    const p = state.profile;
    const policy = PED.generateStudyPolicy(p);
    const ov = GAME.getOverallLevelInfo(state.game);

    const mascotMood = ov.isLevel100 ? "king" : ov.allSubjectsLv99 ? "cheer" : "happy";
    const mascotLine = ov.isLevel100
      ? `すごいぞ ${p.name}！伝説のレベル100「小学生マスター」だ！！`
      : ov.allSubjectsLv99
        ? `5つの土地すべてLv.99達成！中央の「伝説の城」の封印がとけたよ！`
        : `5つの土地すべてでLv.99になると、伝説の「Lv.100試験」が解放されるよ！`;

    root.innerHTML = `
      <section class="hero-banner">
        <div class="hero-left">
          ${FX.partnerSvg(getPartnerId(p), p.grade, 86)}
          <div>
            <div style="font-size:0.84rem;font-weight:900;color:var(--royal);">
              小学${p.grade}年生（${FX.getGradeStage(p.grade) === 1 ? "ちび期" : FX.getGradeStage(p.grade) === 2 ? "成長期" : "リアル進化期"}） ／ ${ov.title}
            </div>
            <h1 style="margin:2px 0;font-size:1.38rem;">${escapeHtml(p.name)}さんのぼうけん基地</h1>
            <div class="speech-bubble">💬 ${escapeHtml(mascotLine)}</div>
          </div>
        </div>
        <div style="text-align:center;">
          <div style="font-size:0.78rem;font-weight:900;color:var(--ink-muted);">総合レベル</div>
          <div style="font-size:2.1rem;font-weight:900;line-height:1.1;color:var(--ink);">
            ${ov.isLevel100 ? "👑 " : ""}Lv.${ov.level}<span style="font-size:0.95rem;color:var(--ink-muted);"> / 100</span>
          </div>
          <button class="btn btn-primary btn-sm" id="home-open-map" style="margin-top:8px;">🗺️ ぼうけん地図をひらく</button>
          <button class="btn btn-accent btn-sm" id="home-open-dojo" style="margin-top:6px;">🥋 修行ゾーンへ</button>
          <button class="btn btn-outline btn-sm" id="home-open-policy" style="margin-top:6px;">🧭 作戦を見る</button>
        </div>
      </section>

      <h2 class="section-title">🌍 5つの教科の土地（すべて Lv.99 で中央の城が解放！）</h2>
      <div class="subject-world-grid">
        ${CUR.SUBJECTS.map(sub => {
          const info = ov.subjects[sub.id];
          return `
            <div class="world-card ${sub.id}">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span style="font-size:1.25rem;font-weight:900;">${sub.icon} ${sub.name}</span>
                <span class="world-lv-pill ${info.isMaxed ? "maxed" : ""}">
                  ${info.isMaxed ? "🌟 Lv.99 MAX" : `Lv.${info.level} / 99`}
                </span>
              </div>
              <div style="font-size:0.82rem;font-weight:800;color:var(--ink-muted);">${sub.landName}</div>
              <div>
                <div style="display:flex;justify-content:space-between;font-size:0.78rem;font-weight:800;margin-bottom:4px;">
                  <span>項目：${info.cleared}/${info.total}クリア</span>
                  <span>${info.isMaxed ? "MAX!" : `次Lvまであと ${info.neededLevelXp - info.currentLevelXp} EXP`}</span>
                </div>
                <div class="lv-meter-bg">
                  <div class="lv-meter-fill ${sub.id}" style="width:${info.isMaxed ? 100 : info.nextPercent}%"></div>
                </div>
              </div>
              <button class="btn ${subjectBtnClass(sub.id)} btn-sm btn-block" data-open-land="${sub.id}">
                🗺️ ${sub.landName}へ行く
              </button>
            </div>
          `;
        }).join("")}
      </div>

      <section class="final-exam-banner">
        <div style="max-width:560px;">
          <div style="font-size:0.84rem;font-weight:900;color:#ffe066;margin-bottom:4px;">
            ${ov.allSubjectsLv99 ? "🔓 封印解除！ 最終チャレンジ" : "🔒 封印中（解放条件：5教科すべてLv.99）"}
          </div>
          <h2 style="margin:0 0 6px;font-size:1.3rem;">
            ${ov.isLevel100 ? "👑 レベル100 完全制覇おめでとう！！" : "小学生ぜんぶの分野 総合テスト（100点満点）"}
          </h2>
          <p style="margin:0;font-size:0.9rem;opacity:0.92;">
            ${ov.allSubjectsLv99
              ? `全5教科がLv.99になりました！100点満点を取って伝説のLv.100になろう！（最高：${ov.bestScore}点）`
              : `現在 ${ov.maxedCount} / 5 教科がLv.99。あと ${5 - ov.maxedCount} 教科クリアで挑戦できるよ！`}
          </p>
        </div>
        <button class="btn ${ov.allSubjectsLv99 ? "btn-accent" : "btn-outline"}" id="home-go-exam">
          ${ov.allSubjectsLv99 ? "👑 Lv.100試験へ！" : "🔒 解放条件を見る"}
        </button>
      </section>
    `;

    root.querySelector("#home-open-map").addEventListener("click", () => navigate("curriculum"));
    root.querySelector("#home-open-dojo").addEventListener("click", () => { viewState.dojo = null; navigate("dojo"); });
    root.querySelector("#home-open-policy").addEventListener("click", () => navigate("policy"));
    root.querySelectorAll("[data-open-land]").forEach(btn => btn.addEventListener("click", () => {
      viewState.selectedSubject = btn.getAttribute("data-open-land");
      viewState.selectedGradeFilter = "all";
      viewState.selectedDomainFilter = "all";
      soundSwitch();
      navigate("curriculum");
    }));
    root.querySelector("#home-go-exam").addEventListener("click", () => navigate("final_exam"));
  }

  // =========================================================
  // 3. 地図形式のぼうけんMAP（5つの土地 ＋ 中央のLv.100キャッスル）
  // =========================================================
  function renderWorldMapSvg(ov, selectedSubId) {
    const m = ov.subjects.math;
    const jp = ov.subjects.japanese;
    const sc = ov.subjects.science;
    const so = ov.subjects.social;
    const en = ov.subjects.english;
    const unlocked = ov.allSubjectsLv99;
    const zoomed = viewState.zoomedLandId;

    const lands = [
      { id: "english", info: en, cx: 410, cy: 94, label: "英語・ハロー諸島", icon: "🔤" },
      { id: "math", info: m, cx: 155, cy: 192, label: "算数・ピラミッド", icon: "📐" },
      { id: "japanese", info: jp, cx: 665, cy: 192, label: "国語・コトバの森", icon: "📖" },
      { id: "science", info: sc, cx: 175, cy: 386, label: "理科・実験島", icon: "🔬" },
      { id: "social", info: so, cx: 645, cy: 386, label: "社会・歴史大陸", icon: "🗾" }
    ];

    // 2倍拡大中の島は最後に描画して最前面に表示！
    const orderedLands = [...lands].sort((a, b) => (a.id === zoomed ? 1 : b.id === zoomed ? -1 : 0));

    const renderLandNode = (ld) => {
      const isZoomed = zoomed === ld.id;
      const isDimmed = zoomed && !isZoomed;
      const isSel = selectedSubId === ld.id;
      return `
        <g class="map-land-group ${isSel ? "selected-land" : ""} ${isZoomed ? "map-land-zoomed" : ""} ${isDimmed ? "map-land-dimmed" : ""}" data-map-land="${ld.id}">
          ${FX.islandArtSvg(ld.id, ld.info.level, ld.cx, ld.cy)}
          ${ld.info.isMaxed ? `<text x="${ld.cx}" y="${ld.cy - 46}" text-anchor="middle" font-size="22">🚩</text>` : ""}
          <rect x="${ld.cx - 68}" y="${ld.cy + 22}" width="136" height="40" rx="12" fill="#ffffff" stroke="#272343" stroke-width="2.5"/>
          <text x="${ld.cx}" y="${ld.cy + 39}" text-anchor="middle" font-size="13" font-weight="bold" fill="#272343">${ld.icon} ${ld.label}</text>
          <text x="${ld.cx}" y="${ld.cy + 55}" text-anchor="middle" font-size="11.5" font-weight="bold" fill="${ld.info.isMaxed ? "#0b805e" : "#5f5b78"}">
            ${ld.info.isMaxed ? "★ Lv.99 MAX!" : `Lv.${ld.info.level} / 99 (${ld.info.cleared}/${ld.info.total})`}
          </text>
        </g>`;
    };

    return `
      <div class="adventure-map-wrap">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px;padding:0 6px;">
          <span style="background:#fff;border:2px solid #272343;border-radius:999px;padding:3px 12px;font-weight:900;font-size:0.82rem;">
            🗺️ 島をタップすると 2倍拡大表示！
          </span>
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
            ${zoomed ? `<button class="btn btn-outline btn-sm" id="btn-map-unzoom" style="padding:4px 12px;font-size:0.8rem;">🔎 拡大をもどす</button>` : ""}
            <button class="btn btn-accent btn-sm" id="btn-island-before-after" style="padding:4px 12px;font-size:0.8rem;">
              ✨ 進化ビフォーアフターを見る
            </button>
            <span style="background:#ffe066;border:2px solid #272343;border-radius:999px;padding:3px 12px;font-weight:900;font-size:0.82rem;">
              制覇：${ov.maxedCount} / 5 大陸
            </span>
          </div>
        </div>

        <svg class="adventure-map-svg" viewBox="0 0 820 500" role="img" aria-label="5教科のぼうけんワールド地図">
          <!-- 海の波模様 -->
          <path d="M40 70 Q65 60 90 70 T140 70" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="3" stroke-linecap="round"/>
          <path d="M660 80 Q685 70 710 80 T760 80" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="3" stroke-linecap="round"/>
          <path d="M350 472 Q380 462 410 472 T470 472" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="3" stroke-linecap="round"/>

          <!-- 5つの土地から中央の砦への冒険ルート（点線） -->
          <path d="M160 192 Q285 235 410 282" fill="none" stroke="${m.isMaxed ? "#ffe066" : "#ffffff"}" stroke-width="4.5" stroke-dasharray="8 8"/>
          <path d="M660 192 Q535 235 410 282" fill="none" stroke="${jp.isMaxed ? "#ffe066" : "#ffffff"}" stroke-width="4.5" stroke-dasharray="8 8"/>
          <path d="M180 386 Q295 335 410 282" fill="none" stroke="${sc.isMaxed ? "#ffe066" : "#ffffff"}" stroke-width="4.5" stroke-dasharray="8 8"/>
          <path d="M640 386 Q525 335 410 282" fill="none" stroke="${so.isMaxed ? "#ffe066" : "#ffffff"}" stroke-width="4.5" stroke-dasharray="8 8"/>
          <path d="M410 148 L410 212" fill="none" stroke="${en.isMaxed ? "#ffe066" : "#ffffff"}" stroke-width="4.5" stroke-dasharray="8 8"/>

          <!-- 中央：Lv.100 ラスボスの砦（解放前は「？」で封印） -->
          <g class="${unlocked ? "map-castle-unlocked" : "map-castle-locked"} ${zoomed ? "map-land-dimmed" : ""}" id="map-castle-node">
            ${FX.bossFortressMapSvg(410, 282, unlocked, ov.isLevel100)}
          </g>

          <!-- 5つの島（拡大中の島は最前面に描画！） -->
          ${orderedLands.map(renderLandNode).join("")}
        </svg>
      </div>`;
  }

  function renderAdventureMap(root) {
    const ov = GAME.getOverallLevelInfo(state.game);
    const subId = viewState.selectedSubject;
    const subMeta = CUR.SUBJECTS.find(s => s.id === subId);
    const subInfo = ov.subjects[subId];
    const gFilter = viewState.selectedGradeFilter;
    const dFilter = viewState.selectedDomainFilter;
    const domains = CUR.DOMAINS_BY_SUBJECT[subId] || [];

    const filtered = CUR.TOPICS.filter(t => {
      if (t.subject !== subId) return false;
      const okGrade = gFilter === "all" || t.grade === gFilter;
      const okDomain = dFilter === "all" || t.domain === dFilter;
      return okGrade && okDomain;
    });

    const curStage = FX.getIslandStage(subInfo.level);
    const nextEvoLv = curStage === 1 ? 25 : curStage === 2 ? 50 : curStage === 3 ? 80 : null;
    const nextEvoName = curStage === 1 ? "立体" : curStage === 2 ? "3D高精細立体画像" : curStage === 3 ? "リアル立体画像" : null;

    root.innerHTML = `
      ${renderWorldMapSvg(ov, subId)}

      <section class="card" id="land-detail-card">
        <!-- 島タップ時の拡大ビュー＆状態ステータス -->
        <div class="island-spotlight">
          <div class="island-spotlight-visual">
            ${FX.islandLargePreviewHtml(subId, subInfo.level)}
            <span class="island-stage-ribbon">Stage ${curStage}：${FX.getIslandStageName(curStage).split("：")[1]}</span>
          </div>
          <div class="island-spotlight-info">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
              <div>
                <div style="font-size:0.8rem;font-weight:900;color:var(--royal);">🏝️ 島の拡大ビュー＆現在の状態</div>
                <h1 class="section-title" style="margin:2px 0 0;">${subMeta.icon} ${subMeta.landName}（${subMeta.name}）</h1>
              </div>
              <span class="world-lv-pill ${subInfo.isMaxed ? "maxed" : ""}">
                ${subInfo.isMaxed ? "🌟 Lv.99 MAX!" : `Lv.${subInfo.level} / 99`}
              </span>
            </div>

            <div class="island-status-chips">
              <span class="tag ${subId}">🚩 クリア：${subInfo.cleared} / ${subInfo.total}項目</span>
              <span class="tag">★ 星：${subInfo.totalStars} / ${subInfo.maxStars}</span>
              <span class="tag">${nextEvoLv ? `⬆️ つぎの進化（？）まであと ${nextEvoLv - subInfo.level} Lv！` : "👑 最終進化「リアル立体画像」達成！"}</span>
            </div>

            <div>
              <div style="display:flex;justify-content:space-between;font-size:0.8rem;font-weight:800;margin-bottom:4px;">
                <span>次のレベルまでの経験値</span>
                <span>${subInfo.isMaxed ? "MAX!" : `あと ${subInfo.neededLevelXp - subInfo.currentLevelXp} EXP`}</span>
              </div>
              <div class="lv-meter-bg">
                <div class="lv-meter-fill ${subId}" style="width:${subInfo.isMaxed ? 100 : subInfo.nextPercent}%"></div>
              </div>
            </div>

            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:2px;">
              <button class="btn btn-accent btn-sm" id="btn-spotlight-compare">✨ 4段階ビフォーアフター比較</button>
              <button class="btn btn-soft btn-sm" id="btn-spotlight-dojo">🥋 ${subMeta.name}を修行ゾーンで鍛える</button>
            </div>
          </div>
        </div>

        <div class="grade-tabs">
          <button class="grade-tab ${gFilter === "all" ? "active" : ""}" data-gf="all">全学年</button>
          ${[1, 2, 3, 4, 5, 6].map(g => `
            <button class="grade-tab ${gFilter === g ? "active" : ""}" data-gf="${g}">小${g}</button>
          `).join("")}
        </div>

        <div class="domain-filter">
          ${domains.map(dom => `
            <button class="domain-pill ${dFilter === dom.id ? "active" : ""}" data-df="${dom.id}">
              ${dom.icon} ${dom.name}
            </button>
          `).join("")}
        </div>

        ${filtered.length > 0
          ? `<div class="topic-grid">${filtered.map(renderTopicCardHtml).join("")}</div>`
          : `<div class="card-soft" style="text-align:center;padding:22px;">
               <p style="margin:0 0 10px;font-weight:800;">この学年のクエストは「全学年」タブから見られるよ！</p>
               <button class="btn btn-soft btn-sm" id="reset-filters">この土地の全クエストを表示</button>
             </div>`
        }
      </section>
    `;

    const openCompareModal = () => {
      const curSt = FX.getIslandStage(subInfo.level);
      const unlockLv = { 1: 1, 2: 25, 3: 50, 4: 80 };
      showModal(`
        <h2 style="margin:0 0 6px;">✨ ${subMeta.icon} ${subMeta.landName} 進化ビフォーアフター</h2>
        <p style="margin:0 0 10px;font-size:0.86rem;color:var(--ink-muted);font-weight:700;">
          いまのレベル（Lv.${subInfo.level}）までに到達した進化が見られるよ！つぎの進化はレベルを上げてのお楽しみ！
        </p>
        <div class="evo-compare-grid">
          ${[1, 2, 3, 4].map(st => {
            const revealed = st <= curSt;
            return `
              <div class="evo-stage-card ${curSt === st ? "active-stage" : ""}">
                ${revealed
                  ? `<div style="background:linear-gradient(180deg,#8be0ff,#3ca6e0);border-radius:12px;overflow:hidden;margin-bottom:6px;">
                       ${FX.islandLargePreviewHtml(subId, 1, st)}
                     </div>`
                  : `<div class="mystery-box">
                       <div class="mystery-q">？</div>
                       <div style="font-size:0.72rem;font-weight:800;margin-top:4px;">🔒 Lv.${unlockLv[st]}で解放</div>
                     </div>`
                }
                <div style="font-size:0.78rem;font-weight:900;color:${revealed && st >= 3 ? "var(--royal)" : "var(--ink)"};">
                  Stage ${st}${curSt === st ? "（いまここ！）" : ""}
                </div>
                <div style="font-size:0.74rem;font-weight:700;color:var(--ink-muted);">
                  ${revealed ? FX.getIslandStageName(st) : `Lv.${unlockLv[st]}〜：？？？`}
                </div>
              </div>`;
          }).join("")}
        </div>
      `);
      decorateFurigana(document.getElementById("modal-body"));
      soundSwitch();
    };

    root.querySelector("#btn-island-before-after").addEventListener("click", openCompareModal);
    root.querySelector("#btn-spotlight-compare").addEventListener("click", openCompareModal);
    root.querySelector("#btn-spotlight-dojo").addEventListener("click", () => {
      viewState.dojoSubjectChoice = subId;
      viewState.dojo = null;
      navigate("dojo");
    });

    const unzoomBtn = root.querySelector("#btn-map-unzoom");
    if (unzoomBtn) {
      unzoomBtn.addEventListener("click", () => {
        viewState.zoomedLandId = null;
        soundSwitch();
        render();
      });
    }

    root.querySelectorAll("[data-map-land]").forEach(el => {
      el.addEventListener("click", () => {
        const landId = el.getAttribute("data-map-land");
        viewState.zoomedLandId = viewState.zoomedLandId === landId ? null : landId;
        viewState.selectedSubject = landId;
        viewState.selectedGradeFilter = "all";
        viewState.selectedDomainFilter = "all";
        soundSwitch();
        render();
      });
    });

    root.querySelector("#map-castle-node").addEventListener("click", () => {
      soundSwitch();
      navigate("final_exam");
    });

    root.querySelectorAll("[data-gf]").forEach(btn => btn.addEventListener("click", () => {
      const val = btn.getAttribute("data-gf");
      viewState.selectedGradeFilter = val === "all" ? "all" : Number(val);
      render();
    }));

    root.querySelectorAll("[data-df]").forEach(btn => btn.addEventListener("click", () => {
      viewState.selectedDomainFilter = btn.getAttribute("data-df");
      render();
    }));

    const resetBtn = root.querySelector("#reset-filters");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        viewState.selectedGradeFilter = "all";
        viewState.selectedDomainFilter = "all";
        render();
      });
    }

    root.querySelectorAll("[data-start-topic]").forEach(btn => btn.addEventListener("click", () => {
      openTopic(btn.getAttribute("data-start-topic"), btn.getAttribute("data-start-mode"));
    }));
  }

  function renderTopicCardHtml(topic) {
    const prog = (state.game.topicProgress && state.game.topicProgress[topic.id]) || { stars: 0, clears: 0 };
    const isCleared = prog.clears > 0;
    const starsStr = "★".repeat(prog.stars) + "☆".repeat(3 - prog.stars);

    return `
      <div class="topic-card ${isCleared ? "cleared" : ""}">
        <div class="topic-head">
          <div style="display:flex;gap:10px;align-items:center;">
            <span style="font-size:1.8rem;">${topic.icon}</span>
            <div>
              <div class="topic-meta">小${topic.grade} ${isCleared ? `<span class="clear-ribbon">CLEAR!</span>` : ""}</div>
              <h3 class="topic-title">${topic.title}</h3>
            </div>
          </div>
          <span class="mastery-stars">${starsStr}</span>
        </div>
        <p style="margin:0;font-size:0.85rem;color:var(--ink-muted);font-weight:600;flex:1;">${topic.subtitle}</p>
        <div style="display:flex;gap:8px;margin-top:4px;">
          <button class="btn btn-soft btn-sm" style="flex:1;" data-start-topic="${topic.id}" data-start-mode="explain">
            🔍 しくみ
          </button>
          <button class="btn ${subjectBtnClass(topic.subject)} btn-sm" style="flex:1;" data-start-topic="${topic.id}" data-start-mode="practice">
            🎮 クエスト
          </button>
        </div>
      </div>`;
  }

  function openTopic(topicId, mode = "explain") {
    viewState.activeTopicId = topicId;
    viewState.studyMode = mode;
    viewState.activePatternIdx = 0;
    viewState.quiz = null;
    viewState.scratchOpen = false;
    if (mode === "practice") {
      initQuizSession(topicId);
    } else {
      recordPatternTried(PED.generateStudyPolicy(state.profile).orderedPatternIds[0]);
    }
    navigate("study");
  }

  function recordPatternTried(patternId) {
    if (!state.game.patternsTried) state.game.patternsTried = [];
    if (!state.game.patternsTried.includes(patternId)) {
      state.game.patternsTried.push(patternId);
      GAME.evaluateTrophies(state);
      saveState();
    }
  }

  // =========================================================
  // 4. 学習アリーナ（10パターン解説 ＋ 音声読み上げ ＋ おえかきメモ）
  // =========================================================
  function renderStudyArena(root) {
    const topic = CUR.getTopicById(viewState.activeTopicId);
    if (!topic) { navigate("curriculum"); return; }
    const policy = PED.generateStudyPolicy(state.profile);

    root.innerHTML = `
      <div class="arena-header">
        <button class="btn btn-outline btn-sm" id="arena-back">← 地図へもどる</button>
        <div class="mode-switch">
          <button class="mode-btn ${viewState.studyMode === "explain" ? "active" : ""}" id="mode-explain">
            🔍 10パターン解説
          </button>
          <button class="mode-btn ${viewState.studyMode === "practice" ? "active" : ""}" id="mode-practice">
            🎮 クエスト挑戦
          </button>
        </div>
      </div>

      <div class="card" style="padding:16px 20px;">
        <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
          <span style="font-size:1.9rem;">${topic.icon}</span>
          <div style="flex:1;">
            <div style="font-size:0.8rem;font-weight:900;color:var(--royal);">小学${topic.grade}年生</div>
            <h1 style="margin:0;font-size:1.25rem;">${topic.title}</h1>
          </div>
        </div>
        <div style="margin-top:8px;font-size:0.9rem;background:var(--surface-soft);padding:8px 12px;border-radius:12px;font-weight:700;">
          💡 核となるしくみ：${topic.coreConcept}
        </div>
      </div>

      <div id="arena-body"></div>
    `;

    root.querySelector("#arena-back").addEventListener("click", () => navigate("curriculum"));
    root.querySelector("#mode-explain").addEventListener("click", () => { viewState.studyMode = "explain"; render(); });
    root.querySelector("#mode-practice").addEventListener("click", () => {
      viewState.studyMode = "practice";
      if (!viewState.quiz) initQuizSession(topic.id);
      render();
    });

    const bodyEl = root.querySelector("#arena-body");
    if (viewState.studyMode === "explain") {
      renderTenPatternExplainer(bodyEl, topic, policy);
    } else {
      renderPracticeQuiz(bodyEl, topic, policy);
    }
  }

  function renderTenPatternExplainer(container, topic, policy) {
    const orderedIds = policy.orderedPatternIds;
    const currentId = orderedIds[viewState.activePatternIdx] || orderedIds[0];
    const content = topic.getPatterns(policy.interest)[currentId];

    container.innerHTML = `
      <div class="pattern-bar">
        ${orderedIds.map((pid, idx) => {
          const meta = PED.PATTERN_MAP[pid];
          return `
            <button class="pattern-chip ${idx === viewState.activePatternIdx ? "active" : ""} ${idx < 3 ? "recommended" : ""}" data-pidx="${idx}">
              ${meta.icon} ${meta.name} ${idx < 3 ? "★" : ""}
            </button>
          `;
        }).join("")}
      </div>

      <div class="mechanism-box">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
          <div class="mechanism-badge" style="margin:0;">
            ${viewState.activePatternIdx < 3 ? "✨ あなたにおすすめ" : "🔄 べつの角度"}（${viewState.activePatternIdx + 1} / 10）
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-outline btn-sm" id="btn-read-jp">🔊 せつめいを読む</button>
            ${content.speakEn ? `<button class="btn btn-en btn-sm" id="btn-read-en">🗣️ 英語をきく</button>` : ""}
          </div>
        </div>

        <h2 style="margin:0 0 6px;font-size:1.22rem;">${content.title}</h2>
        ${content.usageTag ? `<div class="usage-tag-pill">${content.usageTag}</div>` : ""}
        <p style="margin:0 0 12px;font-size:1.03rem;font-weight:800;">${content.lead}</p>

        <div class="visual-stage-wrap">
          <button class="btn btn-outline btn-sm anim-replay-btn" id="btn-replay-anim" title="アニメーションを最初から再生">
            ▶️ もういちど再生
          </button>
          <div class="visual-stage" id="anim-visual-stage">${content.visual}</div>
        </div>

        ${content.interactiveType === "minicheck" && content.miniCheck ? `
          <div class="mini-check-box">
            <div style="font-weight:900;margin-bottom:8px;">🎮 ${content.miniCheck.prompt}</div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn btn-sci btn-sm" id="mini-opt-ok">${content.miniCheck.correctLabel}</button>
              <button class="btn btn-outline btn-sm" id="mini-opt-ng">${content.miniCheck.wrongLabel}</button>
            </div>
            ${viewState.miniCheckResult ? `
              <div class="feedback-banner ${viewState.miniCheckResult.ok ? "ok" : "retry"}" style="margin-top:10px;padding:10px 12px;">
                ${viewState.miniCheckResult.msg}
              </div>
            ` : ""}
          </div>
        ` : ""}

        <ol class="step-list">
          ${content.steps.map((st, idx) => {
            const isCheck = content.interactiveType === "checklist";
            const ckKey = `${topic.id}_${currentId}_${idx}`;
            const done = Boolean(viewState.checkedSteps[ckKey]);
            return `
              <li class="step-item ${isCheck ? "checkable" : ""} ${done ? "checked" : ""}" ${isCheck ? `data-step-check="${ckKey}"` : ""}>
                <span class="step-num">${isCheck ? (done ? "✓" : idx + 1) : idx + 1}</span>
                <span>${st} ${isCheck ? `<small style="color:var(--ink-muted);">（${done ? "できた！" : "タップでチェック"}）</small>` : ""}</span>
              </li>`;
          }).join("")}
        </ol>

        <div class="switch-helper-bar">
          <div style="display:flex;align-items:center;gap:10px;">
            ${FX.mascotSvg("think", 56)}
            <div>
              <strong>ピンとこなくても大丈夫！</strong>
              <div style="font-size:0.84rem;color:var(--ink-muted);font-weight:700;">別の教え方に切り替えると「ひらめき力」がアップするよ！</div>
            </div>
          </div>
          <button class="btn btn-accent" id="btn-next-pattern">🔄 別の教え方に変える</button>
        </div>

        <div style="margin-top:16px;">
          <button class="btn btn-primary btn-block" id="btn-go-practice">
            🎮 わかった！クエスト問題に挑戦する（${policy.sessionLength}問）
          </button>
        </div>
      </div>
    `;

    const replayBtn = container.querySelector("#btn-replay-anim");
    if (replayBtn) {
      replayBtn.addEventListener("click", () => {
        const stage = container.querySelector("#anim-visual-stage");
        if (!stage) return;
        const html = stage.innerHTML;
        stage.innerHTML = "";
        void stage.offsetWidth;
        stage.innerHTML = html;
        decorateFurigana(stage);
        soundSwitch();
      });
    }

    container.querySelector("#btn-read-jp").addEventListener("click", () => {
      speakText(`${content.lead}。${content.steps.join("。")}`, "ja-JP");
    });

    const enBtn = container.querySelector("#btn-read-en");
    if (enBtn && content.speakEn) {
      enBtn.addEventListener("click", () => speakText(content.speakEn, "en-US"));
    }

    container.querySelectorAll("[data-step-check]").forEach(el => {
      el.addEventListener("click", () => {
        const k = el.getAttribute("data-step-check");
        viewState.checkedSteps[k] = !viewState.checkedSteps[k];
        soundSwitch();
        render();
      });
    });

    const miniOk = container.querySelector("#mini-opt-ok");
    if (miniOk && content.miniCheck) {
      miniOk.addEventListener("click", e => {
        viewState.miniCheckResult = { ok: true, msg: content.miniCheck.successMsg };
        soundCorrect();
        if (FX) FX.burst(e.clientX, e.clientY, 18, 6);
        render();
      });
    }
    const miniNg = container.querySelector("#mini-opt-ng");
    if (miniNg && content.miniCheck) {
      miniNg.addEventListener("click", () => {
        viewState.miniCheckResult = { ok: false, msg: "🌱 おしい！勘じゃなくて「しくみのルール」を使うのがポイントだよ。もう片方を押してみよう！" };
        soundSwitch();
        render();
      });
    }

    container.querySelectorAll("[data-pidx]").forEach(btn => btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-pidx"));
      if (idx !== viewState.activePatternIdx) {
        viewState.activePatternIdx = idx;
        viewState.miniCheckResult = null;
        soundSwitch();
        recordPatternTried(orderedIds[idx]);
        render();
      }
    }));

    container.querySelector("#btn-next-pattern").addEventListener("click", e => {
      viewState.activePatternIdx = (viewState.activePatternIdx + 1) % orderedIds.length;
      viewState.miniCheckResult = null;
      soundSwitch();
      recordPatternTried(orderedIds[viewState.activePatternIdx]);
      grantReward({ xp: 5, stat: "spark", statDelta: 2, burstAt: { x: e.clientX, y: e.clientY } });
      render();
    });

    container.querySelector("#btn-go-practice").addEventListener("click", () => {
      viewState.studyMode = "practice";
      initQuizSession(topic.id);
      render();
    });
  }

  function rememberQuestionKey(key) {
    if (!key) return;
    viewState.recentQuestionKeys.push(key);
    if (viewState.recentQuestionKeys.length > 120) {
      viewState.recentQuestionKeys.shift();
    }
  }

  function initQuizSession(topicId) {
    const topic = CUR.getTopicById(topicId);
    const policy = PED.generateStudyPolicy(state.profile);
    const problems = [];
    const sessionSeen = new Set();
    for (let i = 0; i < policy.sessionLength; i++) {
      let chosen = null;
      for (let attempt = 0; attempt < 25; attempt++) {
        const candidate = topic.generateProblem(policy.interest);
        const key = `${topic.id}::${candidate.formula}::${candidate.answer}`;
        chosen = candidate;
        if (!sessionSeen.has(key) && !viewState.recentQuestionKeys.includes(key)) {
          sessionSeen.add(key);
          rememberQuestionKey(key);
          break;
        }
        if (attempt === 24) {
          sessionSeen.add(key);
          rememberQuestionKey(key);
        }
      }
      problems.push(chosen);
    }
    viewState.quiz = {
      topicId, problems, index: 0, answered: false,
      hadWrongOnCurrent: false, hintVisible: false,
      score: 0, combo: 0, finished: false
    };
  }

  function renderPracticeQuiz(container, topic, policy) {
    const qz = viewState.quiz;
    if (!qz) { initQuizSession(topic.id); return renderPracticeQuiz(container, topic, policy); }

    if (qz.finished) {
      const stars = qz.score === qz.problems.length ? 3 : qz.score >= Math.ceil(qz.problems.length / 2) ? 2 : 1;
      const subInfo = GAME.getSubjectLevelInfo(topic.subject, state.game);
      const subMeta = CUR.SUBJECTS.find(s => s.id === topic.subject);
      container.innerHTML = `
        <div class="card" style="text-align:center;padding:30px 22px;">
          ${FX.mascotSvg(subInfo.isMaxed ? "king" : "cheer", 96)}
          <h2 style="margin:8px 0 6px;font-size:1.5rem;">🎉 クエストクリア！！</h2>
          <div class="mastery-stars" style="font-size:2rem;margin-bottom:8px;">${"★".repeat(stars)}${"☆".repeat(3 - stars)}</div>
          <div class="world-lv-pill ${subInfo.isMaxed ? "maxed" : ""}" style="margin-bottom:14px;">
            ${subMeta.icon} ${subMeta.name} レベル：Lv.${subInfo.level} / 99 ${subInfo.isMaxed ? "MAX!!" : ""}
          </div>
          <p style="font-weight:800;margin:0 0 18px;">
            ${subInfo.isMaxed
              ? `おめでとう！${subMeta.landName}を完全制覇して Lv.99 になったよ！！`
              : `${subMeta.landName}の全 ${subInfo.total} 項目中 ${subInfo.cleared} 項目クリア！`}
          </p>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <button class="btn btn-primary" id="qz-again">🔁 もう1セット挑戦</button>
            <button class="btn btn-outline" id="qz-back-list">🗺️ ぼうけん地図へ</button>
          </div>
        </div>`;
      container.querySelector("#qz-again").addEventListener("click", () => { initQuizSession(topic.id); render(); });
      container.querySelector("#qz-back-list").addEventListener("click", () => navigate("curriculum"));
      return;
    }

    const prob = qz.problems[qz.index];
    const dots = qz.problems
      .map((_, i) => `<div class="p-dot ${i < qz.index ? "done" : i === qz.index ? "current" : ""}"></div>`)
      .join("");

    container.innerHTML = `
      <div class="progress-track">
        <span style="font-weight:900;font-size:0.9rem;">第 ${qz.index + 1} 問 / ${qz.problems.length} 問</span>
        <div class="progress-dots">${dots}</div>
        ${qz.combo >= 2 ? `<span class="combo-badge">🔥 ${qz.combo}コンボ!</span>` : ""}
      </div>

      <div class="question-box">
        <div class="question-story">${escapeHtml(prob.story).replace(/\n/g, "<br/>")}</div>
        <div class="question-formula">${escapeHtml(prob.formula)}</div>

        <div class="choice-grid">
          ${prob.choices.map(ch => `
            <button class="choice-btn" data-choice="${escapeHtml(ch)}" ${qz.answered ? "disabled" : ""}>
              ${escapeHtml(ch)}
            </button>
          `).join("")}
        </div>

        <div class="helper-tools-row">
          <button class="btn btn-outline btn-sm" id="btn-read-q">🔊 もんだいを読む</button>
          ${prob.speakEn ? `<button class="btn btn-en btn-sm" id="btn-read-q-en">🗣️ 英語をきく</button>` : ""}
          <button class="btn btn-outline btn-sm" id="btn-show-hint">💡 ヒント</button>
          <button class="btn btn-soft btn-sm" id="btn-toggle-scratch">✏️ メモ帳（おえかき）</button>
          <button class="btn btn-accent btn-sm" id="btn-switch-explain">🔄 別の教え方</button>
        </div>

        ${qz.hintVisible ? `<div class="card-soft" style="margin-top:14px;text-align:left;font-weight:700;">💡 ヒント：${prob.hint}</div>` : ""}

        ${viewState.scratchOpen ? `
          <div class="scratchpad-wrap">
            <div class="scratchpad-toolbar">
              <span style="font-weight:900;font-size:0.88rem;">✏️ けいさん・かんじメモ帳（指やマウスでかけるよ！）</span>
              <div style="display:flex;align-items:center;gap:6px;">
                <button class="pen-dot ${viewState.penColor === "#272343" ? "active" : ""}" style="background:#272343;" data-pen="#272343" aria-label="くろ"></button>
                <button class="pen-dot ${viewState.penColor === "#ff595e" ? "active" : ""}" style="background:#ff595e;" data-pen="#ff595e" aria-label="あか"></button>
                <button class="pen-dot ${viewState.penColor === "#3a86ff" ? "active" : ""}" style="background:#3a86ff;" data-pen="#3a86ff" aria-label="あお"></button>
                <button class="btn btn-outline btn-sm" id="btn-clear-scratch">ぜんぶ消す</button>
              </div>
            </div>
            <canvas id="scratch-canvas" class="scratchpad-canvas" width="600" height="170"></canvas>
          </div>
        ` : ""}

        <div id="quiz-feedback"></div>
      </div>`;

    container.querySelector("#btn-read-q").addEventListener("click", () => {
      speakText(`${prob.story}。${prob.formula}`, "ja-JP");
    });
    const qEnBtn = container.querySelector("#btn-read-q-en");
    if (qEnBtn && prob.speakEn) {
      qEnBtn.addEventListener("click", () => speakText(prob.speakEn, "en-US"));
    }

    container.querySelector("#btn-show-hint").addEventListener("click", () => { qz.hintVisible = !qz.hintVisible; render(); });
    container.querySelector("#btn-toggle-scratch").addEventListener("click", () => {
      viewState.scratchOpen = !viewState.scratchOpen;
      render();
    });
    container.querySelector("#btn-switch-explain").addEventListener("click", () => {
      const orderedIds = policy.orderedPatternIds;
      viewState.activePatternIdx = (viewState.activePatternIdx + 1) % orderedIds.length;
      viewState.studyMode = "explain";
      soundSwitch();
      recordPatternTried(orderedIds[viewState.activePatternIdx]);
      render();
    });

    if (viewState.scratchOpen) {
      initScratchpad(container);
    }

    container.querySelectorAll("[data-choice]").forEach(btn => {
      btn.addEventListener("click", e => {
        const chosen = btn.getAttribute("data-choice");
        const fbEl = container.querySelector("#quiz-feedback");
        state.game.totalAttempted++;

        if (chosen === prob.answer) {
          qz.answered = true;
          if (!qz.hadWrongOnCurrent) {
            qz.score++;
            qz.combo++;
            state.game.maxCombo = Math.max(state.game.maxCombo || 0, qz.combo);
          } else {
            qz.combo = 0;
            state.game.retriesSucceeded++;
          }
          state.game.totalCorrect++;
          btn.classList.add("correct");
          container.querySelectorAll("[data-choice]").forEach(b => { b.disabled = true; });
          soundCorrect();

          grantReward({
            xp: qz.hadWrongOnCurrent ? 14 : 12 + qz.combo,
            subjectId: topic.subject,
            subjectXp: qz.hadWrongOnCurrent ? 14 : 12 + qz.combo,
            stat: prob.stat || topic.stat,
            statDelta: 2,
            burstAt: { x: e.clientX, y: e.clientY }
          });

          fbEl.innerHTML = `
            <div class="feedback-banner ok">
              <div>🎉 ピンポーン！ こたえは「${escapeHtml(prob.answer)}」だよ！</div>
              <div style="margin-top:10px;">
                <button class="btn btn-success btn-sm" id="btn-next-q">
                  ${qz.index + 1 < qz.problems.length ? "つぎの問題へ →" : "🏆 クエスト結果を見る！"}
                </button>
              </div>
            </div>`;

          fbEl.querySelector("#btn-next-q").addEventListener("click", () => {
            if (qz.index + 1 < qz.problems.length) {
              qz.index++;
              qz.answered = false;
              qz.hadWrongOnCurrent = false;
              qz.hintVisible = false;
              viewState.scratchOpen = false;
              render();
            } else {
              completeQuest(topic, qz);
            }
          });
        } else {
          qz.hadWrongOnCurrent = true;
          qz.combo = 0;
          btn.classList.add("wrong");
          btn.disabled = true;
          state.game.stats.effort += 1;
          saveState();
          fbEl.innerHTML = `
            <div class="feedback-banner retry">
              🌱 おしい！減点はないよ。もう1回えらぶか、「ヒント」「メモ帳」「別の教え方」を使ってみよう！
            </div>`;
        }
      });
    });
  }

  function initScratchpad(container) {
    const canvas = container.querySelector("#scratch-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let drawing = false;

    const getPos = (ev) => {
      const rect = canvas.getBoundingClientRect();
      const clientX = ev.touches ? ev.touches[0].clientX : ev.clientX;
      const clientY = ev.touches ? ev.touches[0].clientY : ev.clientY;
      return {
        x: ((clientX - rect.left) / rect.width) * canvas.width,
        y: ((clientY - rect.top) / rect.height) * canvas.height
      };
    };

    const start = (ev) => {
      drawing = true;
      const p = getPos(ev);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.strokeStyle = viewState.penColor;
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
    };

    const move = (ev) => {
      if (!drawing) return;
      ev.preventDefault();
      const p = getPos(ev);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    };

    const end = () => { drawing = false; };

    canvas.addEventListener("mousedown", start);
    canvas.addEventListener("mousemove", move);
    window.addEventListener("mouseup", end);
    canvas.addEventListener("touchstart", start, { passive: true });
    canvas.addEventListener("touchmove", move, { passive: false });
    canvas.addEventListener("touchend", end);

    container.querySelectorAll("[data-pen]").forEach(dot => {
      dot.addEventListener("click", () => {
        viewState.penColor = dot.getAttribute("data-pen");
        container.querySelectorAll("[data-pen]").forEach(d => d.classList.toggle("active", d === dot));
      });
    });

    container.querySelector("#btn-clear-scratch").addEventListener("click", () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    });
  }

  function completeQuest(topic, qz) {
    const beforeLv = GAME.getSubjectLevelInfo(topic.subject, state.game).level;
    qz.finished = true;
    state.game.questsCompleted++;
    if (!state.game.topicProgress) state.game.topicProgress = {};
    const prev = state.game.topicProgress[topic.id] || { stars: 0, clears: 0 };
    const stars = qz.score === qz.problems.length ? 3 : qz.score >= Math.ceil(qz.problems.length / 2) ? 2 : 1;
    state.game.topicProgress[topic.id] = {
      stars: Math.max(prev.stars, stars),
      clears: prev.clears + 1
    };

    const afterInfoBeforeXp = GAME.getSubjectLevelInfo(topic.subject, state.game);
    const subMeta = CUR.SUBJECTS.find(s => s.id === topic.subject);
    grantReward({ xp: 35, subjectId: topic.subject, subjectXp: 35, stat: "effort", statDelta: 3 });
    const afterInfo = GAME.getSubjectLevelInfo(topic.subject, state.game);

    if (afterInfo.level > beforeLv) {
      soundFanfare();
      if (FX) FX.fireworks(afterInfo.isMaxed ? 5 : 2);
      showModal(`
        ${FX.mascotSvg(afterInfo.isMaxed ? "king" : "cheer", 92)}
        <h2 style="margin:8px 0 6px;">${subMeta.icon} ${subMeta.name} レベルアップ！</h2>
        <div style="font-size:2rem;font-weight:900;color:var(--royal);margin-bottom:8px;">
          Lv.${beforeLv} ━━▶ Lv.${afterInfo.level}${afterInfo.isMaxed ? " MAX!!" : ""}
        </div>
        <p style="margin:0;font-weight:700;">
          ${afterInfo.isMaxed
            ? `すごい！！${subMeta.landName}を完全制覇して Lv.99 になったよ！`
            : `コツコツ成長中！修行ゾーンでも経験値をためて Lv.99 をめざそう！`}
        </p>
      `);
    }
    render();
  }

  // =========================================================
  // 4.5 🥋 修行ゾーン（まなび道場：コンボ・スピード・じっくり）
  // =========================================================
  function pickDojoQuestion(subjectChoice, lastFormula = "") {
    const profile = state.profile || { grade: 3, interest: "dino", traits: [], strengths: [], weaknesses: [] };
    const policy = PED.generateStudyPolicy(profile);
    const grade = Number(profile.grade) || 3;

    let pool = subjectChoice === "mix"
      ? CUR.TOPICS
      : CUR.getTopicsBySubject(subjectChoice);

    if (!pool || pool.length === 0) pool = CUR.TOPICS;

    // 「いまの学年の全範囲」モードのときは、その学年のトピック（漢字30字・英単語30語・該当学年単元）を優先
    if (viewState.dojoGradeScope === "my_grade") {
      const exactGrade = pool.filter(t => t.grade === grade);
      const upToGrade = pool.filter(t => t.grade <= grade);
      if (exactGrade.length > 0 && Math.random() < 0.78) {
        pool = exactGrade;
      } else if (upToGrade.length > 0) {
        pool = upToGrade;
      }
    }

    // 直近28問と重複しないように最大30回シャッフル探索
    let best = null;
    let bestKey = "";
    for (let attempt = 0; attempt < 30; attempt++) {
      const topic = pool[Math.floor(Math.random() * pool.length)];
      const p = topic.generateProblem(policy.interest);
      const key = `${topic.id}::${p.formula}::${p.answer}`;
      best = { ...p, subject: topic.subject, topicTitle: topic.title, grade: topic.grade };
      bestKey = key;
      if (best.formula !== lastFormula && !viewState.recentQuestionKeys.includes(key)) {
        break;
      }
    }
    rememberQuestionKey(bestKey);
    return best;
  }

  function startDojo(mode) {
    stopDojoTimer();
    const subChoice = viewState.dojoSubjectChoice || "math";
    viewState.scratchOpen = (mode === "calm");
    viewState.dojo = {
      mode, // 'combo' | 'speed' | 'calm'
      subjectChoice: subChoice,
      question: pickDojoQuestion(subChoice, ""),
      count: 0,
      correct: 0,
      combo: 0,
      maxCombo: 0,
      earnedXpBySub: {},
      timeLeft: mode === "speed" ? 60 : null,
      targetCount: mode === "calm" ? 5 : null,
      timerId: null,
      feedback: null,
      finished: false
    };

    if (mode === "speed") {
      viewState.dojo.timerId = setInterval(() => {
        if (!viewState.dojo || viewState.dojo.finished) {
          stopDojoTimer();
          return;
        }
        viewState.dojo.timeLeft--;
        const tEl = document.getElementById("dojo-timer-num");
        if (tEl) tEl.textContent = `${viewState.dojo.timeLeft}秒`;
        if (viewState.dojo.timeLeft <= 0) {
          finishDojo();
        }
      }, 1000);
    }

    soundSwitch();
    render();
  }

  function finishDojo() {
    stopDojoTimer();
    const dj = viewState.dojo;
    if (!dj || dj.finished) return;
    dj.finished = true;

    state.game.dojoSessions = (state.game.dojoSessions || 0) + 1;
    state.game.dojoTotalCorrect = (state.game.dojoTotalCorrect || 0) + dj.correct;
    state.game.dojoBestCombo = Math.max(state.game.dojoBestCombo || 0, dj.maxCombo);
    if (dj.mode === "speed") {
      state.game.dojoBestSpeed = Math.max(state.game.dojoBestSpeed || 0, dj.correct);
    }

    // 修行ボーナスEXP付与
    const bonusXp = Math.max(15, dj.correct * 8 + dj.maxCombo * 4);
    const targetSub = dj.subjectChoice === "mix" ? "math" : dj.subjectChoice;
    grantReward({
      xp: bonusXp,
      subjectId: targetSub,
      subjectXp: bonusXp,
      stat: dj.mode === "calm" ? "effort" : "spark",
      statDelta: 3
    });

    if (dj.correct >= 3) {
      soundFanfare();
      if (FX) FX.fireworks(2);
    }
    render();
  }

  function renderDojoView(root) {
    const dj = viewState.dojo;
    const rankInfo = GAME.getDojoRank(state.game.dojoTotalCorrect || 0);
    const ov = GAME.getOverallLevelInfo(state.game);

    // 修行ロビー画面
    if (!dj) {
      const sel = viewState.dojoSubjectChoice;
      root.innerHTML = `
        <section class="dojo-hero">
          <div style="display:flex;align-items:center;gap:14px;">
            ${FX.mascotSvg("dojo", 92)}
            <div>
              <div style="font-size:0.84rem;font-weight:900;color:#c92a2a;">🥋 まなび道場（修行ゾーン）</div>
              <h1 style="margin:2px 0;font-size:1.45rem;">特訓して教科レベルを上げよう！</h1>
              <div style="font-weight:800;font-size:0.9rem;">
                現在の段位：<strong>${rankInfo.icon} ${rankInfo.rank}</strong> ／ 最高コンボ：<strong>${state.game.dojoBestCombo || 0}連続</strong>
              </div>
            </div>
          </div>
          <div class="world-lv-pill">累計修行クリア：${state.game.dojoTotalCorrect || 0}問</div>
        </section>

        <section class="card">
          <h2 class="section-title">🎯 1. きたえたい教科をえらぼう</h2>
          <div class="domain-filter">
            ${CUR.SUBJECTS.map(s => {
              const lv = ov.subjects[s.id].level;
              return `
                <button class="domain-pill ${sel === s.id ? "active" : ""}" data-dojo-sub="${s.id}">
                  ${s.icon} ${s.name}（Lv.${lv}）
                </button>`;
            }).join("")}
            <button class="domain-pill ${sel === "mix" ? "active" : ""}" data-dojo-sub="mix">
              🌈 5教科ミックス特訓
            </button>
          </div>

          <h2 class="section-title" style="margin-top:14px;">📚 出題範囲（学年）をえらぼう</h2>
          <div class="domain-filter">
            <button class="domain-pill ${viewState.dojoGradeScope === "my_grade" ? "active" : ""}" data-dojo-scope="my_grade">
              🎒 いまの学年（小${state.profile ? state.profile.grade : 3}）の全範囲から出題
            </button>
            <button class="domain-pill ${viewState.dojoGradeScope === "all_grades" ? "active" : ""}" data-dojo-scope="all_grades">
              🌍 小1〜小6 ぜんぶの範囲からランダム出題
            </button>
          </div>

          <h2 class="section-title" style="margin-top:14px;">🔥 2. 修行メニューをえらぼう</h2>
          <div class="dojo-course-grid">
            <div class="dojo-course-card combo">
              <div style="font-size:1.8rem;">🔥</div>
              <h3 style="margin:0;">れんぞくコンボ道場</h3>
              <p style="margin:0;font-size:0.86rem;color:var(--ink-muted);font-weight:700;flex:1;">
                時間制限なし！つぎつぎ解いてコンボ記録をのばそう。いつでも終了してEXPをもらえるよ！
              </p>
              <button class="btn btn-primary btn-sm btn-block" data-dojo-mode="combo">🔥 コンボ修行をはじめる</button>
            </div>

            <div class="dojo-course-card speed">
              <div style="font-size:1.8rem;">⚡</div>
              <h3 style="margin:0;">60秒スピード特訓</h3>
              <p style="margin:0;font-size:0.86rem;color:var(--ink-muted);font-weight:700;flex:1;">
                60秒で何問解けるかチャレンジ！（ベスト：${state.game.dojoBestSpeed || 0}問）※あせりやすい子はコンボ道場がおすすめ
              </p>
              <button class="btn btn-soc btn-sm btn-block" data-dojo-mode="speed">⚡ 60秒アタック開始！</button>
            </div>

            <div class="dojo-course-card calm">
              <div style="font-size:1.8rem;">🧘</div>
              <h3 style="margin:0;">じっくり特訓（メモ帳つき）</h3>
              <p style="margin:0;font-size:0.86rem;color:var(--ink-muted);font-weight:700;flex:1;">
                おえかきメモ帳をひらいたまま、5問をゆっくり自分のペースで解く安心コース！コツコツ力アップ！
              </p>
              <button class="btn btn-sci btn-sm btn-block" data-dojo-mode="calm">🧘 じっくり5問をはじめる</button>
            </div>
          </div>
        </section>`;

      root.querySelectorAll("[data-dojo-sub]").forEach(btn => btn.addEventListener("click", () => {
        viewState.dojoSubjectChoice = btn.getAttribute("data-dojo-sub");
        soundSwitch();
        render();
      }));

      root.querySelectorAll("[data-dojo-scope]").forEach(btn => btn.addEventListener("click", () => {
        viewState.dojoGradeScope = btn.getAttribute("data-dojo-scope");
        soundSwitch();
        render();
      }));

      root.querySelectorAll("[data-dojo-mode]").forEach(btn => btn.addEventListener("click", () => {
        startDojo(btn.getAttribute("data-dojo-mode"));
      }));
      return;
    }

    // 修行終了リザルト
    if (dj.finished) {
      const subLabel = dj.subjectChoice === "mix"
        ? "5教科ミックス"
        : CUR.SUBJECTS.find(s => s.id === dj.subjectChoice).name;
      const newRank = GAME.getDojoRank(state.game.dojoTotalCorrect || 0);
      const earnedTotal = Object.values(dj.earnedXpBySub).reduce((a, b) => a + b, 0) + Math.max(15, dj.correct * 8 + dj.maxCombo * 4);

      root.innerHTML = `
        <section class="card" style="text-align:center;padding:28px 20px;">
          ${FX.mascotSvg("dojo", 100)}
          <h1 style="margin:8px 0 6px;font-size:1.55rem;">🥋 修行おつかれさま！！</h1>
          <div class="world-lv-pill maxed" style="margin-bottom:14px;">
            ${newRank.icon} 段位：${newRank.rank}
          </div>
          <div class="stat-grid" style="margin-bottom:18px;text-align:left;">
            <div class="stat-card">
              <div class="stat-head"><span>🎯 正解数</span><span>${dj.correct} 問</span></div>
              <div style="font-size:0.8rem;color:var(--ink-muted);font-weight:700;">コース：${subLabel}</div>
            </div>
            <div class="stat-card">
              <div class="stat-head"><span>🔥 最高コンボ</span><span>${dj.maxCombo} 連続</span></div>
              <div style="font-size:0.8rem;color:var(--ink-muted);font-weight:700;">集中力がきたえられた！</div>
            </div>
            <div class="stat-card">
              <div class="stat-head"><span>✨ 獲得EXP</span><span>+${earnedTotal} EXP</span></div>
              <div style="font-size:0.8rem;color:var(--ink-muted);font-weight:700;">教科レベルにしっかり反映！</div>
            </div>
          </div>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <button class="btn btn-primary" id="dojo-again">🔁 もう1回 修行する</button>
            <button class="btn btn-outline" id="dojo-lobby">🥋 修行メニューへ</button>
            <button class="btn btn-soft" id="dojo-map">🗺️ ぼうけん地図へ</button>
          </div>
        </section>`;

      root.querySelector("#dojo-again").addEventListener("click", () => startDojo(dj.mode));
      root.querySelector("#dojo-lobby").addEventListener("click", () => { viewState.dojo = null; render(); });
      root.querySelector("#dojo-map").addEventListener("click", () => { viewState.dojo = null; navigate("curriculum"); });
      return;
    }

    // 修行プレイ中画面
    const q = dj.question;
    const subMeta = CUR.SUBJECTS.find(s => s.id === q.subject);
    const totalSessionXp = Object.values(dj.earnedXpBySub).reduce((a, b) => a + b, 0);

    root.innerHTML = `
      <div class="dojo-hud">
        <div style="display:flex;align-items:center;gap:10px;">
          <span>🥋 ${dj.mode === "combo" ? `コンボ道場（第${dj.count + 1}問）` : dj.mode === "speed" ? `60秒特訓（第${dj.count + 1}問）` : `じっくり特訓（${dj.count + 1}/5問）`}</span>
          ${dj.combo >= 2 ? `<span class="combo-badge">🔥 ${dj.combo}コンボ!</span>` : ""}
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          ${dj.mode === "speed" ? `<span class="dojo-timer-pill" id="dojo-timer-num">${dj.timeLeft}秒</span>` : ""}
          <span class="dojo-xp-pill">✨ +${totalSessionXp} EXP</span>
          <button class="btn btn-accent btn-sm" id="dojo-finish-now">🏁 修行をおわる</button>
        </div>
      </div>

      <div class="question-box">
        <div style="margin-bottom:8px;">
          <span class="tag ${q.subject}">${subMeta.icon} ${subMeta.name}・小${q.grade}（${q.topicTitle}）</span>
        </div>
        <div class="question-story">${escapeHtml(q.story).replace(/\n/g, "<br/>")}</div>
        <div class="question-formula">${escapeHtml(q.formula)}</div>

        <div class="choice-grid">
          ${q.choices.map(ch => `
            <button class="choice-btn" data-dojo-choice="${escapeHtml(ch)}">${escapeHtml(ch)}</button>
          `).join("")}
        </div>

        <div class="helper-tools-row">
          <button class="btn btn-outline btn-sm" id="dojo-read">🔊 よみあげ</button>
          ${q.speakEn ? `<button class="btn btn-en btn-sm" id="dojo-read-en">🗣️ 英語をきく</button>` : ""}
          <button class="btn btn-soft btn-sm" id="dojo-scratch">✏️ メモ帳</button>
        </div>

        ${viewState.scratchOpen ? `
          <div class="scratchpad-wrap">
            <div class="scratchpad-toolbar">
              <span style="font-weight:900;font-size:0.86rem;">✏️ 修行メモ帳</span>
              <div style="display:flex;align-items:center;gap:6px;">
                <button class="pen-dot ${viewState.penColor === "#272343" ? "active" : ""}" style="background:#272343;" data-pen="#272343"></button>
                <button class="pen-dot ${viewState.penColor === "#ff595e" ? "active" : ""}" style="background:#ff595e;" data-pen="#ff595e"></button>
                <button class="pen-dot ${viewState.penColor === "#3a86ff" ? "active" : ""}" style="background:#3a86ff;" data-pen="#3a86ff"></button>
                <button class="btn btn-outline btn-sm" id="btn-clear-scratch">消す</button>
              </div>
            </div>
            <canvas id="scratch-canvas" class="scratchpad-canvas" width="600" height="160"></canvas>
          </div>
        ` : ""}

        ${dj.feedback ? `<div class="feedback-banner ${dj.feedback.ok ? "ok" : "retry"}" style="margin-top:12px;">${dj.feedback.text}</div>` : ""}
      </div>`;

    root.querySelector("#dojo-finish-now").addEventListener("click", () => finishDojo());
    root.querySelector("#dojo-read").addEventListener("click", () => speakText(`${q.story}。${q.formula}`, "ja-JP"));
    const dEn = root.querySelector("#dojo-read-en");
    if (dEn && q.speakEn) dEn.addEventListener("click", () => speakText(q.speakEn, "en-US"));
    root.querySelector("#dojo-scratch").addEventListener("click", () => { viewState.scratchOpen = !viewState.scratchOpen; render(); });
    if (viewState.scratchOpen) initScratchpad(root);

    root.querySelectorAll("[data-dojo-choice]").forEach(btn => {
      btn.addEventListener("click", e => {
        const chosen = btn.getAttribute("data-dojo-choice");
        const isCorrect = chosen === q.answer;
        dj.count++;

        if (isCorrect) {
          dj.correct++;
          dj.combo++;
          dj.maxCombo = Math.max(dj.maxCombo, dj.combo);
          const gain = 14 + Math.min(12, dj.combo * 2);
          dj.earnedXpBySub[q.subject] = (dj.earnedXpBySub[q.subject] || 0) + gain;
          state.game.totalCorrect++;
          soundCorrect();
          grantReward({
            xp: gain,
            subjectId: q.subject,
            subjectXp: gain,
            stat: q.stat || "calc",
            statDelta: 1,
            burstAt: { x: e.clientX, y: e.clientY }
          });
          dj.feedback = { ok: true, text: `⭕ ナイス！＋${gain} EXP（${dj.combo}れんぞく！）` };
        } else {
          dj.combo = 0;
          soundSwitch();
          state.game.stats.effort += 1;
          saveState();
          dj.feedback = { ok: false, text: `🌱 おしい！正解は「${q.answer}」だったよ。つぎいこう！` };
        }

        if (dj.mode === "calm" && dj.count >= dj.targetCount) {
          finishDojo();
          return;
        }

        dj.question = pickDojoQuestion(dj.subjectChoice, q.formula);
        render();
      });
    });
  }

  // =========================================================
  // 5. Lv.100 総合テスト（全5教科 Lv.99 で厳格にロック解除！）
  // =========================================================
  function renderFinalExamView(root) {
    const ov = GAME.getOverallLevelInfo(state.game);
    const ex = viewState.finalExam;

    // 厳格ロック：5教科すべてLv.99になっていない場合は挑戦不可！
    if (!ov.allSubjectsLv99) {
      root.innerHTML = `
        <section class="card" style="text-align:center;">
          <div class="boss-mystery-hero">
            <div style="font-size:5rem;font-weight:900;line-height:1;">？</div>
            <div style="font-size:0.86rem;font-weight:900;margin-top:6px;">🔒 封印された謎の島</div>
          </div>
          <h1 class="section-title" style="justify-content:center;font-size:1.5rem;">
            ？？？ （Lv.100 総合テストは封印中！）
          </h1>
          <div class="lock-seal-box">
            <div style="font-size:1.05rem;font-weight:900;color:#ffe066;margin-bottom:6px;">
              解放条件：5つの教科すべてで「Lv.99」を達成すること！
            </div>
            <div style="font-size:0.9rem;opacity:0.92;">
              現在 <strong>${ov.maxedCount} / 5 教科</strong> がLv.99。まだクリアしていない土地を冒険しよう！
            </div>
          </div>

          <div class="subject-world-grid" style="text-align:left;">
            ${CUR.SUBJECTS.map(s => {
              const info = ov.subjects[s.id];
              return `
                <div class="card-soft" style="display:flex;flex-direction:column;gap:8px;">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <span style="font-weight:900;">${s.icon} ${s.name}</span>
                    <span class="world-lv-pill ${info.isMaxed ? "maxed" : ""}">
                      ${info.isMaxed ? "✅ Lv.99" : `Lv.${info.level} / 99`}
                    </span>
                  </div>
                  ${!info.isMaxed ? `
                    <button class="btn ${subjectBtnClass(s.id)} btn-sm btn-block" data-jump-land="${s.id}">
                      🗺️ ${s.landName}を攻略する（あと${info.total - info.cleared}）
                    </button>
                  ` : `<div style="font-size:0.82rem;font-weight:800;color:var(--sci-dark);">🌟 完全制覇ずみ！</div>`}
                </div>`;
            }).join("")}
          </div>

          <button class="btn btn-outline" disabled style="opacity:0.55;cursor:not-allowed;">
            🔒 全5教科Lv.99で挑戦ボタンが解放されます
          </button>
        </section>`;

      root.querySelectorAll("[data-jump-land]").forEach(btn => btn.addEventListener("click", () => {
        viewState.selectedSubject = btn.getAttribute("data-jump-land");
        viewState.selectedGradeFilter = "all";
        viewState.selectedDomainFilter = "all";
        navigate("curriculum");
      }));
      return;
    }

    // 解放済み：開始前画面
    if (!ex) {
      root.innerHTML = `
        <section class="card" style="text-align:center;">
          <div class="boss-fortress-hero">
            <img src="${FX.BOSS_FORTRESS_IMAGE}" alt="解放されたラスボスの砦" />
          </div>
          <h1 class="section-title" style="justify-content:center;font-size:1.55rem;margin-top:8px;">
            👑 封印解除！ ラスボスの砦（Lv.100 総合テスト）
          </h1>
          <p class="section-desc" style="max-width:560px;margin:0 auto 18px;">
            5教科すべてLv.99達成おめでとう！<br/>
            算数・国語・理科・社会・英語から<strong>各10問・合計50問（1問2点＝100点満点）</strong>を出題！<br/>
            <strong>100点満点</strong>をとると、伝説の <strong>レベル100</strong> になれるよ！
          </p>

          <div class="card-soft" style="margin-bottom:18px;">
            <strong>🏆 これまでの最高スコア：</strong>
            <span style="font-size:1.5rem;font-weight:900;color:var(--royal);">${ov.bestScore} 点</span> / 100点
          </div>

          <button class="btn btn-royal" id="btn-start-final-exam" style="font-size:1.12rem;padding:14px 30px;">
            🔥 全50問・100点満点 総合テストに挑戦する！
          </button>
        </section>`;

      root.querySelector("#btn-start-final-exam").addEventListener("click", () => {
        const policy = PED.generateStudyPolicy(state.profile);
        viewState.finalExam = {
          questions: CUR.generateGrandFinalExam(policy.interest),
          index: 0,
          answers: [],
          finished: false
        };
        soundSwitch();
        render();
      });
      return;
    }

    // 結果画面
    if (ex.finished) {
      const correctCount = ex.answers.filter(a => a.correct).length;
      const score = correctCount * 2;
      const ovNow = GAME.getOverallLevelInfo(state.game);

      const subScores = CUR.SUBJECTS.map(s => {
        const list = ex.answers.filter(a => a.q.subject === s.id);
        const ok = list.filter(a => a.correct).length;
        return { s, ok, total: list.length };
      });

      const wrongList = ex.answers.filter(a => !a.correct);

      root.innerHTML = `
        <section class="card" style="text-align:center;">
          ${FX.mascotSvg(score === 100 ? "king" : "cheer", 104)}
          <h1 style="margin:8px 0 4px;font-size:1.6rem;">
            ${score === 100 ? "💯 100点満点 パーフェクト！！" : `総合テスト結果：${score} 点（${correctCount} / 50問正解）`}
          </h1>
          <div style="font-size:2.4rem;font-weight:900;color:var(--royal);margin:6px 0 12px;">
            ${score} <span style="font-size:1.1rem;color:var(--ink-muted);">/ 100点</span>
          </div>
          <p style="font-weight:800;margin:0 0 18px;">
            ${ovNow.isLevel100
              ? "👑 おめでとう！！全5教科Lv.99 ＆ 50問全問正解で、伝説の「レベル100」になったよ！！"
              : "50問やりきっただけでも大拍手！まちがえた問題を確認して100点満点をめざそう！"}
          </p>

          <div class="stat-grid" style="margin-bottom:18px;text-align:left;">
            ${subScores.map(item => `
              <div class="stat-card">
                <div class="stat-head">
                  <span>${item.s.icon} ${item.s.name}</span>
                  <span>${item.ok} / ${item.total}問 (${item.ok * 2}点)</span>
                </div>
                <div class="stat-bar-bg"><div class="stat-bar-fill" style="width:${Math.round((item.ok / Math.max(1, item.total)) * 100)}%"></div></div>
              </div>
            `).join("")}
          </div>

          ${wrongList.length > 0 ? `
            <div style="text-align:left;margin-bottom:18px;">
              <h3 style="margin:0 0 8px;">📌 ふくしゅうポイント（まちがえた問題）</h3>
              <div style="display:flex;flex-direction:column;gap:8px;max-height:260px;overflow-y:auto;">
                ${wrongList.map(a => `
                  <div class="card-soft" style="padding:10px 14px;">
                    <strong>${a.q.topicTitle}</strong>：${escapeHtml(a.q.formula)}
                    <div style="font-size:0.86rem;color:var(--sci-dark);font-weight:800;">正解：${escapeHtml(a.q.answer)}</div>
                  </div>
                `).join("")}
              </div>
            </div>
          ` : ""}

          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <button class="btn btn-royal" id="exam-retry">🔁 もう1回 100点をめざす</button>
            <button class="btn btn-outline" id="exam-home">🏰 ホームへもどる</button>
          </div>
        </section>`;

      root.querySelector("#exam-retry").addEventListener("click", () => { viewState.finalExam = null; render(); });
      root.querySelector("#exam-home").addEventListener("click", () => { viewState.finalExam = null; navigate("home"); });
      return;
    }

    // 出題中画面（全50問）
    const q = ex.questions[ex.index];
    const subMeta = CUR.SUBJECTS.find(s => s.id === q.subject);
    const totalQ = ex.questions.length;
    const pct = Math.round(((ex.index + 1) / totalQ) * 100);
    const subNum = (ex.index % 10) + 1;

    root.innerHTML = `
      <div style="margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;font-weight:900;font-size:0.9rem;margin-bottom:6px;">
          <span>👑 総合テスト 第 ${ex.index + 1} 問 / ${totalQ} 問</span>
          <span>${subMeta.icon} ${subMeta.name}（${subNum} / 10問目）</span>
        </div>
        <div class="lv-meter-bg" style="height:14px;">
          <div class="lv-meter-fill ${q.subject}" style="width:${pct}%"></div>
        </div>
      </div>

      <div class="question-box">
        <div style="margin-bottom:10px;">
          <span class="tag ${q.subject}">${subMeta.icon} ${subMeta.name}・小${q.grade}（${q.topicTitle}）</span>
        </div>
        <div class="question-story">${escapeHtml(q.story).replace(/\n/g, "<br/>")}</div>
        <div class="question-formula">${escapeHtml(q.formula)}</div>
        <div class="choice-grid">
          ${q.choices.map(ch => `
            <button class="choice-btn" data-exam-choice="${escapeHtml(ch)}">${escapeHtml(ch)}</button>
          `).join("")}
        </div>
        <div class="helper-tools-row">
          <button class="btn btn-outline btn-sm" id="exam-read">🔊 もんだいを読む</button>
          ${q.speakEn ? `<button class="btn btn-en btn-sm" id="exam-read-en">🗣️ 英語をきく</button>` : ""}
        </div>
      </div>`;

    root.querySelector("#exam-read").addEventListener("click", () => speakText(`${q.story}。${q.formula}`, "ja-JP"));
    const exEn = root.querySelector("#exam-read-en");
    if (exEn && q.speakEn) exEn.addEventListener("click", () => speakText(q.speakEn, "en-US"));

    root.querySelectorAll("[data-exam-choice]").forEach(btn => {
      btn.addEventListener("click", e => {
        const chosen = btn.getAttribute("data-exam-choice");
        const isCorrect = chosen === q.answer;
        ex.answers.push({ correct: isCorrect, chosen, q });

        if (isCorrect) {
          soundCorrect();
          if (FX) FX.burst(e.clientX, e.clientY, 20, 6);
        } else {
          soundSwitch();
        }

        if (ex.index + 1 < ex.questions.length) {
          ex.index++;
          render();
        } else {
          finishFinalExam(ex);
        }
      });
    });
  }

  function finishFinalExam(ex) {
    ex.finished = true;
    const score = ex.answers.filter(a => a.correct).length * 2;
    state.game.finalExamAttempts = (state.game.finalExamAttempts || 0) + 1;
    state.game.finalExamBestScore = Math.max(state.game.finalExamBestScore || 0, score);
    state.game.xp += score;
    GAME.evaluateTrophies(state);
    saveState();

    const ov = GAME.getOverallLevelInfo(state.game);
    if (ov.isLevel100) {
      soundFanfare();
      if (FX) FX.fireworks(7);
      showModal(`
        ${FX.mascotSvg("king", 110)}
        <h2 style="margin:8px 0 6px;font-size:1.6rem;">👑 伝説の レベル100 達成！！</h2>
        <p style="font-size:1.05rem;font-weight:900;color:var(--royal);margin:0 0 8px;">
          5教科すべてLv.99 × 総合テスト100点満点！
        </p>
        <p style="margin:0;font-weight:700;">
          ${escapeHtml(state.profile.name)}さんは小学生の全分野を完全マスターしたよ！本当におめでとう！！
        </p>
      `);
    }
    render();
  }

  // =========================================================
  // 6. 作戦画面
  // =========================================================
  function renderPolicyView(root) {
    const p = state.profile;
    const policy = PED.generateStudyPolicy(p);

    root.innerHTML = `
      <section class="card">
        <h1 class="section-title">🧭 ${escapeHtml(p.name)}さんだけの学習作戦</h1>
        <p style="font-size:1.1rem;font-weight:900;color:var(--royal);margin:0 0 12px;">${policy.headline}</p>

        <div class="card-soft" style="margin-bottom:16px;">
          <h3 style="margin:0 0 8px;">📌 特性に合わせた進め方</h3>
          <ul style="margin:0;padding-left:20px;font-weight:700;">
            ${policy.rules.map(r => `<li style="margin-bottom:6px;">${r}</li>`).join("")}
          </ul>
        </div>

        <h3 style="margin:0 0 10px;">✨ 優先して使う教え方トップ3（10パターン中）</h3>
        <div class="topic-grid" style="margin-bottom:18px;">
          ${policy.topPatterns.map((pt, i) => `
            <div class="card-soft">
              <div style="font-size:0.8rem;font-weight:900;color:var(--royal);">おすすめ 第${i + 1}位</div>
              <div style="font-size:1.05rem;font-weight:900;margin:4px 0;">${pt.icon} ${pt.name}</div>
              <div style="font-size:0.84rem;color:var(--ink-muted);font-weight:600;">${pt.desc}</div>
            </div>
          `).join("")}
        </div>

        <h3 style="margin:0 0 10px;">🌿 かんかく・見やすさの調整</h3>
        <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:18px;">
          <button class="btn ${state.ui.furigana ? "btn-accent" : "btn-outline"} btn-sm" id="pol-furi">
            あ ふりがな：${state.ui.furigana ? "ON" : "OFF"}
          </button>
          <button class="btn ${state.ui.calmMode ? "btn-sci" : "btn-outline"} btn-sm" id="pol-calm">
            🌿 おちつきモード：${state.ui.calmMode ? "ON" : "OFF"}
          </button>
          <div class="font-size-group" role="group" aria-label="文字の大きさ">
            <span class="font-size-label" aria-hidden="true">文字</span>
            <button type="button" class="font-size-btn ${getFontSize() === "small" ? "active" : ""}" data-font-size="small" aria-pressed="${getFontSize() === "small"}">小</button>
            <button type="button" class="font-size-btn ${getFontSize() === "medium" ? "active" : ""}" data-font-size="medium" aria-pressed="${getFontSize() === "medium"}">中</button>
            <button type="button" class="font-size-btn ${getFontSize() === "large" ? "active" : ""}" data-font-size="large" aria-pressed="${getFontSize() === "large"}">大</button>
          </div>
          <button class="btn ${state.ui.soundEnabled ? "btn-soc" : "btn-outline"} btn-sm" id="pol-sound">
            🔊 効果音：${state.ui.soundEnabled ? "ON" : "OFF"}
          </button>
        </div>

        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button class="btn btn-primary" id="pol-go-learn">🗺️ ぼうけん地図へ</button>
          <button class="btn btn-outline" id="pol-edit">⚙️ プロフィール・特性を変更</button>
        </div>
      </section>`;

    root.querySelector("#pol-furi").addEventListener("click", () => { state.ui.furigana = !state.ui.furigana; saveState(); render(); });
    root.querySelector("#pol-calm").addEventListener("click", () => { state.ui.calmMode = !state.ui.calmMode; saveState(); render(); });
    root.querySelectorAll("[data-font-size]").forEach(btn => btn.addEventListener("click", () => {
      setFontSize(btn.getAttribute("data-font-size"));
      soundSwitch();
    }));
    root.querySelector("#pol-sound").addEventListener("click", () => { state.ui.soundEnabled = !state.ui.soundEnabled; saveState(); render(); });
    root.querySelector("#pol-go-learn").addEventListener("click", () => navigate("curriculum"));
    root.querySelector("#pol-edit").addEventListener("click", () => {
      viewState.draftProfile = JSON.parse(JSON.stringify(state.profile));
      viewState.onboardingStep = 1;
      navigate("onboarding");
    });
  }

  // =========================================================
  // 7. のうりょく・トロフィー画面
  // =========================================================
  function renderHeroView(root) {
    const p = state.profile;
    const ov = GAME.getOverallLevelInfo(state.game);
    const unlockedSet = new Set(state.game.unlockedTrophies || []);

    root.innerHTML = `
      <section class="card">
        <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:16px;">
          ${FX.partnerSvg(getPartnerId(p), p.grade, 82)}
          <div>
            <div style="font-weight:900;color:var(--royal);">${ov.title}</div>
            <h1 style="margin:2px 0;">${escapeHtml(p.name)}（総合 Lv.${ov.level}）</h1>
            <div style="font-size:0.86rem;color:var(--ink-muted);font-weight:700;">
              算数 Lv.${ov.subjects.math.level} ／ 国語 Lv.${ov.subjects.japanese.level} ／ 理科 Lv.${ov.subjects.science.level} ／ 社会 Lv.${ov.subjects.social.level} ／ 英語 Lv.${ov.subjects.english.level}
            </div>
          </div>
        </div>

        <h2 class="section-title">⚡ 5つののうりょく</h2>
        <div class="stat-grid">
          ${GAME.STATS.map(st => {
            const val = state.game.stats[st.id] || 0;
            const pct = Math.min(100, Math.round((val / 50) * 100));
            return `
              <div class="stat-card">
                <div class="stat-head">
                  <span>${st.icon} ${st.name}</span>
                  <span style="color:var(--royal);">${val}</span>
                </div>
                <div class="stat-bar-bg"><div class="stat-bar-fill" style="width:${pct}%"></div></div>
                <div style="font-size:0.78rem;color:var(--ink-muted);font-weight:600;margin-top:6px;">${st.desc}</div>
              </div>`;
          }).join("")}
        </div>
      </section>

      <section class="card">
        <h2 class="section-title">🏆 トロフィーコレクション（${unlockedSet.size} / ${GAME.TROPHIES.length}）</h2>
        <p class="section-desc">総合レベル・各教科それぞれ「10レベルごと」に新しいトロフィーがもらえるよ！</p>

        <div class="domain-filter">
          ${[
            { id: "all", label: "🏆 すべて" },
            { id: "overall", label: "⭐ 総合Lv(10〜100)" },
            { id: "special", label: "✨ 特別チャレンジ" },
            { id: "math", label: "📐 算数" },
            { id: "japanese", label: "📖 国語" },
            { id: "science", label: "🔬 理科" },
            { id: "social", label: "🗾 社会" },
            { id: "english", label: "🔤 英語" }
          ].map(tab => `
            <button class="domain-pill ${viewState.trophyFilter === tab.id ? "active" : ""}" data-tf="${tab.id}">
              ${tab.label}
            </button>
          `).join("")}
        </div>

        <div class="trophy-grid">
          ${GAME.TROPHIES.filter(t => viewState.trophyFilter === "all" || t.category === viewState.trophyFilter).map(t => {
            const ok = unlockedSet.has(t.id);
            return `
              <div class="trophy-card ${ok ? "unlocked" : "locked"}">
                <div class="trophy-icon">${ok ? t.icon : "🔒"}</div>
                <div class="trophy-name">${t.name}</div>
                <div class="trophy-desc">${t.desc}</div>
              </div>`;
          }).join("")}
        </div>
      </section>

      <div style="display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap;">
        <button class="btn btn-outline btn-sm" id="btn-reset-all">🗑️ データをリセット</button>
      </div>`;

    root.querySelectorAll("[data-tf]").forEach(btn => btn.addEventListener("click", () => {
      viewState.trophyFilter = btn.getAttribute("data-tf");
      soundSwitch();
      render();
    }));

    root.querySelector("#btn-reset-all").addEventListener("click", () => {
      if (confirm("データをすべてリセットして最初から始めますか？")) {
        localStorage.removeItem(STORAGE_KEY);
        state = loadState();
        viewState.onboardingStep = 1;
        navigate("onboarding");
      }
    });
  }

  // =========================================================
  // ユーティリティ & グローバルイベント
  // =========================================================
  function toggleInArray(arr, val) {
    const idx = arr.indexOf(val);
    if (idx >= 0) arr.splice(idx, 1);
    else arr.push(val);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  document.getElementById("brand-home").addEventListener("click", () => {
    if (state.profile) navigate("home");
  });

  document.querySelectorAll("#top-status [data-font-size]").forEach(btn => {
    btn.addEventListener("click", () => {
      setFontSize(btn.getAttribute("data-font-size"));
      soundSwitch();
    });
  });

  document.getElementById("btn-furigana-toggle").addEventListener("click", () => {
    state.ui.furigana = !state.ui.furigana;
    saveState();
    render();
  });

  document.getElementById("btn-calm-toggle").addEventListener("click", () => {
    state.ui.calmMode = !state.ui.calmMode;
    saveState();
    applyUiPrefs();
  });

  document.getElementById("btn-sound-toggle").addEventListener("click", () => {
    state.ui.soundEnabled = !state.ui.soundEnabled;
    saveState();
    applyUiPrefs();
    if (state.ui.soundEnabled) soundSwitch();
  });

  document.getElementById("btn-profile-edit").addEventListener("click", () => {
    if (!state.profile) return;
    viewState.draftProfile = JSON.parse(JSON.stringify(state.profile));
    viewState.onboardingStep = 1;
    navigate("onboarding");
  });

  document.querySelectorAll(".nav-item").forEach(btn => {
    btn.addEventListener("click", () => {
      viewState.finalExam = null;
      viewState.dojo = null;
      navigate(btn.getAttribute("data-view"));
    });
  });

  document.getElementById("modal-close-btn").addEventListener("click", closeModal);
  document.getElementById("modal-overlay").addEventListener("click", e => {
    if (e.target.id === "modal-overlay") closeModal();
  });

  // PWA Service Worker 登録（HTTP/HTTPS環境のみ有効、file://直開きでもエラーなし）
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.protocol === "http:")) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }

  render();
})();
