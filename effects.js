/* =========================================================
   まなびクエスト - Canvas パーティクル・花火・ポップアップ演出エンジン
   ========================================================= */

window.MANABI_FX = (() => {
  const canvas = document.getElementById("fx-canvas");
  const ctx = canvas ? canvas.getContext("2d") : null;
  let particles = [];
  let animId = null;
  let calmMode = false;

  const COLORS = [
    "#ff595e", "#ffca3a", "#8ac926", "#1982c4", "#6a4c93",
    "#ff9f1c", "#2ec4b6", "#ff6b9d", "#ffd166"
  ];

  function resize() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  window.addEventListener("resize", resize);
  resize();

  function setCalmMode(isCalm) {
    calmMode = Boolean(isCalm);
    if (calmMode) {
      particles = [];
      if (ctx && canvas) ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  function startLoop() {
    if (animId || !ctx) return;
    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= 0.985;
        p.rotation += p.vRot;
        p.life -= p.decay;

        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;

        if (p.shape === "star") {
          drawStar(ctx, 0, 0, 5, p.size, p.size * 0.45);
          ctx.fill();
        } else if (p.shape === "rect") {
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (particles.length > 0 && !calmMode) {
        animId = requestAnimationFrame(tick);
      } else {
        animId = null;
      }
    };
    animId = requestAnimationFrame(tick);
  }

  function drawStar(c, cx, cy, spikes, outerR, innerR) {
    let rot = (Math.PI / 2) * 3;
    let x = cx;
    let y = cy;
    const step = Math.PI / spikes;
    c.beginPath();
    c.moveTo(cx, cy - outerR);
    for (let i = 0; i < spikes; i++) {
      x = cx + Math.cos(rot) * outerR;
      y = cy + Math.sin(rot) * outerR;
      c.lineTo(x, y);
      rot += step;
      x = cx + Math.cos(rot) * innerR;
      y = cy + Math.sin(rot) * innerR;
      c.lineTo(x, y);
      rot += step;
    }
    c.lineTo(cx, cy - outerR);
    c.closePath();
  }

  function burst(x, y, count = 26, power = 7) {
    if (calmMode || !canvas) return;
    const shapes = ["star", "rect", "circle"];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = (0.4 + Math.random() * 0.9) * power;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.5,
        gravity: 0.18,
        size: 6 + Math.random() * 7,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        shape: shapes[Math.floor(Math.random() * shapes.length)],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.25,
        life: 1,
        decay: 0.015 + Math.random() * 0.015
      });
    }
    startLoop();
  }

  function fireworks(waves = 4) {
    if (calmMode || !canvas) return;
    for (let w = 0; w < waves; w++) {
      setTimeout(() => {
        const rx = canvas.width * (0.2 + Math.random() * 0.6);
        const ry = canvas.height * (0.18 + Math.random() * 0.35);
        burst(rx, ry, 42, 9.5);
      }, w * 320);
    }
  }

  function floatText(text, x, y, color = "#ff595e") {
    if (calmMode) return;
    const el = document.createElement("div");
    el.className = "float-pop";
    el.textContent = text;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.color = color;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1100);
  }

  // オリジナル・マスコットキャラクター「ホシまる」SVG
  function mascotSvg(mood = "happy", size = 84) {
    const isKing = mood === "king";
    const isDojo = mood === "dojo";
    const eyeExpr =
      mood === "cheer" || isKing
        ? `<path d="M30 44 Q35 38 40 44" fill="none" stroke="#2c2140" stroke-width="3.2" stroke-linecap="round"/>
           <path d="M56 44 Q61 38 66 44" fill="none" stroke="#2c2140" stroke-width="3.2" stroke-linecap="round"/>`
        : isDojo
          ? `<line x1="29" y1="38" x2="41" y2="41" stroke="#2c2140" stroke-width="3" stroke-linecap="round"/>
             <line x1="67" y1="38" x2="55" y2="41" stroke="#2c2140" stroke-width="3" stroke-linecap="round"/>
             <circle cx="35" cy="45" r="4" fill="#2c2140"/>
             <circle cx="61" cy="45" r="4" fill="#2c2140"/>
             <circle cx="36.5" cy="43.5" r="1.4" fill="#fff"/>
             <circle cx="62.5" cy="43.5" r="1.4" fill="#fff"/>`
          : mood === "think"
            ? `<circle cx="35" cy="43" r="4" fill="#2c2140"/>
               <circle cx="61" cy="43" r="4" fill="#2c2140"/>
               <circle cx="36.5" cy="41.5" r="1.4" fill="#fff"/>
               <circle cx="62.5" cy="41.5" r="1.4" fill="#fff"/>`
            : `<ellipse cx="35" cy="44" rx="4.2" ry="5" fill="#2c2140"/>
               <ellipse cx="61" cy="44" rx="4.2" ry="5" fill="#2c2140"/>
               <circle cx="36.5" cy="42" r="1.6" fill="#fff"/>
               <circle cx="62.5" cy="42" r="1.6" fill="#fff"/>`;

    const mouth =
      mood === "think"
        ? `<circle cx="48" cy="56" r="3.2" fill="#e05a47"/>`
        : `<path d="M40 53 Q48 63 56 53" fill="none" stroke="#2c2140" stroke-width="3" stroke-linecap="round"/>`;

    const headband = isDojo
      ? `<path d="M24 34 Q48 28 72 34 L72 40 Q48 34 24 40 Z" fill="#ef233c" stroke="#2c2140" stroke-width="2"/>
         <path d="M72 36 L86 30 L84 37 L88 42 L72 39 Z" fill="#ef233c" stroke="#2c2140" stroke-width="1.8" stroke-linejoin="round"/>`
      : "";

    const crown = isKing
      ? `<polygon points="30,19 36,6 48,14 60,6 66,19" fill="#ffd166" stroke="#b56c00" stroke-width="2.2" stroke-linejoin="round"/>
         <circle cx="48" cy="14" r="2.5" fill="#ff595e"/>`
      : `<circle cx="48" cy="12" r="5" fill="#ffd166" stroke="#d97706" stroke-width="2"/>
         <line x1="48" y1="17" x2="48" y2="23" stroke="#d97706" stroke-width="2.5"/>`;

    return `
      <svg class="mascot-svg mascot-${mood}" viewBox="0 0 96 96" width="${size}" height="${size}" aria-hidden="true">
        <defs>
          <linearGradient id="mBody" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#ffe066"/>
            <stop offset="100%" stop-color="#ff9f1c"/>
          </linearGradient>
        </defs>
        ${crown}
        <ellipse cx="48" cy="84" rx="22" ry="5" fill="rgba(44,33,64,0.14)"/>
        <path d="M22 50 C22 27 32 21 48 21 C64 21 74 27 74 50 C74 70 64 78 48 78 C32 78 22 70 22 50 Z" fill="url(#mBody)" stroke="#2c2140" stroke-width="3"/>
        ${headband}
        <ellipse cx="28" cy="53" rx="5" ry="3.2" fill="#ff758f" opacity="0.65"/>
        <ellipse cx="68" cy="53" rx="5" ry="3.2" fill="#ff758f" opacity="0.65"/>
        ${eyeExpr}
        ${mouth}
        <path d="M16 49 Q11 43 17 39" fill="none" stroke="#2c2140" stroke-width="3" stroke-linecap="round"/>
        <path d="M80 49 Q85 43 79 39" fill="none" stroke="#2c2140" stroke-width="3" stroke-linecap="round"/>
      </svg>`;
  }

  // =========================================================
  // 学年(1〜6)に応じて「ちび絵本風 → アニメ風 → リアル精密風」に進化するパートナーSVG
  // =========================================================
  const PARTNERS = [
    { id: "fox", name: "キツネ", emoji: "🦊" },
    { id: "dino", name: "ティラノ", emoji: "🦕" },
    { id: "cat", name: "ネコ", emoji: "🐱" },
    { id: "dog", name: "シバ犬", emoji: "🐶" },
    { id: "lion", name: "ライオン", emoji: "🦁" },
    { id: "rocket", name: "ロケット", emoji: "🚀" }
  ];

  function getGradeStage(grade) {
    const g = Number(grade) || 1;
    if (g <= 2) return 1; // 小1-2: ゆるかわ絵本スタイル
    if (g <= 4) return 2; // 小3-4: しゃっきり冒険アニメスタイル
    return 3;             // 小5-6: 陰影・立体感・質感のリアルイラストスタイル
  }

  function partnerSvg(partnerId = "fox", grade = 1, size = 76) {
    const stage = getGradeStage(grade);
    const uid = `${partnerId}_${stage}_${Math.floor(Math.random() * 9999)}`;
    const bgGrad = stage === 1
      ? `<linearGradient id="bg_${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff8e1"/><stop offset="100%" stop-color="#ffe8c2"/></linearGradient>`
      : stage === 2
        ? `<linearGradient id="bg_${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="100%" stop-color="#fef3c7"/></linearGradient>`
        : `<radialGradient id="bg_${uid}" cx="35%" cy="30%" r="75%"><stop offset="0%" stop-color="#312e81"/><stop offset="65%" stop-color="#1e1b4b"/><stop offset="100%" stop-color="#0f172a"/></radialGradient>`;

    let art = "";

    if (partnerId === "fox") {
      if (stage === 1) {
        art = `
          <polygon points="24,36 30,14 44,28" fill="#ff9f43" stroke="#272343" stroke-width="2.5" stroke-linejoin="round"/>
          <polygon points="72,36 66,14 52,28" fill="#ff9f43" stroke="#272343" stroke-width="2.5" stroke-linejoin="round"/>
          <circle cx="48" cy="54" r="28" fill="#ff9f43" stroke="#272343" stroke-width="2.8"/>
          <ellipse cx="48" cy="64" rx="18" ry="12" fill="#fff8eb"/>
          <circle cx="37" cy="50" r="4.5" fill="#272343"/><circle cx="38.5" cy="48.5" r="1.6" fill="#fff"/>
          <circle cx="59" cy="50" r="4.5" fill="#272343"/><circle cx="60.5" cy="48.5" r="1.6" fill="#fff"/>
          <ellipse cx="48" cy="59" rx="4" ry="3" fill="#272343"/>
          <circle cx="29" cy="58" r="4" fill="#ff85a2" opacity="0.6"/>
          <circle cx="67" cy="58" r="4" fill="#ff85a2" opacity="0.6"/>`;
      } else if (stage === 2) {
        art = `
          <defs><linearGradient id="fx2_${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ff922b"/><stop offset="100%" stop-color="#e8590c"/></linearGradient></defs>
          <polygon points="20,42 26,10 44,30" fill="url(#fx2_${uid})" stroke="#272343" stroke-width="2.4" stroke-linejoin="round"/>
          <polygon points="26,34 29,18 39,30" fill="#ffd8a8"/>
          <polygon points="76,42 70,10 52,30" fill="url(#fx2_${uid})" stroke="#272343" stroke-width="2.4" stroke-linejoin="round"/>
          <polygon points="70,34 67,18 57,30" fill="#ffd8a8"/>
          <path d="M18,52 Q22,28 48,28 Q74,28 78,52 L64,74 Q48,84 32,74 Z" fill="url(#fx2_${uid})" stroke="#272343" stroke-width="2.5"/>
          <path d="M22,56 Q34,54 48,78 Q62,54 74,56 L64,74 Q48,84 32,74 Z" fill="#fff5eb"/>
          <path d="M32,46 L42,49 L34,53 Z" fill="#272343"/><circle cx="36" cy="49" r="1.5" fill="#fff"/>
          <path d="M64,46 L54,49 L62,53 Z" fill="#272343"/><circle cx="60" cy="49" r="1.5" fill="#fff"/>
          <polygon points="44,64 52,64 48,70" fill="#1f1b2e"/>`;
      } else {
        art = `
          <defs>
            <linearGradient id="fx3_${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f97316"/><stop offset="55%" stop-color="#c2410c"/><stop offset="100%" stop-color="#7c2d12"/></linearGradient>
            <linearGradient id="fx3w_${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff7ed"/><stop offset="100%" stop-color="#fed7aa"/></linearGradient>
          </defs>
          <polygon points="18,46 22,8 44,28" fill="url(#fx3_${uid})" stroke="#1c1917" stroke-width="1.8"/>
          <polygon points="22,38 25,15 38,29" fill="#292524"/>
          <polygon points="78,46 74,8 52,28" fill="url(#fx3_${uid})" stroke="#1c1917" stroke-width="1.8"/>
          <polygon points="74,38 71,15 58,29" fill="#292524"/>
          <path d="M16,52 L28,32 L48,25 L68,32 L80,52 L66,70 L48,84 L30,70 Z" fill="url(#fx3_${uid})" stroke="#1c1917" stroke-width="1.8"/>
          <path d="M18,54 L36,58 L48,84 L60,58 L78,54 L66,70 L48,84 L30,70 Z" fill="url(#fx3w_${uid})"/>
          <path d="M40,34 L48,66 L56,34" fill="none" stroke="#9a3412" stroke-width="2" opacity="0.55"/>
          <polygon points="30,45 43,49 33,52" fill="#f59e0b"/><circle cx="36" cy="48.5" r="2.2" fill="#0c0a09"/><circle cx="37" cy="47.5" r="0.9" fill="#fff"/>
          <polygon points="66,45 53,49 63,52" fill="#f59e0b"/><circle cx="60" cy="48.5" r="2.2" fill="#0c0a09"/><circle cx="61" cy="47.5" r="0.9" fill="#fff"/>
          <path d="M43,69 L53,69 L48,76 Z" fill="#0c0a09"/>
          <line x1="22" y1="64" x2="34" y2="66" stroke="#d6d3d1" stroke-width="1.1"/><line x1="74" y1="64" x2="62" y2="66" stroke="#d6d3d1" stroke-width="1.1"/>`;
      }
    } else if (partnerId === "dino") {
      if (stage === 1) {
        art = `
          <rect x="24" y="24" width="48" height="46" rx="22" fill="#63e6be" stroke="#272343" stroke-width="2.8"/>
          <circle cx="38" cy="42" r="4.5" fill="#272343"/><circle cx="39.5" cy="40.5" r="1.5" fill="#fff"/>
          <circle cx="58" cy="42" r="4.5" fill="#272343"/><circle cx="59.5" cy="40.5" r="1.5" fill="#fff"/>
          <path d="M36,56 Q48,64 60,56" fill="none" stroke="#272343" stroke-width="2.5" stroke-linecap="round"/>
          <circle cx="30" cy="20" r="6" fill="#ffd43b" stroke="#272343" stroke-width="2"/>
          <circle cx="48" cy="17" r="6" fill="#ffd43b" stroke="#272343" stroke-width="2"/>
          <circle cx="66" cy="20" r="6" fill="#ffd43b" stroke="#272343" stroke-width="2"/>`;
      } else if (stage === 2) {
        art = `
          <defs><linearGradient id="dn2_${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#38d9a9"/><stop offset="100%" stop-color="#0ca678"/></linearGradient></defs>
          <path d="M22,74 L24,42 Q24,20 50,20 Q74,20 78,40 L78,52 L54,54 L72,62 Q64,76 44,76 Z" fill="url(#dn2_${uid})" stroke="#272343" stroke-width="2.5" stroke-linejoin="round"/>
          <polygon points="56,54 61,60 66,54 71,60 75,53" fill="#ffffff" stroke="#272343" stroke-width="1.2"/>
          <circle cx="46" cy="34" r="5" fill="#fff" stroke="#272343" stroke-width="1.8"/><circle cx="48" cy="34" r="2.5" fill="#272343"/>
          <circle cx="68" cy="34" r="2.2" fill="#087f5b"/>`;
      } else {
        art = `
          <defs><linearGradient id="dn3_${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#15803d"/><stop offset="55%" stop-color="#14532d"/><stop offset="100%" stop-color="#052e16"/></linearGradient></defs>
          <path d="M16,80 L22,40 L36,22 L62,19 L82,34 L82,48 L52,52 L76,62 L64,74 L42,74 L38,84 Z" fill="url(#dn3_${uid})" stroke="#022c22" stroke-width="1.8"/>
          <path d="M28,36 Q46,24 72,30" fill="none" stroke="#4ade80" stroke-width="2" opacity="0.45"/>
          <polygon points="54,52 58,60 62,52 67,59 71,51 75,58 79,49" fill="#fefce8"/>
          <ellipse cx="47" cy="34" rx="5.5" ry="3.8" fill="#facc15"/><rect x="46.2" y="30.5" width="1.8" height="7" fill="#052e16"/>
          <circle cx="71" cy="33" r="2.2" fill="#022c22"/>
          <path d="M24,52 L34,50 M26,60 L38,57" stroke="#22c55e" stroke-width="1.4" opacity="0.5"/>`;
      }
    } else if (partnerId === "rocket") {
      if (stage === 1) {
        art = `
          <ellipse cx="48" cy="48" rx="18" ry="28" fill="#ff6b6b" stroke="#272343" stroke-width="2.8"/>
          <circle cx="48" cy="44" r="9" fill="#a5f3fc" stroke="#272343" stroke-width="2.4"/>
          <polygon points="30,62 18,74 34,72" fill="#ffd43b" stroke="#272343" stroke-width="2.2"/>
          <polygon points="66,62 78,74 62,72" fill="#ffd43b" stroke="#272343" stroke-width="2.2"/>
          <polygon points="40,76 48,88 56,76" fill="#ff922b"/>`;
      } else if (stage === 2) {
        art = `
          <defs><linearGradient id="rk2_${uid}" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#f8fafc"/><stop offset="100%" stop-color="#cbd5e1"/></linearGradient></defs>
          <path d="M48,12 C62,24 66,46 64,68 L32,68 C30,46 34,24 48,12 Z" fill="url(#rk2_${uid})" stroke="#272343" stroke-width="2.5"/>
          <path d="M48,12 C55,18 59,25 61,30 L35,30 C37,25 41,18 48,12 Z" fill="#ef4444" stroke="#272343" stroke-width="2"/>
          <circle cx="48" cy="44" r="9" fill="#38bdf8" stroke="#272343" stroke-width="2.2"/>
          <polygon points="32,54 16,74 34,68" fill="#ef4444" stroke="#272343" stroke-width="2.2"/>
          <polygon points="64,54 80,74 62,68" fill="#ef4444" stroke="#272343" stroke-width="2.2"/>
          <polygon points="39,70 48,90 57,70" fill="#f97316"/>
          <polygon points="43,70 48,83 53,70" fill="#fde047"/>`;
      } else {
        art = `
          <defs>
            <linearGradient id="rk3_${uid}" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#94a3b8"/><stop offset="40%" stop-color="#f8fafc"/><stop offset="100%" stop-color="#475569"/></linearGradient>
            <linearGradient id="rkf_${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#38bdf8"/><stop offset="50%" stop-color="#f97316"/><stop offset="100%" stop-color="rgba(239,68,68,0)"/></linearGradient>
          </defs>
          <circle cx="20" cy="22" r="1.5" fill="#fff"/><circle cx="76" cy="26" r="1.8" fill="#fde047"/><circle cx="72" cy="74" r="1.3" fill="#fff"/>
          <ellipse cx="48" cy="82" rx="9" ry="13" fill="url(#rkf_${uid})"/>
          <path d="M48,8 C60,22 64,46 62,70 L34,70 C32,46 36,22 48,8 Z" fill="url(#rk3_${uid})" stroke="#0f172a" stroke-width="1.6"/>
          <rect x="42" y="34" width="12" height="14" rx="6" fill="#0ea5e9" stroke="#0f172a" stroke-width="1.6"/>
          <rect x="44" y="36" width="4" height="6" rx="2" fill="#e0f2fe" opacity="0.8"/>
          <polygon points="33,52 17,74 34,68" fill="#1e293b" stroke="#0f172a" stroke-width="1.5"/>
          <polygon points="63,52 79,74 62,68" fill="#1e293b" stroke="#0f172a" stroke-width="1.5"/>
          <rect x="38" y="68" width="20" height="6" rx="2" fill="#334155"/>`;
      }
    } else {
      // cat / dog / lion の共通3段階進化（カラー・耳・たてがみ差別化）
      const pal = partnerId === "cat"
        ? { c1: "#ffd8a8", c2: "#f59f00", c3: "#92400e", ear: "point", mane: false }
        : partnerId === "dog"
          ? { c1: "#f3c68f", c2: "#d97706", c3: "#78350f", ear: "flop", mane: false }
          : { c1: "#ffe066", c2: "#f59e0b", c3: "#9a3412", ear: "round", mane: true };

      const maneSvg = pal.mane
        ? `<circle cx="48" cy="52" r="${stage === 3 ? 35 : 32}" fill="${stage === 3 ? "#7c2d12" : "#b45309"}" stroke="#1c1917" stroke-width="${stage === 3 ? 1.8 : 2.5}"/>`
        : "";
      const earsSvg = pal.ear === "point"
        ? `<polygon points="22,42 26,14 44,30" fill="${pal.c2}" stroke="#1c1917" stroke-width="2"/><polygon points="74,42 70,14 52,30" fill="${pal.c2}" stroke="#1c1917" stroke-width="2"/>`
        : pal.ear === "flop"
          ? `<ellipse cx="22" cy="48" rx="9" ry="18" transform="rotate(14 22 48)" fill="${pal.c3}" stroke="#1c1917" stroke-width="2"/><ellipse cx="74" cy="48" rx="9" ry="18" transform="rotate(-14 74 48)" fill="${pal.c3}" stroke="#1c1917" stroke-width="2"/>`
          : `<circle cx="26" cy="28" r="10" fill="${pal.c2}" stroke="#1c1917" stroke-width="2"/><circle cx="70" cy="28" r="10" fill="${pal.c2}" stroke="#1c1917" stroke-width="2"/>`;

      if (stage === 1) {
        art = `
          ${maneSvg}${earsSvg}
          <circle cx="48" cy="54" r="26" fill="${pal.c1}" stroke="#272343" stroke-width="2.6"/>
          <circle cx="38" cy="50" r="4.5" fill="#272343"/><circle cx="39.5" cy="48.5" r="1.5" fill="#fff"/>
          <circle cx="58" cy="50" r="4.5" fill="#272343"/><circle cx="59.5" cy="48.5" r="1.5" fill="#fff"/>
          <ellipse cx="48" cy="58" rx="4" ry="3" fill="#272343"/>
          <path d="M42,64 Q48,69 54,64" fill="none" stroke="#272343" stroke-width="2.2" stroke-linecap="round"/>`;
      } else if (stage === 2) {
        art = `
          <defs><linearGradient id="an2_${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${pal.c1}"/><stop offset="100%" stop-color="${pal.c2}"/></linearGradient></defs>
          ${maneSvg}${earsSvg}
          <path d="M22,52 Q24,28 48,28 Q72,28 74,52 Q74,76 48,79 Q22,76 22,52 Z" fill="url(#an2_${uid})" stroke="#272343" stroke-width="2.4"/>
          <ellipse cx="48" cy="64" rx="14" ry="10" fill="#fff8eb"/>
          <ellipse cx="37" cy="49" rx="4.2" ry="5" fill="#272343"/><circle cx="38.5" cy="47" r="1.6" fill="#fff"/>
          <ellipse cx="59" cy="49" rx="4.2" ry="5" fill="#272343"/><circle cx="60.5" cy="47" r="1.6" fill="#fff"/>
          <polygon points="44,58 52,58 48,63" fill="#1f1b2e"/>
          <path d="M41,67 Q48,72 55,67" fill="none" stroke="#272343" stroke-width="2.2" stroke-linecap="round"/>`;
      } else {
        art = `
          <defs><linearGradient id="an3_${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${pal.c2}"/><stop offset="65%" stop-color="${pal.c3}"/><stop offset="100%" stop-color="#1c1917"/></linearGradient></defs>
          ${maneSvg}${earsSvg}
          <path d="M21,50 L28,31 L48,26 L68,31 L75,50 L66,72 L48,81 L30,72 Z" fill="url(#an3_${uid})" stroke="#0c0a09" stroke-width="1.8"/>
          <path d="M35,59 Q48,54 61,59 L57,74 Q48,80 39,74 Z" fill="#fef3c7" opacity="0.92"/>
          <ellipse cx="36" cy="47" rx="5" ry="3.2" fill="#facc15"/><circle cx="36.5" cy="47" r="2.1" fill="#0c0a09"/><circle cx="37.4" cy="46.2" r="0.8" fill="#fff"/>
          <ellipse cx="60" cy="47" rx="5" ry="3.2" fill="#facc15"/><circle cx="59.5" cy="47" r="2.1" fill="#0c0a09"/><circle cx="60.4" cy="46.2" r="0.8" fill="#fff"/>
          <polygon points="43,60 53,60 48,66" fill="#0c0a09"/>
          <line x1="22" y1="62" x2="35" y2="63" stroke="#e7e5e4" stroke-width="1.2"/><line x1="74" y1="62" x2="61" y2="63" stroke="#e7e5e4" stroke-width="1.2"/>`;
      }
    }

    const stageLabel = stage === 1 ? "ちび" : stage === 2 ? "成長" : "リアル";
    return `
      <svg class="partner-svg stage-${stage}" viewBox="0 0 96 96" width="${size}" height="${size}" aria-label="${partnerId} (${stageLabel})">
        <defs>${bgGrad}</defs>
        <rect x="3" y="3" width="90" height="90" rx="22" fill="url(#bg_${uid})" stroke="#272343" stroke-width="3"/>
        ${art}
      </svg>`;
  }

  // =========================================================
  // レベル(1〜99)に応じて4段階で劇的に進化する5つの島アート
  // Stage1(1-24):平面 / Stage2(25-49):立体 / Stage3(50-79):3D高精細 / Stage4(80-99):リアル立体画像
  // =========================================================
  const STAGE3_ISLAND_IMAGES = {
    math: "assets/islands/math_3d.jpg",
    japanese: "assets/islands/japanese_3d.jpg",
    science: "assets/islands/science_3d.jpg",
    social: "assets/islands/social_3d.jpg",
    english: "assets/islands/english_3d.jpg"
  };

  const REAL_ISLAND_IMAGES = {
    math: "assets/islands/math_real.jpg",
    japanese: "assets/islands/japanese_real.jpg",
    science: "assets/islands/science_real.jpg",
    social: "assets/islands/social_real.jpg",
    english: "assets/islands/english_real.jpg"
  };

  const BOSS_FORTRESS_IMAGE = "assets/islands/boss_fortress.jpg";

  function getIslandStage(level) {
    const lv = Number(level) || 1;
    if (lv >= 80) return 4;
    if (lv >= 50) return 3;
    if (lv >= 25) return 2;
    return 1;
  }

  function getIslandStageName(stage) {
    if (stage === 4) return "Lv.80〜99：リアル立体画像";
    if (stage === 3) return "Lv.50〜79：3D高精細立体画像";
    if (stage === 2) return "Lv.25〜49：3D立体";
    return "Lv.1〜24：平面";
  }

  function islandArtSvg(subId, level, cx, cy, forceStage = null) {
    const st = forceStage || getIslandStage(level);
    const id = `isl_${subId}_${st}_${Math.floor(Math.random() * 9999)}`;
    const rx = subId === "english" ? 84 : 94;
    const ry = subId === "english" ? 38 : 50;

    // テーマ別カラー（海面の影・崖・地表・光沢）
    const themes = {
      math: { top1: "#ffe599", top2: "#f59e0b", cliff: "#b45309", cliffDeep: "#78350f", aura: "#fde047" },
      english: { top1: "#e9d5ff", top2: "#a855f7", cliff: "#6b21a8", cliffDeep: "#3b0764", aura: "#d8b4fe" },
      japanese: { top1: "#ffc8dd", top2: "#f472b6", cliff: "#9d174d", cliffDeep: "#500724", aura: "#fbcfe8" },
      science: { top1: "#a7f3d0", top2: "#10b981", cliff: "#065f46", cliffDeep: "#022c22", aura: "#6ee7b7" },
      social: { top1: "#bae6fd", top2: "#0ea5e9", cliff: "#0369a1", cliffDeep: "#0c4a6e", aura: "#7dd3fc" }
    };
    const th = themes[subId] || themes.math;

    // Stage 3: 3D高精細立体画像 / Stage 4: リアル立体画像
    if ((st === 3 && STAGE3_ISLAND_IMAGES[subId]) || (st === 4 && REAL_ISLAND_IMAGES[subId])) {
      const isReal = st === 4;
      const imgHref = isReal ? REAL_ISLAND_IMAGES[subId] : STAGE3_ISLAND_IMAGES[subId];
      const imgSize = subId === "english" ? (isReal ? 132 : 124) : (isReal ? 148 : 138);
      const clipR = imgSize / 2 - 4;
      const imgY = cy - 16;
      return `
        <defs>
          <clipPath id="${id}_clip">
            <circle cx="${cx}" cy="${imgY}" r="${clipR}" />
          </clipPath>
          <radialGradient id="${id}_glow" cx="50%" cy="50%" r="50%">
            <stop offset="70%" stop-color="${th.aura}" stop-opacity="${isReal ? "0.8" : "0.45"}"/>
            <stop offset="100%" stop-color="${th.aura}" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <ellipse cx="${cx}" cy="${cy + 20}" rx="${rx - 8}" ry="16" fill="rgba(15,23,42,0.28)"/>
        ${isReal ? `<circle class="island-float-aura" cx="${cx}" cy="${imgY}" r="${clipR + 12}" fill="url(#${id}_glow)"/>` : ""}
        <circle cx="${cx}" cy="${imgY}" r="${clipR + 3}" fill="${isReal ? "#ffe066" : "#ffffff"}" stroke="#272343" stroke-width="3"/>
        <image href="${imgHref}" x="${cx - imgSize / 2}" y="${imgY - imgSize / 2}" width="${imgSize}" height="${imgSize}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id}_clip)"/>
        <circle cx="${cx}" cy="${imgY}" r="${clipR}" fill="none" stroke="rgba(255,255,255,0.75)" stroke-width="2"/>
        ${isReal ? `<text x="${cx - clipR - 4}" y="${imgY - clipR + 14}" font-size="16">✨</text><text x="${cx + clipR - 10}" y="${imgY - clipR + 16}" font-size="16">✨</text>` : ""}`;
    }

    let defs = `
      <defs>
        <radialGradient id="${id}_surf" cx="35%" cy="28%" r="72%">
          <stop offset="0%" stop-color="${th.top1}"/>
          <stop offset="100%" stop-color="${th.top2}"/>
        </radialGradient>
        <linearGradient id="${id}_cliff" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${th.cliff}"/>
          <stop offset="100%" stop-color="${th.cliffDeep}"/>
        </linearGradient>
      </defs>`;

    const aura = "";

    // 2. 海の波紋・ドロップシャドウ（Stage 2以上：深い3D立体影）
    const waterShadow = st >= 2
      ? `<ellipse cx="${cx}" cy="${cy + 22}" rx="${rx + 10}" ry="${ry - 4}" fill="rgba(15, 23, 42, 0.28)"/>
         <ellipse cx="${cx}" cy="${cy + 20}" rx="${rx + 14}" ry="${ry - 2}" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="2"/>`
      : "";

    // 3. 3Dの崖・厚み（Stage 2は本格的な3D立体崖＆岩肌ハイライト！）
    const cliffH = st === 1 ? 0 : 22;
    const cliffBody = st >= 2
      ? `<path d="M ${cx - rx} ${cy} L ${cx - rx + 10} ${cy + cliffH} A ${rx - 10} ${ry - 4} 0 0 0 ${cx + rx - 10} ${cy + cliffH} L ${cx + rx} ${cy} Z" fill="url(#${id}_cliff)" stroke="#272343" stroke-width="2.5"/>
         <path d="M ${cx - rx + 18} ${cy + 9} Q ${cx} ${cy + ry + 14} ${cx + rx - 18} ${cy + 9}" fill="none" stroke="rgba(255,255,255,0.34)" stroke-width="2.4"/>
         <path d="M ${cx - rx + 32} ${cy + 15} L ${cx - rx + 26} ${cy + 26} M ${cx + rx - 32} ${cy + 15} L ${cx + rx - 26} ${cy + 26}" stroke="rgba(0,0,0,0.22)" stroke-width="2"/>`
      : "";
    const cliffStrata = "";

    // 4. 島の地表（Stage 1はフラット平面、Stage 2は3D立体グラデーション＋光沢リム）
    const surface = st === 1
      ? `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${th.top1}" stroke="#272343" stroke-width="3.2"/>`
      : `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${id}_surf)" stroke="#272343" stroke-width="2.8"/>
         <ellipse cx="${cx - 12}" cy="${cy - 8}" rx="${rx - 22}" ry="${ry - 16}" fill="rgba(255,255,255,0.26)"/>`;

    // 5. 各教科のランドマーク（段階ごとに精密・立体進化！）
    let landmark = "";
    if (subId === "math") {
      if (st === 1) {
        landmark = `<polygon points="${cx - 28},${cy + 4} ${cx},${cy - 34} ${cx + 28},${cy + 4}" fill="#ff9f1c" stroke="#272343" stroke-width="2.5"/>`;
      } else if (st === 2) {
        landmark = `
          <polygon points="${cx - 34},${cy + 6} ${cx - 4},${cy - 42} ${cx + 8},${cy + 10}" fill="#fb923c" stroke="#272343" stroke-width="2.2"/>
          <polygon points="${cx - 4},${cy - 42} ${cx + 32},${cy + 4} ${cx + 8},${cy + 10}" fill="#c2410c" stroke="#272343" stroke-width="2.2"/>
          <polygon points="${cx + 16},${cy + 8} ${cx + 36},${cy - 22} ${cx + 54},${cy + 8}" fill="#f59e0b" stroke="#272343" stroke-width="2"/>`;
      } else {
        landmark = `
          <ellipse cx="${cx - 40}" cy="${cy + 10}" rx="18" ry="8" fill="#38bdf8" stroke="#0369a1" stroke-width="1.5"/>
          <polygon points="${cx - 36},${cy + 8} ${cx - 4},${cy - 48} ${cx + 10},${cy + 12}" fill="#f59e0b" stroke="#1c1917" stroke-width="2"/>
          <polygon points="${cx - 4},${cy - 48} ${cx + 36},${cy + 6} ${cx + 10},${cy + 12}" fill="#9a3412" stroke="#1c1917" stroke-width="2"/>
          <polygon points="${cx - 12},${cy - 34} ${cx - 4},${cy - 48} ${cx + 6},${cy - 34}" fill="#fef08a" stroke="#b45309" stroke-width="1.4"/>
          <polygon points="${cx + 22},${cy + 8} ${cx + 42},${cy - 26} ${cx + 60},${cy + 8}" fill="#d97706" stroke="#1c1917" stroke-width="1.8"/>`;
      }
    } else if (subId === "japanese") {
      if (st === 1) {
        landmark = `
          <rect x="${cx - 5}" y="${cy - 8}" width="10" height="16" fill="#7f4f24"/>
          <circle cx="${cx}" cy="${cy - 20}" r="18" fill="#ff5c8a" stroke="#272343" stroke-width="2.5"/>`;
      } else if (st === 2) {
        landmark = `
          <rect x="${cx - 6}" y="${cy - 10}" width="12" height="22" fill="#78350f"/>
          <circle cx="${cx - 24}" cy="${cy - 18}" r="18" fill="#f43f5e" stroke="#272343" stroke-width="2.2"/>
          <circle cx="${cx + 2}" cy="${cy - 28}" r="22" fill="#fb7185" stroke="#272343" stroke-width="2.2"/>
          <circle cx="${cx + 24}" cy="${cy - 16}" r="16" fill="#e11d48" stroke="#272343" stroke-width="2.2"/>`;
      } else {
        landmark = `
          <rect x="${cx - 42}" y="${cy - 16}" width="5" height="24" fill="#dc2626" stroke="#1c1917" stroke-width="1.2"/>
          <rect x="${cx - 22}" y="${cy - 16}" width="5" height="24" fill="#dc2626" stroke="#1c1917" stroke-width="1.2"/>
          <rect x="${cx - 48}" y="${cy - 20}" width="37" height="5" rx="2" fill="#b91c1c" stroke="#1c1917" stroke-width="1.2"/>
          <rect x="${cx + 6}" y="${cy - 12}" width="12" height="24" fill="#5c2d0c"/>
          <circle cx="${cx - 6}" cy="${cy - 22}" r="19" fill="#e11d48" stroke="#1c1917" stroke-width="1.8"/>
          <circle cx="${cx + 16}" cy="${cy - 32}" r="23" fill="#fda4af" stroke="#1c1917" stroke-width="1.8"/>
          <circle cx="${cx + 36}" cy="${cy - 18}" r="17" fill="#f43f5e" stroke="#1c1917" stroke-width="1.8"/>
          <circle cx="${cx + 10}" cy="${cy - 36}" r="7" fill="#fff1f2" opacity="0.65"/>`;
      }
    } else if (subId === "science") {
      if (st === 1) {
        landmark = `<path d="M ${cx - 22} ${cy + 6} L ${cx} ${cy - 32} L ${cx + 22} ${cy + 6} Z" fill="#16b889" stroke="#272343" stroke-width="2.5"/>`;
      } else if (st === 2) {
        landmark = `
          <path d="M ${cx - 32} ${cy + 8} L ${cx - 8} ${cy - 38} L ${cx + 8} ${cy - 38} L ${cx + 32} ${cy + 8} Z" fill="#059669" stroke="#272343" stroke-width="2.2"/>
          <ellipse cx="${cx}" cy="${cy - 38}" rx="8" ry="3.5" fill="#fbbf24" stroke="#272343" stroke-width="1.5"/>
          <circle cx="${cx + 24}" cy="${cy - 24}" r="10" fill="#a7f3d0" stroke="#272343" stroke-width="2"/>`;
      } else {
        landmark = `
          <path d="M ${cx - 38} ${cy + 8} L ${cx - 12} ${cy - 44} L ${cx + 6} ${cy - 44} L ${cx + 28} ${cy + 8} Z" fill="#047857" stroke="#022c22" stroke-width="2"/>
          <path d="M ${cx - 12} ${cy - 44} L ${cx - 3} ${cy - 28} L ${cx + 6} ${cy - 44} Z" fill="#f97316"/>
          <circle cx="${cx - 3}" cy="${cy - 54}" r="7" fill="#ffffff" opacity="0.85"/>
          <circle cx="${cx + 8}" cy="${cy - 60}" r="5" fill="#ffffff" opacity="0.7"/>
          <path d="M ${cx + 12} ${cy + 8} A 22 22 0 0 1 ${cx + 56} ${cy + 8} Z" fill="#38bdf8" stroke="#0c4a6e" stroke-width="2"/>
          <path d="M ${cx + 22} ${cy - 4} A 10 10 0 0 1 ${cx + 34} ${cy - 10}" fill="none" stroke="#e0f2fe" stroke-width="2.5" stroke-linecap="round"/>`;
      }
    } else if (subId === "social") {
      if (st === 1) {
        landmark = `
          <rect x="${cx - 20}" y="${cy - 12}" width="40" height="20" fill="#ffffff" stroke="#272343" stroke-width="2.5"/>
          <polygon points="${cx - 26},${cy - 12} ${cx},${cy - 30} ${cx + 26},${cy - 12}" fill="#3a86ff" stroke="#272343" stroke-width="2.5"/>`;
      } else if (st === 2) {
        landmark = `
          <polygon points="${cx - 32},${cy + 10} ${cx - 24},${cy - 8} ${cx + 24},${cy - 8} ${cx + 32},${cy + 10}" fill="#64748b" stroke="#272343" stroke-width="2"/>
          <rect x="${cx - 20}" y="${cy - 26}" width="40" height="18" fill="#ffffff" stroke="#272343" stroke-width="2"/>
          <polygon points="${cx - 28},${cy - 24} ${cx},${cy - 42} ${cx + 28},${cy - 24}" fill="#2563eb" stroke="#272343" stroke-width="2"/>`;
      } else {
        landmark = `
          <polygon points="${cx - 38},${cy + 12} ${cx - 28},${cy - 6} ${cx + 28},${cy - 6} ${cx + 38},${cy + 12}" fill="#475569" stroke="#0f172a" stroke-width="2"/>
          <rect x="${cx - 24}" y="${cy - 22}" width="48" height="16" fill="#f8fafc" stroke="#0f172a" stroke-width="1.8"/>
          <polygon points="${cx - 32},${cy - 20} ${cx},${cy - 34} ${cx + 32},${cy - 20}" fill="#1d4ed8" stroke="#0f172a" stroke-width="1.8"/>
          <rect x="${cx - 15}" y="${cy - 38}" width="30" height="12" fill="#f8fafc" stroke="#0f172a" stroke-width="1.6"/>
          <polygon points="${cx - 22},${cy - 36} ${cx},${cy - 52} ${cx + 22},${cy - 36}" fill="#1e3a8a" stroke="#0f172a" stroke-width="1.6"/>
          <circle cx="${cx - 10}" cy="${cy - 52}" r="3" fill="#facc15"/><circle cx="${cx + 10}" cy="${cy - 52}" r="3" fill="#facc15"/>`;
      }
    } else {
      // english
      if (st === 1) {
        landmark = `
          <circle cx="${cx - 22}" cy="${cy - 6}" r="11" fill="#8b5cf6" stroke="#272343" stroke-width="2"/>
          <text x="${cx - 22}" y="${cy - 2}" text-anchor="middle" font-size="11" font-weight="bold" fill="#fff">A</text>
          <circle cx="${cx}" cy="${cy - 12}" r="12" fill="#a78bfa" stroke="#272343" stroke-width="2"/>
          <text x="${cx}" y="${cy - 8}" text-anchor="middle" font-size="11" font-weight="bold" fill="#fff">B</text>
          <circle cx="${cx + 22}" cy="${cy - 6}" r="11" fill="#7c3aed" stroke="#272343" stroke-width="2"/>
          <text x="${cx + 22}" y="${cy - 2}" text-anchor="middle" font-size="11" font-weight="bold" fill="#fff">C</text>`;
      } else if (st === 2) {
        landmark = `
          <polygon points="${cx - 10},${cy + 4} ${cx - 6},${cy - 34} ${cx + 6},${cy - 34} ${cx + 10},${cy + 4}" fill="#ffffff" stroke="#272343" stroke-width="2"/>
          <rect x="${cx - 8}" y="${cy - 22}" width="16" height="8" fill="#ef4444"/>
          <circle cx="${cx}" cy="${cy - 38}" r="7" fill="#fde047" stroke="#272343" stroke-width="2"/>`;
      } else {
        landmark = `
          <path d="M ${cx - 48} ${cy + 2} Q ${cx - 22} ${cy - 24} ${cx} ${cy + 2}" fill="none" stroke="#f8fafc" stroke-width="2.5"/>
          <polygon points="${cx - 11},${cy + 6} ${cx - 7},${cy - 38} ${cx + 7},${cy - 38} ${cx + 11},${cy + 6}" fill="#f8fafc" stroke="#1e1b4b" stroke-width="1.8"/>
          <rect x="${cx - 9}" y="${cy - 24}" width="18" height="8" fill="#dc2626"/>
          <rect x="${cx - 10}" y="${cy - 8}" width="20" height="7" fill="#dc2626"/>
          <circle class="anim-bulb-glow" cx="${cx}" cy="${cy - 42}" r="13" fill="#fde047"/>
          <circle cx="${cx}" cy="${cy - 42}" r="6" fill="#fef08a" stroke="#1e1b4b" stroke-width="1.6"/>`;
      }
    }

    return `${defs}${aura}${waterShadow}${cliffBody}${cliffStrata}${surface}${landmark}`;
  }

  // ラスボスの砦（Lv.100：解放までは「？」で秘密にし、解放後にリアル立体画像を公開！）
  function bossFortressMapSvg(cx, cy, unlocked, isLevel100) {
    const id = `boss_${Math.floor(Math.random() * 9999)}`;
    const size = 136;
    const r = size / 2 - 4;
    const imgY = cy - 14;

    if (!unlocked) {
      return `
        <defs>
          <radialGradient id="${id}_myst" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stop-color="#4c1d95"/>
            <stop offset="100%" stop-color="#0f172a"/>
          </radialGradient>
        </defs>
        <ellipse cx="${cx}" cy="${cy + 24}" rx="72" ry="16" fill="rgba(15,23,42,0.32)"/>
        <circle cx="${cx}" cy="${imgY}" r="${r + 4}" fill="#312e81" stroke="#272343" stroke-width="3.2"/>
        <circle cx="${cx}" cy="${imgY}" r="${r}" fill="url(#${id}_myst)" stroke="#a78bfa" stroke-width="2" stroke-dasharray="6 5"/>
        <text x="${cx}" y="${imgY + 18}" text-anchor="middle" font-size="52" font-weight="900" fill="#ffe066" stroke="#1e1b4b" stroke-width="2">？</text>
        <text x="${cx + r - 10}" y="${imgY - r + 18}" text-anchor="middle" font-size="20">🔒</text>
        <rect x="${cx - 82}" y="${cy + 24}" width="164" height="38" rx="13" fill="#1e293b" stroke="#a78bfa" stroke-width="2.5"/>
        <text x="${cx}" y="${cy + 41}" text-anchor="middle" font-size="12" font-weight="bold" fill="#ffe066">
          🔒 ？？？ (Lv.100 封印中)
        </text>
        <text x="${cx}" y="${cy + 56}" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#e2e8f0">
          全5教科 Lv.99 で正体が解放！
        </text>`;
    }

    return `
      <defs>
        <clipPath id="${id}_clip">
          <circle cx="${cx}" cy="${imgY}" r="${r}" />
        </clipPath>
        <radialGradient id="${id}_aura" cx="50%" cy="50%" r="50%">
          <stop offset="65%" stop-color="#ffe066" stop-opacity="0.88"/>
          <stop offset="100%" stop-color="#7c3aed" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <ellipse cx="${cx}" cy="${cy + 24}" rx="74" ry="18" fill="rgba(15,23,42,0.35)"/>
      <circle class="island-float-aura" cx="${cx}" cy="${imgY}" r="${r + 14}" fill="url(#${id}_aura)"/>
      <circle cx="${cx}" cy="${imgY}" r="${r + 4}" fill="#ffe066" stroke="#272343" stroke-width="3.2"/>
      <image href="${BOSS_FORTRESS_IMAGE}" x="${cx - size / 2}" y="${imgY - size / 2}" width="${size}" height="${size}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id}_clip)"/>
      <text x="${cx - r - 2}" y="${imgY - r + 14}" font-size="18">⚡</text>
      <text x="${cx + r - 12}" y="${imgY - r + 14}" font-size="18">👑</text>
      <rect x="${cx - 82}" y="${cy + 24}" width="164" height="38" rx="13" fill="#2d1b69" stroke="#ffe066" stroke-width="2.5"/>
      <text x="${cx}" y="${cy + 41}" text-anchor="middle" font-size="12" font-weight="bold" fill="#ffe066">
        ${isLevel100 ? "👑 ラスボスの砦 制覇!" : "🔥 ラスボスの砦 解放!"}
      </text>
      <text x="${cx}" y="${cy + 56}" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#ffffff">
        全50問 100点試験へ!
      </text>`;
  }

  // 島拡大プレビュー用HTML（Stage 3/4は画像、Stage 1/2はSVG）
  function islandLargePreviewHtml(subId, level, forceStage = null) {
    const st = forceStage || getIslandStage(level);
    if (st === 4 && REAL_ISLAND_IMAGES[subId]) {
      return `<img src="${REAL_ISLAND_IMAGES[subId]}" alt="リアル立体画像" />`;
    }
    if (st === 3 && STAGE3_ISLAND_IMAGES[subId]) {
      return `<img src="${STAGE3_ISLAND_IMAGES[subId]}" alt="3D高精細立体画像" />`;
    }
    return `<svg viewBox="0 0 240 175" width="240" height="175">${islandArtSvg(subId, level, 120, 100, st)}</svg>`;
  }

  return {
    PARTNERS,
    STAGE3_ISLAND_IMAGES,
    REAL_ISLAND_IMAGES,
    BOSS_FORTRESS_IMAGE,
    getGradeStage,
    partnerSvg,
    getIslandStage,
    getIslandStageName,
    islandArtSvg,
    bossFortressMapSvg,
    islandLargePreviewHtml,
    setCalmMode,
    burst,
    fireworks,
    floatText,
    mascotSvg
  };
})();
