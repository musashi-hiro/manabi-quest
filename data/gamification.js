/* =========================================================
   まなびクエスト - ゆっくり成長する教科別Lv.1〜99 & Lv.100
   ＋ 10レベルごとの豊富なトロフィーコレクション
   ========================================================= */

window.MANABI_GAME = (() => {
  const SUBJECT_IDS = ["math", "japanese", "science", "social", "english"];

  const SUBJECT_META = {
    math: { name: "算数", icon: "📐" },
    japanese: { name: "国語", icon: "📖" },
    science: { name: "理科", icon: "🔬" },
    social: { name: "社会", icon: "🗾" },
    english: { name: "英語", icon: "🔤" }
  };

  const STATS = [
    { id: "calc", icon: "⚡", name: "けいさん力", desc: "計算クエストや修行でアップ！" },
    { id: "logic", icon: "🧭", name: "しくみ発見力", desc: "国語・算数・理科・社会の理由がわかるとアップ！" },
    { id: "measure", icon: "📏", name: "はかる・よみとく力", desc: "長さ・時間・速さ・地図・実験でアップ！" },
    { id: "spark", icon: "💡", name: "ひらめき・ことば力", desc: "英語や「べつの教え方」を試すとアップ！" },
    { id: "effort", icon: "🛡️", name: "コツコツ力", desc: "修行ややり直しを続けるとアップ！" }
  ];

  // 1レベル上げるのに必要な教科EXP（ゆっくり着実に上がるカーブ）
  function xpForSubjectLevel(lv) {
    return 45 + lv * 5;
  }

  function totalXpForLevel(targetLv) {
    let sum = 0;
    for (let l = 1; l < targetLv; l++) {
      sum += xpForSubjectLevel(l);
    }
    return sum;
  }

  function getSubjectLevelInfo(subjectId, gameState) {
    const cur = window.MANABI_CURRICULUM;
    const topics = cur ? cur.getTopicsBySubject(subjectId) : [];
    const total = topics.length || 1;
    const progress = (gameState && gameState.topicProgress) || {};
    let cleared = 0;
    let totalStars = 0;

    topics.forEach(t => {
      const p = progress[t.id];
      if (p && p.clears > 0) {
        cleared++;
        totalStars += p.stars || 0;
      }
    });

    const allTopicsCleared = cleared >= total;
    const subXp = (gameState && gameState.subjectXp && gameState.subjectXp[subjectId]) || 0;

    let level = 1;
    let remaining = subXp;
    while (level < 99 && remaining >= xpForSubjectLevel(level)) {
      remaining -= xpForSubjectLevel(level);
      level++;
    }

    let cappedByTopics = false;
    if (!allTopicsCleared && level >= 99) {
      level = 98;
      cappedByTopics = true;
      remaining = xpForSubjectLevel(98) - 1;
    }

    const needed = xpForSubjectLevel(level);
    const nextPercent = level >= 99 ? 100 : Math.min(100, Math.round((remaining / needed) * 100));
    const overallPercent = Math.min(100, Math.round((level / 99) * 100));

    return {
      subjectId,
      level,
      subXp,
      currentLevelXp: remaining,
      neededLevelXp: needed,
      nextPercent,
      overallPercent,
      cleared,
      total,
      allTopicsCleared,
      cappedByTopics,
      totalStars,
      maxStars: total * 3,
      isMaxed: level === 99 && allTopicsCleared
    };
  }

  function getOverallLevelInfo(gameState) {
    const subjects = {};
    let sumLv = 0;
    let allSubjectsLv99 = true;
    let maxedCount = 0;

    SUBJECT_IDS.forEach(id => {
      const info = getSubjectLevelInfo(id, gameState);
      subjects[id] = info;
      sumLv += info.level;
      if (info.isMaxed) maxedCount++;
      else allSubjectsLv99 = false;
    });

    const bestScore = (gameState && gameState.finalExamBestScore) || 0;
    const isLevel100 = allSubjectsLv99 && bestScore === 100;

    let level;
    if (isLevel100) {
      level = 100;
    } else if (allSubjectsLv99) {
      level = 99;
    } else {
      level = Math.min(98, Math.max(1, Math.floor(sumLv / SUBJECT_IDS.length)));
    }

    let title = "みならい冒険家";
    if (isLevel100) title = "👑 でんせつの小学生マスター (Lv.100)";
    else if (allSubjectsLv99) title = "🌟 5教科カンスト勇者（伝説の城 解放！）";
    else if (level >= 70) title = "🔥 5大陸のしくみ達人";
    else if (level >= 40) title = "⚡ ひらめき修行マスター";
    else if (level >= 15) title = "🥋 まなび道場の有望株";
    else if (level >= 5) title = "🧭 まなび探検隊員";

    return {
      level,
      title,
      isLevel100,
      allSubjectsLv99,
      maxedCount,
      totalSubjects: SUBJECT_IDS.length,
      bestScore,
      subjects
    };
  }

  function getDojoRank(dojoCorrect = 0) {
    if (dojoCorrect >= 100) return { rank: "免許皆伝（めんきょかいでん）", icon: "🐉" };
    if (dojoCorrect >= 60) return { rank: "師範代（しはんだい）", icon: "🐯" };
    if (dojoCorrect >= 35) return { rank: "黒帯・三段", icon: "🥋" };
    if (dojoCorrect >= 20) return { rank: "茶帯・二段", icon: "🔥" };
    if (dojoCorrect >= 10) return { rank: "青帯・初段", icon: "⚡" };
    if (dojoCorrect >= 3) return { rank: "白帯・見習い", icon: "🌱" };
    return { rank: "入門したて", icon: "🔰" };
  }

  // =========================================================
  // 豊富なトロフィー生成（10レベルごとのマイルストーン：総合＋5教科別！）
  // =========================================================
  const MILESTONE_ICONS = {
    10: "🥉", 20: "🥈", 30: "🥇", 40: "💚", 50: "💙",
    60: "💜", 70: "💎", 80: "🔥", 90: "🌟", 99: "🏆"
  };

  const OVERALL_RANK_NAMES = {
    10: "ブロンズ探検家", 20: "シルバー冒険者", 30: "ゴールド挑戦者",
    40: "エメラルド知恵者", 50: "サファイア賢者", 60: "ルビー達人",
    70: "ダイヤ導師", 80: "プラチナ勇者", 90: "スターマスター"
  };

  function buildTrophies() {
    const list = [
      // 特別・チャレンジ系トロフィー
      {
        id: "first_profile", category: "special", icon: "🗺️", name: "じぶんだけの作戦づくり",
        desc: "プロフィールと学習ほうしんを決めた！",
        check: (s) => Boolean(s.profile && s.profile.name)
      },
      {
        id: "first_correct", category: "special", icon: "⭐", name: "はじめてのクリア",
        desc: "問題にはじめて正解した！",
        check: (s) => s.game.totalCorrect >= 1
      },
      {
        id: "dojo_debut", category: "special", icon: "🥋", name: "修行ゾーン入門！",
        desc: "修行ゾーン（まなび道場）ではじめて特訓した！",
        check: (s) => (s.game.dojoSessions || 0) >= 1
      },
      {
        id: "dojo_combo_5", category: "special", icon: "🔥", name: "道場5れんぞくコンボ！",
        desc: "修行ゾーンで5問れんぞく正解を達成した！",
        check: (s) => (s.game.dojoBestCombo || 0) >= 5
      },
      {
        id: "pattern_explorer", category: "special", icon: "🔄", name: "べつのやり方マスター",
        desc: "3つ以上の「教え方パターン」を切り替えて学んだ！",
        check: (s) => (s.game.patternsTried || []).length >= 3
      },
      {
        id: "pattern_all", category: "special", icon: "🌈", name: "10パターン制覇者",
        desc: "10種類すべての教え方パターンを体験した！",
        check: (s) => (s.game.patternsTried || []).length >= 10
      },
      {
        id: "never_give_up", category: "special", icon: "💪", name: "あきらめない心",
        desc: "ヒントや別の教え方を見て、やり直して正解した！",
        check: (s) => s.game.retriesSucceeded >= 1
      }
    ];

    // 総合レベル 10〜90（10レベルごと）
    for (let lv = 10; lv <= 90; lv += 10) {
      list.push({
        id: `overall_lv_${lv}`,
        category: "overall",
        icon: MILESTONE_ICONS[lv],
        name: `総合 Lv.${lv} ${OVERALL_RANK_NAMES[lv]}`,
        desc: `総合レベルが ${lv} に到達した！`,
        check: (s) => getOverallLevelInfo(s.game).level >= lv
      });
    }

    // 伝説のLv.100
    list.push({
      id: "legend_100",
      category: "overall",
      icon: "👑",
      name: "伝説の レベル100 達成！",
      desc: "全5教科Lv.99 ＋ 全50問総合テスト100点満点で完全制覇！",
      check: (s) => getOverallLevelInfo(s.game).isLevel100
    });

    // 各教科（算数・国語・理科・社会・英語）10レベルごと（10, 20, ..., 90, 99）
    const subjectMilestones = [10, 20, 30, 40, 50, 60, 70, 80, 90, 99];
    SUBJECT_IDS.forEach(subId => {
      const meta = SUBJECT_META[subId];
      subjectMilestones.forEach(lv => {
        list.push({
          id: `${subId}_lv_${lv}`,
          category: subId,
          icon: lv === 99 ? "🏆" : MILESTONE_ICONS[lv],
          name: `${meta.icon} ${meta.name} Lv.${lv}${lv === 99 ? " 完全制覇" : ""}`,
          desc: lv === 99
            ? `${meta.name}の全項目をクリアしてLv.99 MAXに到達！`
            : `${meta.name}のレベルが ${lv} に到達した！`,
          check: (s) => {
            const info = getSubjectLevelInfo(subId, s.game);
            return lv === 99 ? info.isMaxed : info.level >= lv;
          }
        });
      });
    });

    return list;
  }

  const TROPHIES = buildTrophies();

  function createInitialGameState() {
    return {
      xp: 0,
      subjectXp: {
        math: 0,
        japanese: 0,
        science: 0,
        social: 0,
        english: 0
      },
      totalCorrect: 0,
      totalAttempted: 0,
      questsCompleted: 0,
      retriesSucceeded: 0,
      maxCombo: 0,
      dojoSessions: 0,
      dojoTotalCorrect: 0,
      dojoBestCombo: 0,
      dojoBestSpeed: 0,
      finalExamBestScore: 0,
      finalExamAttempts: 0,
      patternsTried: [],
      unlockedTrophies: [],
      topicProgress: {},
      stats: {
        calc: 5,
        logic: 5,
        measure: 5,
        spark: 5,
        effort: 5
      }
    };
  }

  function evaluateTrophies(appState) {
    const newlyUnlocked = [];
    const current = new Set(appState.game.unlockedTrophies || []);
    for (const t of TROPHIES) {
      if (!current.has(t.id) && t.check(appState)) {
        current.add(t.id);
        newlyUnlocked.push(t);
      }
    }
    appState.game.unlockedTrophies = [...current];
    return newlyUnlocked;
  }

  return {
    SUBJECT_IDS,
    STATS,
    TROPHIES,
    xpForSubjectLevel,
    totalXpForLevel,
    getSubjectLevelInfo,
    getOverallLevelInfo,
    getDojoRank,
    createInitialGameState,
    evaluateTrophies
  };
})();
