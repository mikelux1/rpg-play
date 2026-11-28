// TIANMING: THREE STARS OF FROST — Web UI Renderer (Song-Dynasty Glass & Silk-Scroll)
// Iteration 9: Zero-emoji bespoke SVG iconography, real swipe-slider rituals & battle unit sliding,
// 3-portrait stage, prominent pre-finale Campfire Bonds, dual-pass clear battle roads, Faction-vs-Faction
// header, painted special-finisher & key-event plates, POV/addressed clarity, duel hint cost & Field Guide!
import { SOUNDTRACK_CATALOG, VOICE_SPEED_PRESETS } from "./audio.js?v=9.0";
import { t, uiStr, stripGlossTokens, escHtml, ClassicDuelState } from "./engine.js?v=9.0";
import { icon } from "./icons.js?v=9.0";

const imgUrl = (name) => `./assets/img/${name}.webp?v=9.0`;
const cssHex = (hex, fallback = "#F0C46B") => {
  if (!hex) return fallback;
  const s = String(hex).trim();
  return s.startsWith("#") ? s : `#${s}`;
};

export const OP_KEYFRAMES = [
  {
    id: 0, startSec: 0, endSec: 7, time: "0:00–0:07", backdrop: "op_three_cups_moon", weather: "snow",
    tag: { en: "KF 01 · SOLO XIAO & GUZHENG", zh: "分镜 01 · 洞箫与古筝泛音" },
    title: { en: "Three Cups Under a Winter Moon", zh: "雪夜三盏热酒" },
    caption: { en: "\"May the realm know war no more—let us share hot wine under clear skies.\" Steam rises off three celadon cups on a frostbound parapet.", zh: "「愿天下无战，共饮一盏温热黄酒。」寒霜石栏上三只天青瓷杯热气袅袅，映照冬月流光。" },
  },
  {
    id: 1, startSec: 7, endSec: 13, time: "0:07–0:13", backdrop: "bg_chenqiao_snowstorm", weather: "embers",
    tag: { en: "KF 02 · SEAL SHATTER · RISING DRUMS", zh: "分镜 02 · 天命印裂 · 战鼓急擂" },
    title: { en: "Five Dynasties in Flame · 959 AD", zh: "五代十国 · 显德六年冬" },
    caption: { en: "Fifty fractured years after Tang's fall. Sparks stretch from snowy Bianliang to the Huai crossing and rainy Hangzhou.", zh: "唐亡五十载，中原五代更迭、南方十国割据。烽火星火照亮汴梁、清霜渡与临安三地。" },
  },
  {
    id: 2, startSec: 13, endSec: 20, time: "0:13–0:20", backdrop: "bg_clear_frost_ferry", weather: "embers",
    hero: "portrait_lin_cheng", cameos: [["portrait_ahu", "A-Hu", "阿虎"], ["portrait_bai_ling", "Bai Ling", "白翎"], ["portrait_feng_dao", "Feng Dao", "冯道"]],
    tag: { en: "KF 03 · 136 BPM CHORUS DROP", zh: "分镜 03 · 136 BPM 副歌爆发" },
    title: { en: "Thread I · Lin Cheng at Clear-Frost Ferry", zh: "其一 · 林澄 · 淮水清霜渡" },
    caption: { en: "Eighteen-year-old river courier Lin Cheng sprints across sunset piers beside A-Hu and Bai Ling—while elder Feng Dao opens the relief granary.", zh: "十八岁信使林澄与阿虎、白翎守望淮水渡口；风尘老者冯道悄然开仓济民，北岸烽烟已起。" },
  },
  {
    id: 3, startSec: 20, endSec: 27, time: "0:20–0:27", backdrop: "bg_bianliang_ramparts", weather: "snow",
    hero: "portrait_shen_qingzhao", cameos: [["portrait_chai_rong", "Guo Rong", "郭荣"], ["portrait_zhao_kuangyin", "Zhao Kuangyin", "赵匡胤"], ["portrait_wei_xun", "Wei Xun", "魏勋"]],
    tag: { en: "KF 04 · CELLO & WAR-BELL CHIMES", zh: "分镜 04 · 大提琴与编钟" },
    title: { en: "Thread II · Shen Qingzhao on Bianliang's Wall", zh: "其二 · 沈清昭 · 汴梁雪城" },
    caption: { en: "Captain Shen Qingzhao pours hot wine over coal for Emperor Guo Rong and Zhao Kuangyin—hours before a forged spy order tests her oath.", zh: "银甲女都头沈清昭于雪城炭盆旁为郭荣、赵匡胤斟满热酒，黎明却迎来暗藏杀机的密报。" },
  },
  {
    id: 4, startSec: 27, endSec: 34, time: "0:27–0:34", backdrop: "bg_hangzhou_teahouse", weather: "rain",
    hero: "portrait_gu_wuyan", cameos: [["portrait_qian_hongchu", "Qian Hongchu", "钱弘俶"], ["portrait_sun_taizhen", "Sun Taizhen", "孙太真"], ["portrait_hu_jinsi", "Hu Jinsi", "胡进思"]],
    tag: { en: "KF 05 · BLISTERING PIPA SOLO", zh: "分镜 05 · 疾风琵琶独奏" },
    title: { en: "Thread III · Gu Wuyan in Hangzhou Rain", zh: "其三 · 顾无言 · 临安雨巷" },
    caption: { en: "Prince Qian Hongchu and Sun Taizhen entrust a plum-blossom letter to mercenary Gu Wuyan—as Hu Jinsi drops the harbor chains.", zh: "雨夜运河画舫内，钱弘俶与孙太真托付梅花密信；码头外胡进思已放落拦江铁链。" },
  },
  {
    id: 5, startSec: 34, endSec: 40, time: "0:34–0:40", backdrop: "op_dragon_clash", weather: "embers",
    tag: { en: "KF 06 · LOCKED-BLADE SPLIT", zh: "分镜 06 · 双锋对峙" },
    title: { en: "Fire Meets Frost on the Burning Bridge", zh: "烈焰石桥 · 宿命交锋" },
    caption: { en: "Lin Cheng's river spear locks against Shen Qingzhao's frost-bright sword—two hearts fighting to protect the people behind them.", zh: "芦火与大雪交织的桥心，林澄短枪死抵沈清昭银剑——两人皆为守护身后之人拔刃。" },
  },
  {
    id: 6, startSec: 40, endSec: 46, time: "0:40–0:46", backdrop: "bg_war_map_thawing_river", weather: "snow",
    cameos: [["portrait_lin_cheng_fierce", "Lin Cheng", "林澄"], ["portrait_shen_qingzhao_fierce", "Shen Qingzhao", "沈清昭"], ["portrait_gu_wuyan_fierce", "Gu Wuyan", "顾无言"]],
    tag: { en: "KF 07 · EMERALD FLARE CLIMAX", zh: "分镜 07 · 翠焰破夜高潮" },
    title: { en: "The Emerald Flare Splits the Night", zh: "翠焰破夜 · 三线汇流" },
    caption: { en: "Yao Ji's emerald flare rips open the blizzard! Gu Wuyan vaults onto the arch with the plum-blossom letter as Zhao Kuangyin halts the drums.", zh: "瑶姬翠绿响箭划破风雪！顾无言高举梅花密信跃上石桥，北岸赵匡胤一拳勒停三军。" },
  },
  {
    id: 7, startSec: 46, endSec: 52, time: "0:46–0:52", backdrop: "bg_dawn_age_of_peace", weather: "petals",
    tag: { en: "KF 08 · TITLE SLAM · TEMPLE GONG", zh: "分镜 08 · 片名定格 · 洪钟余韵" },
    title: { en: "TIANMING · THREE STARS OF FROST", zh: "天命 · 三星映霜" },
    caption: { en: "Plum petals drift through winter starlight. Three fates, one fragile dawn—step forward to shape what follows.", zh: "梅瓣随寒星飘落。三条命运，同一场破晓——需去做，方知晓。" },
  },
];

// ============================================================================
// ATMOSPHERIC WEATHER CANVAS — Crisp diagonal winter snow, embers, rain, petals
// ============================================================================
export class WeatherRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.style = "none";
    this.startTime = performance.now();
    this._resize();
    window.addEventListener("resize", () => this._resize());
    this._tick = this._tick.bind(this);
    requestAnimationFrame(this._tick);
  }

  _resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.w = rect.width || 430;
    this.h = rect.height || 860;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = this.w * dpr;
    this.canvas.height = this.h * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  setStyle(style) {
    this.style = style || "none";
  }

  _tick(now) {
    const ctx = this.ctx;
    const w = this.w;
    const h = this.h;
    const sec = (now - this.startTime) / 1000;
    ctx.clearRect(0, 0, w, h);

    if (this.style === "snow") {
      for (let i = 0; i < 46; i++) {
        const speed = 24.0 + (i % 5) * 12.0;
        const drift = Math.sin(sec * 0.8 + i * 1.3) * 22.0;
        const xSeed = ((i * 73.13) % 100.0) / 100.0;
        const ySeed = ((i * 41.79) % 100.0) / 100.0;
        let x = (((xSeed * w) + drift + sec * 14.0) % (w + 20)) - 10;
        if (x < -10) x += w + 20;
        const y = ((ySeed * h) + sec * speed) % (h + 10);
        const radius = 1.1 + (i % 3) * 0.85;
        const alpha = 0.24 + (i % 4) * 0.12;
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (this.style === "embers") {
      for (let i = 0; i < 34; i++) {
        const speed = 24.0 + (i % 5) * 14.0;
        const xSeed = ((i * 61.37) % 100.0) / 100.0;
        const ySeed = ((i * 29.11) % 100.0) / 100.0;
        const x = xSeed * w + Math.sin(sec * 1.6 + i) * 20.0;
        const progress = ((ySeed * h) + sec * speed) % Math.max(1, h);
        const y = h - progress;
        const fade = Math.sin((progress / Math.max(1, h)) * Math.PI);
        const r = 1.4 + (i % 3) * 0.9;
        ctx.fillStyle = i % 3 === 0
          ? `rgba(223, 90, 66, ${0.68 * fade})`
          : `rgba(240, 196, 107, ${0.68 * fade})`;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (this.style === "rain") {
      ctx.strokeStyle = "rgba(124, 200, 212, 0.24)";
      ctx.lineWidth = 1.0;
      for (let i = 0; i < 48; i++) {
        const speed = 340.0 + (i % 4) * 90.0;
        const xSeed = ((i * 83.71) % 100.0) / 100.0;
        const ySeed = ((i * 53.19) % 100.0) / 100.0;
        let x = ((xSeed * w - sec * 48.0) % (w + 40));
        if (x < -20) x += w + 40;
        const y = (((ySeed * h) + sec * speed) % (h + 30)) - 20;
        const len = 14.0 + (i % 3) * 8.0;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 3.0, y + len);
        ctx.stroke();
      }
    } else if (this.style === "petals") {
      for (let i = 0; i < 24; i++) {
        const speed = 22.0 + (i % 4) * 10.0;
        const xSeed = ((i * 47.91) % 100.0) / 100.0;
        const ySeed = ((i * 31.43) % 100.0) / 100.0;
        let x = ((xSeed * w + Math.sin(sec * 1.1 + i) * 32.0 + sec * 12.0) % (w + 20));
        if (x < -10) x += w + 20;
        const y = (((ySeed * h) + sec * speed) % (h + 16)) - 8;
        const rx = 3.0 + (i % 3) * 1.0;
        const ry = 1.8 + (i % 2) * 0.75;
        ctx.fillStyle = i % 3 === 0 ? "rgba(198, 72, 92, 0.55)" : "rgba(248, 214, 220, 0.50)";
        ctx.beginPath();
        ctx.ellipse(x, y, rx, ry, sec * 0.6 + i, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (this.style === "riverMist" || this.style === "mist") {
      for (let i = 0; i < 5; i++) {
        const cx = w * (0.15 + 0.22 * i) + Math.sin(sec * 0.22 + i * 1.5) * 48.0;
        const cy = h * (0.20 + 0.18 * i) + Math.cos(sec * 0.16 + i) * 20.0;
        const rx = w * 0.28;
        const ry = 45.0 + i * 12.0;
        ctx.fillStyle = i % 2 === 0 ? "rgba(124, 200, 212, 0.055)" : "rgba(240, 178, 92, 0.055)";
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (this.style === "starlight") {
      for (let i = 0; i < 28; i++) {
        const x = (((i * 71.3) % 100.0) / 100.0) * w;
        const y = (((i * 37.9) % 65.0) / 100.0) * h;
        const twinkle = 0.25 + 0.75 * Math.abs(Math.sin(sec * (1.2 + (i % 3) * 0.5) + i));
        const r = 1.0 + (i % 3) * 0.7;
        ctx.fillStyle = i % 4 === 0
          ? `rgba(240, 196, 107, ${0.65 * twinkle})`
          : `rgba(244, 241, 234, ${0.65 * twinkle})`;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    requestAnimationFrame(this._tick);
  }
}

// ============================================================================
// MAIN RENDERER
// ============================================================================
export class WebUIRenderer {
  constructor(session, weather) {
    this.session = session;
    this.weather = weather;
    this.screenRoot = document.getElementById("screen-root");
    this.modalRoot = document.getElementById("modal-root");
    this.ambientBg = document.getElementById("ambient-bg");
    this.toastRoot = document.getElementById("toast-root");

    this._ritualHoldTimer = null;
    this._ritualProgress = 0;
    this._ritualDone = false;
    this._ritualPerfect = false;
    this._ritualNodeId = null;

    this._bindGlobalDelegation();
  }

  _soundIcon() {
    const a = this.session.audio;
    if (!a.isMusicEnabled && !a.isVoiceEnabled) return icon("speakerOff", 15);
    return a.isVoiceEnabled ? icon("speaker", 15) : icon("music", 15);
  }

  _unreadBondsInfo() {
    const s = this.session;
    const maxCh = Math.max(s.currentChapter.order, s.highestUnlockedChapterOrder);
    const available = s.data.firesideBonds.filter(b => b.minChapterOrder <= maxCh || s.state.freeChronicleUnlocked);
    const unread = available.filter(b => !s.state.completedBondIds.includes(b.id));
    return { available, unread, count: unread.length };
  }

  _portraitLabel(portraitName) {
    const st = this.session.starForPortrait(portraitName);
    return st ? t(st.name, this.session.lang) : "";
  }

  _renderPortraitsRow(p1, p2, p3, accentHex = "#F0C46B") {
    const s = this.session;
    if (!p1 && !p2 && !p3) return "";
    const isTrio = !!(p1 && p2 && p3);
    const isSolo = !!(p1 && !p2 && !p3);
    const tip = uiStr("Tap for character bio", "轻触查看人物小传", s.lang);
    const cap = (port) => {
      const nm = this._portraitLabel(port);
      return nm ? `<span class="portrait-name-cap">${escHtml(nm)}</span>` : "";
    };
    return `
      <div class="portraits-row ${isTrio ? "trio" : ""}">
        ${p1 ? `
          <button type="button" class="portrait-btn" data-portrait="${p1}" title="${tip}">
            <img class="portrait-primary ${isSolo ? "solo" : ""}" src="${imgUrl(p1)}" style="border-color:${escHtml(cssHex(accentHex))};" alt="" />
            ${isTrio ? cap(p1) : ""}
          </button>` : ""}
        ${p2 ? `
          <button type="button" class="portrait-btn" data-portrait="${p2}" title="${tip}">
            <img class="portrait-secondary" src="${imgUrl(p2)}" alt="" />
            ${isTrio ? cap(p2) : ""}
          </button>` : ""}
        ${p3 ? `
          <button type="button" class="portrait-btn" data-portrait="${p3}" title="${tip}">
            <img class="portrait-tertiary" src="${imgUrl(p3)}" alt="" />
            ${cap(p3)}
          </button>` : ""}
      </div>`;
  }

  showToast({ text, portrait = null, starId = null }) {
    const el = document.createElement("div");
    el.className = "toast-pill";
    el.innerHTML = `${portrait ? `<img src="${imgUrl(portrait)}" alt="">` : ""}<span>${escHtml(text)}</span>`;
    if (starId) {
      el.addEventListener("click", () => {
        this.session.openStarBio(starId);
        el.remove();
      });
    } else {
      el.addEventListener("click", () => el.remove());
    }
    this.toastRoot.appendChild(el);
    setTimeout(() => el.remove(), 3400);
  }

  _setAmbientBackdrop(assetName, weatherStyle) {
    if (assetName) {
      this.ambientBg.style.backgroundImage = `url("${imgUrl(assetName)}")`;
    }
    this.weather.setStyle(weatherStyle || "none");
  }

  render() {
    const s = this.session;
    document.body.classList.toggle("lang-zh", s.lang === "zh");

    if (s.screen.type === "opening") this._renderOpening();
    else if (s.screen.type === "hub") this._renderHub();
    else if (s.screen.type === "story") this._renderStory();
    else if (s.screen.type === "warBattle") this._renderWarBattle();
    else if (s.screen.type === "duel") this._renderDuel();
    else if (s.screen.type === "convergence") this._renderConvergence();
    else if (s.screen.type === "fortressHQ") this._renderFortressHQ();
    else if (s.screen.type === "epilogue") this._renderEpilogue();

    this._renderModal();
  }

  // ---- 1. OPENING 8-KEYFRAME STORYBOARD ----
  _renderOpening() {
    const s = this.session;
    const kf = OP_KEYFRAMES[s.opState.index] || OP_KEYFRAMES[0];
    this._setAmbientBackdrop(kf.backdrop, kf.weather);

    const cameosHtml = kf.cameos ? `
      <div class="op-cameos">
        ${kf.cameos.map(([p, en, zh]) => `
          <button type="button" class="op-cameo portrait-btn" data-portrait="${p}">
            <img src="${imgUrl(p)}" alt="${escHtml(en)}">
            <span>${escHtml(s.lang === "zh" ? zh : en)}</span>
          </button>
        `).join("")}
      </div>` : "";

    const heroHtml = kf.hero ? `
      <div style="display:flex;justify-content:center;margin-bottom:8px;">
        <button type="button" class="portrait-btn" data-portrait="${kf.hero}">
          <img class="portrait-primary solo" src="${imgUrl(kf.hero)}" alt="" style="height:190px;width:155px;">
        </button>
      </div>` : "";

    this.screenRoot.innerHTML = `
      <div class="scene-bg" style="background-image:url('${imgUrl(kf.backdrop)}')"></div>
      <div class="scene-vignette"></div>
      <div class="scene-layer op-stage">
        <div class="top-nav">
          <button type="button" class="nav-btn" data-action="toggleLang">${s.lang === "zh" ? "EN" : "中文"}</button>
          <span class="beta-chip">${uiStr("BETA", "测试版", s.lang)}</span>
          <span class="nav-spacer"></span>
          <span style="font-size:10.5px;color:var(--gold);font-weight:700;">KF 0${kf.id + 1}/08 · ${kf.time}</span>
          <button type="button" class="nav-btn" data-action="finishOp">${uiStr("Skip", "跳过", s.lang)} ${icon("chevRight", 13)}</button>
        </div>

        <div class="op-slide-content" style="margin:auto 0;padding:8px 0;">
          ${heroHtml}
          ${cameosHtml}
        </div>

        <div class="song-scroll-veil">
          <div style="font-size:10px;font-weight:700;letter-spacing:1.3px;color:var(--gold);margin-bottom:4px;">${escHtml(t(kf.tag, s.lang))}</div>
          <div class="display-font" style="font-size:21px;margin-bottom:6px;">${escHtml(t(kf.title, s.lang))}</div>
          <div class="prose-text compact" style="color:var(--soft-ivory);margin-bottom:14px;">${escHtml(t(kf.caption, s.lang))}</div>

          ${kf.id === 7 ? `
            <button type="button" class="seal-btn full" data-action="finishOp" style="margin-bottom:10px;">
              <span>${icon("spark", 14)} ${uiStr("BEGIN THREE FATES", "开启三星之章", s.lang)}</span>${icon("chevRight", 15)}
            </button>` : ""}

          <div style="display:flex;align-items:center;gap:8px;">
            <button type="button" class="ghost-btn" data-action="opPrev" ${kf.id === 0 ? "disabled style='opacity:0.35'" : ""} style="padding:7px 11px;">${icon("chevLeft", 15)}</button>
            <div class="op-dots">
              ${OP_KEYFRAMES.map(item => `<button type="button" class="op-dot ${item.id === kf.id ? "active" : ""}" data-op-jump="${item.id}" aria-label="Keyframe ${item.id + 1}"></button>`).join("")}
            </div>
            <button type="button" class="ghost-btn" data-action="opNext" style="padding:7px 11px;">${icon("chevRight", 15)}</button>
          </div>
        </div>
      </div>
    `;
  }

  // ---- 2. FULL 4-CHAPTER TRINITY HUB ----
  _renderHub() {
    const s = this.session;
    const ch = s.currentChapter;
    const next = s.hubNextStep;
    const recHeroId = s.recommendedHeroId(ch);
    this._setAmbientBackdrop(ch.backdrop, ch.weather);

    const orderedHeroes = [...ch.heroes].sort((a, b) => a.order - b.order);
    const doneCount = orderedHeroes.filter(h => s.status(ch.id, h.id) === "completed").length;
    const allCleared = doneCount >= orderedHeroes.length;
    const convDone = s.state.completedConvergences.includes(ch.id);

    const tabsHtml = s.data.chapters.map(c => {
      const unlocked = s.isChapterUnlocked(c);
      const active = c.id === ch.id;
      const cleared = s.state.completedConvergences.includes(c.id);
      const prefix = !unlocked ? `${icon("lock", 10)} ` : (cleared ? `${icon("check", 10)} ` : "");
      return `<button type="button" class="chapter-tab ${active ? "active" : ""} ${!unlocked ? "locked" : ""}" data-select-chapter="${c.id}">${prefix}${escHtml(t(c.shortTabLabel, s.lang))}</button>`;
    }).join("");

    const heroCardsHtml = orderedHeroes.map(h => {
      const st = s.status(ch.id, h.id);
      const isRec = recHeroId === h.id;
      const statusText = st === "completed"
        ? `${icon("check", 11)} ${uiStr("Cleared", "已通关", s.lang)}`
        : (st === "inProgress" ? uiStr("IN PROGRESS", "进行中", s.lang) : (isRec ? uiStr("FEATURED", "主线", s.lang) : uiStr("Available", "可选", s.lang)));
      const comps = (h.companionIds || []).slice(0, 3).map(cid => s.starsById.get(cid)).filter(Boolean);
      const ctaHtml = isRec
        ? `<span class="seal-btn compact">${st === "inProgress" ? uiStr("CONTINUE", "继续", s.lang) : uiStr(ch.isFinale ? "MARCH" : "START", ch.isFinale ? "出征" : "启程", s.lang)} ${icon("chevRight", 12)}</span>`
        : `<span style="font-size:12px;font-weight:600;color:var(--chrome-text);display:inline-flex;align-items:center;gap:3px;">${st === "completed" ? uiStr("Replay", "重温", s.lang) : uiStr("Play", "启程", s.lang)} ${icon("chevRight", 12)}</span>`;

      return `
        <button type="button" class="hero-card song-glass ${isRec ? "elevated song-focal" : ""}" data-enter-hero="${h.id}" data-chapter-id="${ch.id}">
          <div class="hero-card-bg" style="background-image:url('${imgUrl(h.bannerBackdrop)}')"></div>
          <img class="hero-card-portrait" src="${imgUrl(h.portrait)}" alt="${escHtml(t(h.name, s.lang))}" />
          <div class="hero-card-content">
            <div class="hero-card-top">
              <span class="hero-arch" style="color:${escHtml(cssHex(h.accentHex))}">${escHtml(t(h.archetypeTag, s.lang))}</span>
              <span class="hero-status ${isRec ? "active" : ""}">${statusText}</span>
            </div>
            <div class="hero-name display-font">${escHtml(t(h.name, s.lang))}</div>
            <div class="hero-setting">${escHtml(t(h.settingLabel, s.lang))}</div>
            <div class="hero-hook">${escHtml(t(h.hookSummary, s.lang))}</div>
            <div class="hero-card-footer">
              <div class="companion-dots">
                ${comps.map(c => `<img class="companion-dot" src="${imgUrl(c.portrait)}" alt="${escHtml(t(c.name, s.lang))}" />`).join("")}
              </div>
              ${ctaHtml}
            </div>
          </div>
        </button>`;
    }).join("");

    let bottomCardHtml = "";
    if (ch.isFinale) {
      bottomCardHtml = `
        <button type="button" class="song-glass ${convDone ? "elevated song-focal" : ""}" data-action="openEpilogue" style="width:100%;padding:14px;display:flex;align-items:center;gap:12px;cursor:pointer;text-align:left;color:var(--ivory);">
          <span style="color:var(--gold);">${icon(convDone ? "crown" : "lock", 18)}</span>
          <div style="flex:1;">
            <div class="display-font" style="font-size:15.5px;">${uiStr("Grand Epilogue & Cast Fates", "终章结局与群英归宿", s.lang)}</div>
            <div style="font-size:11.5px;color:var(--chrome-muted);margin-top:2px;">${convDone ? uiStr("Tap to revisit your earned ending & cast fates.", "轻触重温你达成的结局与群英归宿。", s.lang) : uiStr("Unlocks after completing The Three Stars United above.", "完成上方终章决战后解锁。", s.lang)}</div>
          </div>
          <span style="color:var(--gold);">${icon("chevRight", 15)}</span>
        </button>`;
    } else {
      const ready = allCleared || s.state.freeChronicleUnlocked;
      const isFocal = allCleared && !convDone;
      bottomCardHtml = `
        <button type="button" class="song-glass ${isFocal ? "elevated song-focal" : ""}" data-action="${ready ? "enterConvergence" : "lockedConv"}" data-chapter-id="${ch.id}" style="width:100%;padding:13px 14px;display:flex;align-items:center;gap:11px;cursor:pointer;text-align:left;color:var(--ivory);opacity:${ready ? "1" : "0.78"};">
          <span style="color:${ready ? "var(--gold)" : "var(--chrome-muted)"};">${icon(convDone ? "check" : (ready ? "spark" : "lock"), 16)}</span>
          <div style="flex:1;min-width:0;">
            <div class="display-font" style="font-size:14.5px;color:${isFocal ? "var(--gold)" : "var(--ivory)"};">${escHtml(t(ch.convergence.title, s.lang))}</div>
            <div style="font-size:11.5px;color:var(--chrome-muted);margin-top:2px;">${ready ? escHtml(t(ch.convergence.subtitle, s.lang)) : uiStr(`Unlocks after all 3 paths (${doneCount}/${orderedHeroes.length} done)`, `完成本章三条路线后开启（已完成 ${doneCount}/${orderedHeroes.length}）`, s.lang)}</div>
          </div>
          ${ready ? `<span style="color:var(--gold);font-size:12px;font-weight:700;display:inline-flex;align-items:center;gap:3px;">${convDone ? uiStr("Replay", "重温", s.lang) : uiStr("Enter", "汇流", s.lang)} ${icon("chevRight", 13)}</span>` : ""}
        </button>`;
    }

    // PROMINENT Campfire Bonds / River Fortress HQ Spotlight in Ch II–IV (elevated BEFORE final battle!)
    const showHQ = ch.order >= 2 || s.highestUnlockedChapterOrder >= 2;
    const bondsInfo = this._unreadBondsInfo();
    const previewStars = bondsInfo.unread.slice(0, 3)
      .map(b => s.starsById.get(b.participantStarIds[0]))
      .filter(Boolean);
    const hqHighlight = showHQ && (bondsInfo.count > 0 || ch.isFinale);

    const hqCardHtml = showHQ ? `
      <button type="button" class="song-glass ${hqHighlight ? "hq-spotlight-card" : ""}" data-action="openHQ" style="${hqHighlight ? "" : "width:100%;padding:13px 14px;display:flex;align-items:center;gap:11px;cursor:pointer;text-align:left;color:var(--ivory);"}">
        <div style="width:36px;height:36px;border-radius:10px;background:rgba(240,196,107,0.16);color:var(--gold);display:flex;align-items:center;justify-content:center;flex-shrink:0;">
          ${icon("camp", 20)}
        </div>
        <div style="flex:1;min-width:0;">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span class="display-font" style="font-size:15px;color:var(--gold);">${uiStr("Frost-Sand Campfire · Bonds & Perks", "霜洲水寨 · 篝火夜话与点将", s.lang)}</span>
            ${bondsInfo.count > 0 ? `<span class="hq-badge-dot">${bondsInfo.count}</span>` : ""}
          </div>
          <div style="font-size:11.5px;color:var(--soft-ivory);margin-top:2px;">
            ${ch.isFinale && bondsInfo.count > 0
              ? uiStr("Speak with companions before the final battle to unlock Unite Attacks & secret endings!", "决战前夕与同行豪杰围炉夜话，解锁合击奇谋与隐藏结局！", s.lang)
              : (bondsInfo.count > 0
                  ? uiStr(`${bondsInfo.count} personal companion talks waiting — unlock Unite Stratagems & Sub-Officers.`, `${bondsInfo.count} 段人物篝火夜话待启——解锁合击奇谋与随阵副将。`, s.lang)
                  : uiStr("Revisit Fireside Bonds & assign your Sub-Officer perk.", "重温篝火夜话或调整随阵副将技能。", s.lang))}
          </div>
          ${previewStars.length ? `
            <div style="display:flex;align-items:center;gap:6px;margin-top:6px;">
              ${previewStars.map(st => `<img src="${imgUrl(st.portrait)}" style="width:24px;height:24px;border-radius:50%;object-fit:cover;border:1px solid var(--gold);" alt="">`).join("")}
              <span style="font-size:10.5px;color:var(--gold);font-weight:700;">${uiStr("Enter Camp", "前往围炉夜话", s.lang)} ${icon("chevRight", 12)}</span>
            </div>` : ""}
        </div>
        ${!previewStars.length ? `<span style="color:var(--gold);">${icon("chevRight", 15)}</span>` : ""}
      </button>` : "";

    this.screenRoot.innerHTML = `
      <div class="scene-bg" style="background-image:url('${imgUrl(ch.backdrop)}')"></div>
      <div class="scene-vignette hub-dim"></div>
      <div class="scene-layer">
        <div class="top-nav">
          <button type="button" class="nav-btn" data-action="replayOp">${icon("play", 11)} ${uiStr("OP", "片头", s.lang)}</button>
          <button type="button" class="nav-btn" data-action="openRoster">${icon("heroes", 14)} ${uiStr("Heroes", "群英谱", s.lang)} <span style="color:var(--bronze);">${s.state.recruitedStarIds.length}/${s.data.stars.length}</span></button>
          <button type="button" class="nav-btn" data-action="openGuide" title="${uiStr("Field Guide & Symbols", "玩法与符号图鉴", s.lang)}">${icon("guide", 14)} ${uiStr("Guide", "图鉴", s.lang)}</button>
          <span class="nav-spacer"></span>
          <span class="beta-chip">${uiStr("BETA", "测试版", s.lang)}</span>
          <button type="button" class="nav-btn" data-action="share" title="${uiStr("Share link", "分享链接", s.lang)}">${icon("share", 14)}</button>
          <button type="button" class="nav-btn" data-action="openSound" title="${uiStr("Sound & Settings", "音效与设置", s.lang)}">${this._soundIcon()}</button>
          <button type="button" class="nav-btn" data-action="toggleLang">${s.lang === "zh" ? "EN" : "中文"}</button>
        </div>

        <div class="chapter-tabs">${tabsHtml}</div>

        <div class="scroll-body">
          <div class="hub-header">
            <div class="hub-era">${escHtml(t(ch.eraLabel, s.lang))}</div>
            <h1 class="hub-title display-font">${escHtml(t(ch.title, s.lang))}</h1>
            <p class="hub-summary prose-text compact">${escHtml(t(ch.themeSummary, s.lang))}</p>
          </div>

          ${next.isAdvanceChapter ? `
          <div class="song-glass elevated next-step-ribbon">
            <div class="next-step-bar"></div>
            <div style="flex:1;min-width:0;">
              <div class="next-step-eyebrow">${escHtml(t(next.eyebrow, s.lang))}</div>
              <div class="next-step-head">${escHtml(t(next.headline, s.lang))}</div>
            </div>
            <button type="button" class="seal-btn compact" data-action="nextStep">${escHtml(t(next.buttonLabel, s.lang))}</button>
          </div>` : ""}

          ${hqHighlight ? hqCardHtml : ""}
          ${heroCardsHtml}
          ${bottomCardHtml}
          ${!hqHighlight ? hqCardHtml : ""}

          <div class="song-divider"></div>
          <div class="hub-util-footer">
            <button type="button" class="util-link" data-action="toggleUnlockAll">${icon(s.state.freeChronicleUnlocked ? "unlock" : "key", 12)} ${s.state.freeChronicleUnlocked ? uiStr("All Chapters Open", "全章节已开放", s.lang) : uiStr("Unlock All Chapters", "开放全部章节", s.lang)}</button>
            <button type="button" class="util-link" data-action="openGuide">${icon("guide", 12)} ${uiStr("Symbols & Rules", "战棋与符号说明", s.lang)}</button>
            <button type="button" class="util-link" data-action="resetAll">${icon("refresh", 12)} ${uiStr("Reset", "重置", s.lang)}</button>
          </div>
          <div class="beta-footer-line">${uiStr("BETA · Work-in-Progress Preview (v0.9)", "测试版 · 持续打磨中（v0.9）", s.lang)}</div>
        </div>
      </div>
    `;
  }

  // ---- 3. LIVING STORY SCENE (Dialogue, Explore, Ritual, Intrigue, Stratagem Pick) ----
  _renderStory() {
    const s = this.session;
    const { chapterId, heroId } = s.screen;
    const hero = s.heroSpec(chapterId, heroId);
    const node = s.currentNode(chapterId, heroId);
    if (!node) return;
    this._setAmbientBackdrop(node.backdrop, node.weather);

    const chObj = s.chaptersById.get(chapterId);
    const showCampBtn = (chObj && chObj.order >= 2) || s.highestUnlockedChapterOrder >= 2;
    const bondsInfo = showCampBtn ? this._unreadBondsInfo() : { count: 0 };

    const topHud = `
      <div class="top-nav">
        <button type="button" class="nav-btn" data-action="toHub">${icon("chevLeft", 14)} ${uiStr("Hub", "总览", s.lang)}</button>
        ${node.locationBanner ? `<span class="nav-loc">${escHtml(t(node.locationBanner, s.lang))}</span>` : ""}
        <span class="nav-spacer"></span>
        ${showCampBtn ? `
          <button type="button" class="nav-btn" data-action="openHQFromStory" title="${uiStr("Fireside Camp Bonds", "霜洲篝火夜话", s.lang)}" style="color:${bondsInfo.count > 0 ? "var(--gold)" : "inherit"};">
            ${icon("camp", 14)}${bondsInfo.count > 0 ? `<span class="hq-badge-dot" style="margin-left:1px;">${bondsInfo.count}</span>` : ""}
          </button>` : ""}
        <button type="button" class="nav-btn" data-action="openGuide" title="${uiStr("Symbols & Rules", "玩法图鉴", s.lang)}">${icon("guide", 14)}</button>
        <button type="button" class="nav-btn" data-action="openLog" title="${uiStr("Dialogue Log", "对话回顾", s.lang)}">${icon("log", 14)}</button>
        <button type="button" class="nav-btn" data-action="openRoster" title="${uiStr("Heroes", "群英谱", s.lang)}">${icon("heroes", 14)}</button>
        <button type="button" class="nav-btn" data-action="openSound">${this._soundIcon()}</button>
        <button type="button" class="nav-btn" data-action="toggleLang">${s.lang === "zh" ? "EN" : "中文"}</button>
      </div>`;

    let innerHtml = "";
    if (node.kind === "explore") innerHtml = this._buildExploreHtml(node, chapterId, heroId);
    else if (node.kind === "ritual") innerHtml = this._buildRitualHtml(node, chapterId, heroId);
    else if (node.kind === "intrigue" && node.intrigue) innerHtml = this._buildIntrigueHtml(node, chapterId, heroId);
    else if (node.kind === "stratagemPick") innerHtml = this._buildStratagemPickHtml(node, chapterId, heroId);
    else innerHtml = this._buildDialogueHtml(node, hero, chapterId, heroId);

    this.screenRoot.innerHTML = `
      <div class="scene-bg" style="background-image:url('${imgUrl(node.backdrop)}')"></div>
      <div class="scene-vignette"></div>
      <div class="scene-layer">
        ${topHud}
        ${innerHtml}
      </div>
    `;

    if (node.kind === "ritual") this._bindRitualInteractive(node, chapterId, heroId);
  }

  _buildDialogueHtml(node, hero, chapterId, heroId) {
    const s = this.session;
    const rv = s.resolvedVariant(node);
    const displayText = rv?.text || node.text;
    const mainPortrait = rv?.speakerPortrait || node.speakerPortrait;
    const voiceKey = s.voiceKeyForNode(node);
    const hasVoice = s.audio.hasVoice(voiceKey, s.lang);
    const speaking = s.audio.isSpeaking && s.audio.currentVoiceBaseKey === voiceKey;

    const portraitsHtml = this._renderPortraitsRow(mainPortrait, node.secondaryPortrait, node.tertiaryPortrait, hero.accentHex);

    const eventPlateHtml = node.eventImage ? `
      <div class="event-art-frame">
        <img src="${imgUrl(node.eventImage)}" alt="" />
      </div>` : "";

    // Clear active POV badge on Chapter Summary / chapterEnd screens so the player ALWAYS knows which hero's route is concluding!
    const povBadgeHtml = node.kind === "chapterEnd" ? `
      <div class="pov-strip">
        <img src="${imgUrl(hero.portrait)}" alt="">
        <span>${uiStr(`POV · ${hero.name.en} Path Summary`, `当前视角 · ${hero.name.zh}篇小结`, s.lang)}</span>
      </div>` : "";

    let actionsHtml = "";
    if (node.choices && node.choices.length) {
      actionsHtml = `
        <div class="choices-stack">
          ${node.choices.map((ch, idx) => `
            <button type="button" class="choice-btn song-glass elevated" data-choice-idx="${idx}">
              <span class="choice-bar"></span>
              <span style="flex:1;">
                <div class="choice-label">${escHtml(t(ch.label, s.lang))}</div>
                ${ch.toneHint ? `<div class="choice-hint">${escHtml(t(ch.toneHint, s.lang))}</div>` : ""}
              </span>
              <span style="color:var(--gold);">${icon("chevRight", 15)}</span>
            </button>
          `).join("")}
        </div>`;
    } else if (node.kind === "chapterEnd") {
      const isFinale = s.chaptersById.get(chapterId)?.isFinale;
      actionsHtml = `
        <button type="button" class="seal-btn full" data-action="completeHero" style="margin-top:14px;">
          <span>${isFinale ? uiStr("Witness the Grand Epilogue & Cast Fates", "见证终章结局与群英归宿", s.lang) : uiStr(`Complete ${hero.name.en}'s Path · Return to Hub`, `${hero.name.zh}篇通关 · 返回总览`, s.lang)}</span>
          ${icon("chevRight", 15)}
        </button>`;
    } else {
      actionsHtml = `
        <button type="button" class="seal-btn full" data-action="advanceNext" style="margin-top:14px;">
          <span>${uiStr("Continue", "继续", s.lang)}</span>${icon("chevRight", 15)}
        </button>`;
    }

    return `
      <div class="story-stage">
        ${node.dramaticCallout ? `<div class="callout-pill">${escHtml(t(node.dramaticCallout, s.lang))}</div>` : (eventPlateHtml ? "" : `<div style="flex:1"></div>`)}
        ${eventPlateHtml}
        ${portraitsHtml}
        <div class="song-scroll-veil">
          ${povBadgeHtml}
          <div class="speaker-header">
            ${node.speakerName ? `<span class="speaker-name display-font">${escHtml(t(node.speakerName, s.lang))}</span>` : ""}
            ${node.speakerTitle ? `<span class="speaker-title">· ${escHtml(stripGlossTokens(t(node.speakerTitle, s.lang)))}</span>` : ""}
            ${hasVoice ? `<button type="button" class="voice-btn ${speaking ? "speaking" : ""}" data-replay-voice="${voiceKey}" aria-label="Voice">${speaking ? icon("wave", 15) : icon("speaker", 14)}</button>` : ""}
          </div>
          ${rv ? `<div class="ripple-badge">${icon("spark", 11)} ${escHtml(t(rv.badgeLabel, s.lang))}</div>` : ""}
          <div class="prose-text">${s.renderRichTextHtml(displayText)}</div>
          ${actionsHtml}
        </div>
      </div>`;
  }

  _buildExploreHtml(node) {
    const s = this.session;
    const hotspots = node.hotspots || [];
    const keyDone = hotspots.filter(h => h.isKeyHotspot).every(h => s.inspectedHotspotIds.has(h.id));
    const canProceed = keyDone || s.inspectedHotspotIds.size >= 2;
    const hs = s.activeHotspot;

    const pinsHtml = hotspots.map(h => {
      const visited = s.inspectedHotspotIds.has(h.id);
      const x = Math.max(16, Math.min(84, h.x * 100));
      const y = Math.max(15, Math.min(82, h.y * 100));
      return `
        <button type="button" class="hotspot-pin ${visited ? "visited" : ""}" data-hotspot-id="${h.id}" style="left:${x}%;top:${y}%;">
          <span class="hotspot-orb">${visited ? icon("check", 13) : icon("compass", 15)}</span>
          <span class="hotspot-label">${escHtml(t(h.label, s.lang))}</span>
        </button>`;
    }).join("");

    const bottomHtml = hs ? `
      <div class="song-scroll-veil">
        <div style="display:flex;align-items:center;gap:11px;margin-bottom:10px;">
          ${hs.speakerPortrait ? `<button type="button" class="portrait-btn" data-portrait="${hs.speakerPortrait}"><img src="${imgUrl(hs.speakerPortrait)}" style="width:54px;height:54px;border-radius:8px;object-fit:cover;border:1px solid rgba(255,255,255,0.24);" alt=""></button>` : ""}
          <div style="flex:1;">
            <div style="font-size:10px;font-weight:700;color:var(--bronze);letter-spacing:1px;">${escHtml(t(hs.label, s.lang)).toUpperCase()}</div>
            <div class="display-font" style="font-size:17px;">${escHtml(t(hs.speakerName, s.lang))}</div>
          </div>
          <button type="button" class="nav-btn" data-action="closeHotspot" aria-label="Close">${icon("close", 15)}</button>
        </div>
        <div class="prose-text">${s.renderRichTextHtml(hs.text)}</div>
        ${canProceed
          ? `<button type="button" class="seal-btn full" data-action="advanceNext" style="margin-top:12px;"><span>${uiStr("Continue", "继续前行", s.lang)}</span>${icon("chevRight", 15)}</button>`
          : ""}
      </div>` : `
      <div class="song-scroll-veil">
        <div style="font-size:10.5px;font-weight:700;letter-spacing:0.8px;color:var(--bronze);margin-bottom:8px;display:flex;align-items:center;gap:6px;">
          ${icon(canProceed ? "check" : "compass", 12)}
          <span>${uiStr(`Clues Found ${s.inspectedHotspotIds.size}/${hotspots.length}`, `已探查线索 ${s.inspectedHotspotIds.size}/${hotspots.length}`, s.lang)}</span>
        </div>
        <div class="prose-text compact" style="color:var(--soft-ivory);">${s.renderRichTextHtml(node.text)}</div>
        ${canProceed ? `<button type="button" class="seal-btn full" data-action="advanceNext" style="margin-top:12px;"><span>${uiStr("Continue", "继续前行", s.lang)}</span>${icon("chevRight", 15)}</button>` : ""}
      </div>`;

    return `
      <div class="explore-field">${pinsHtml}</div>
      ${bottomHtml}`;
  }

  // REAL TACTILE SLIDING & POURING RITUALS (Matches iOS RitualOverlayView.swift!)
  _buildRitualHtml(node) {
    const s = this.session;
    if (this._ritualNodeId !== node.id) {
      this._ritualNodeId = node.id;
      this._ritualProgress = 0;
      this._ritualDone = false;
      this._ritualPerfect = false;
    }
    const kind = node.ritualKind || "unsealPlumLetter";
    const isClink = kind === "clinkThreeBowls";
    const isWine = kind === "pourHotWine";
    const isSlider = !isWine; // Swipe-to-slide track for letter/banner/beacon AND converging 3-bowls!

    const topPortraits = !isClink ? `
      <div style="display:flex;gap:12px;justify-content:center;">
        ${node.speakerPortrait ? `<button type="button" class="portrait-btn" data-portrait="${node.speakerPortrait}"><img src="${imgUrl(node.speakerPortrait)}" style="width:74px;height:74px;border-radius:50%;object-fit:cover;border:2px solid var(--gold);" alt=""></button>` : ""}
        ${node.secondaryPortrait ? `<button type="button" class="portrait-btn" data-portrait="${node.secondaryPortrait}"><img src="${imgUrl(node.secondaryPortrait)}" style="width:74px;height:74px;border-radius:50%;object-fit:cover;border:2px solid var(--celadon);" alt=""></button>` : ""}
        ${node.tertiaryPortrait ? `<button type="button" class="portrait-btn" data-portrait="${node.tertiaryPortrait}"><img src="${imgUrl(node.tertiaryPortrait)}" style="width:74px;height:74px;border-radius:50%;object-fit:cover;border:2px solid var(--malachite);" alt=""></button>` : ""}
      </div>` : "";

    const threeBowlsHtml = isClink ? `
      <div class="three-bowls-stage">
        <div class="three-bowls-seal" id="ritual-seal" style="opacity:${0.35 + this._ritualProgress * 0.65};">太平</div>
        <button type="button" class="bowl-hero portrait-btn" id="bowl-left" data-portrait="portrait_lin_cheng_smile" style="transform:translateX(${Math.round(this._ritualProgress * 34)}px);">
          <img src="${imgUrl("portrait_lin_cheng_smile")}" style="border-color:var(--vermilion);" alt="Lin Cheng">
          <span>${uiStr("Lin Cheng", "林澄", s.lang)}</span>
        </button>
        <button type="button" class="bowl-hero portrait-btn" id="bowl-center" data-portrait="portrait_shen_qingzhao" style="margin-top:22px;transform:translateY(${Math.round(-this._ritualProgress * 12)}px);">
          <img src="${imgUrl("portrait_shen_qingzhao")}" style="border-color:var(--celadon);" alt="Shen Qingzhao">
          <span>${uiStr("Shen Qingzhao", "沈清昭", s.lang)}</span>
        </button>
        <button type="button" class="bowl-hero portrait-btn" id="bowl-right" data-portrait="portrait_gu_wuyan_smirk" style="transform:translateX(${Math.round(-this._ritualProgress * 34)}px);">
          <img src="${imgUrl("portrait_gu_wuyan_smirk")}" style="border-color:var(--malachite);" alt="Gu Wuyan">
          <span>${uiStr("Gu Wuyan", "顾无言", s.lang)}</span>
        </button>
      </div>` : "";

    const wineHtml = isWine ? `
      <div class="wine-cup-wrap">
        <div class="wine-cup-vessel">
          <div class="wine-sweet-zone"></div>
          <div class="wine-liquid" id="wine-liquid" style="height:${Math.round(this._ritualProgress * 100)}%;"></div>
        </div>
        <div style="font-size:10.5px;color:var(--gold);letter-spacing:0.6px;">
          ${uiStr("Hold to pour · Release inside the gold band", "长按斟酒 · 满至金线松手", s.lang)}
        </div>
      </div>` : "";

    const sliderPrompt = isClink
      ? uiStr("SLIDE TO CLINK THREE BOWLS", "向右滑动 · 共碰三盏热酒", s.lang)
      : (kind === "raiseFortressBanner"
          ? uiStr("SLIDE TO RAISE THE BANNER", "向右滑动 · 升起霜洲大旗", s.lang)
          : (kind === "lightBeaconFire"
              ? uiStr("SLIDE TO IGNITE THE BEACON", "向右滑动 · 点燃烽台烈焰", s.lang)
              : uiStr("SLIDE TO BREAK THE WAX SEAL", "向右滑动 · 启封梅花朱漆", s.lang)));

    const actionHtml = this._ritualDone ? `
      <div style="font-size:12px;font-weight:700;letter-spacing:1.2px;color:var(--gold);display:flex;align-items:center;justify-content:center;gap:6px;">
        ${icon("spark", 14)} ${this._ritualPerfect ? uiStr("PERFECT POUR!", "恰到好处 · 礼成！", s.lang) : uiStr("RITUAL COMPLETE", "礼成", s.lang)}
      </div>
      ${node.ritualSuccessText ? `<div class="prose-text">${s.renderRichTextHtml(node.ritualSuccessText)}</div>` : ""}
      <button type="button" class="seal-btn full" data-action="finishRitual">
        <span>${isClink ? uiStr("Step Into the Grand Epilogue", "步入终章尾声", s.lang) : uiStr("Continue", "继续前行", s.lang)}</span>${icon("chevRight", 15)}
      </button>` : (isSlider ? `
      <div class="ritual-slider-wrap">
        <div class="ritual-slider-track" id="ritual-slider-track">
          <div class="ritual-slider-fill" id="ritual-slider-fill" style="width:${Math.round(this._ritualProgress * 100)}%;"></div>
          <div class="ritual-slider-label" id="ritual-slider-label">${escHtml(sliderPrompt)}</div>
          <div class="ritual-slider-knob" id="ritual-slider-knob">${icon(kind === "lightBeaconFire" ? "flame" : "chevRight", 18)}</div>
        </div>
      </div>` : `
      <button type="button" class="seal-btn full" id="ritual-hold-btn" style="justify-content:center;user-select:none;">
        ${escHtml(t(node.ritualPrompt, s.lang) || uiStr("HOLD TO POUR HOT WINE", "长按斟满热酒", s.lang))}
      </button>`);

    return `
      <div class="ritual-stage">
        ${node.dramaticCallout ? `<div class="callout-pill" style="margin:0;">${escHtml(t(node.dramaticCallout, s.lang))}</div>` : ""}
        ${topPortraits}
        <div class="ritual-card song-glass elevated song-focal">
          <div class="prose-text">${s.renderRichTextHtml(node.text)}</div>
          ${threeBowlsHtml}
          ${wineHtml}
          ${actionHtml}
        </div>
      </div>`;
  }

  _bindRitualInteractive(node) {
    const kind = node.ritualKind || "unsealPlumLetter";
    if (kind === "pourHotWine") {
      const btn = document.getElementById("ritual-hold-btn");
      const liq = document.getElementById("wine-liquid");
      if (!btn) return;
      const startHold = (e) => {
        e.preventDefault();
        this.session.audio.playSFX("sfx_wine_pour");
        clearInterval(this._ritualHoldTimer);
        this._ritualHoldTimer = setInterval(() => {
          this._ritualProgress = Math.min(1, this._ritualProgress + 0.028);
          if (liq) liq.style.height = `${Math.round(this._ritualProgress * 100)}%`;
          if (this._ritualProgress >= 0.96) {
            clearInterval(this._ritualHoldTimer);
            this._ritualDone = true;
            this._ritualPerfect = false;
            this.session.audio.playSFX("sfx_star_chime");
            this.render();
          }
        }, 38);
      };
      const releaseHold = () => {
        clearInterval(this._ritualHoldTimer);
        if (this._ritualDone) return;
        if (this._ritualProgress >= 0.62) {
          this._ritualPerfect = this._ritualProgress >= 0.66 && this._ritualProgress <= 0.90;
          this._ritualDone = true;
          this.session.audio.playSFX("sfx_star_chime");
          this.render();
        }
      };
      btn.addEventListener("pointerdown", startHold);
      btn.addEventListener("pointerup", releaseHold);
      btn.addEventListener("pointercancel", releaseHold);
      return;
    }

    // Real pointer-drag horizontal swipe-slider track!
    const track = document.getElementById("ritual-slider-track");
    const fill = document.getElementById("ritual-slider-fill");
    const knob = document.getElementById("ritual-slider-knob");
    const seal = document.getElementById("ritual-seal");
    const bL = document.getElementById("bowl-left");
    const bC = document.getElementById("bowl-center");
    const bR = document.getElementById("bowl-right");
    if (!track || !knob) return;

    let dragging = false;
    const updateRatio = (ratio) => {
      const clamped = Math.max(0, Math.min(1, ratio));
      this._ritualProgress = clamped;
      const maxTravel = Math.max(1, track.clientWidth - 52);
      knob.style.transform = `translateX(${Math.round(clamped * maxTravel)}px)`;
      if (fill) fill.style.width = `${Math.round((clamped * maxTravel + 28) / Math.max(1, track.clientWidth) * 100)}%`;
      if (seal) {
        seal.style.opacity = String(0.35 + clamped * 0.65);
        seal.style.transform = `translateX(-50%) scale(${1 + clamped * 0.18})`;
      }
      if (bL) bL.style.transform = `translateX(${Math.round(clamped * 36)}px)`;
      if (bC) bC.style.transform = `translateY(${Math.round(-clamped * 14)}px)`;
      if (bR) bR.style.transform = `translateX(${Math.round(-clamped * 36)}px)`;
    };

    const onMove = (e) => {
      if (!dragging || this._ritualDone) return;
      const rect = track.getBoundingClientRect();
      const maxTravel = Math.max(1, rect.width - 52);
      const raw = (e.clientX - rect.left - 26) / maxTravel;
      updateRatio(raw);
      if (raw >= 0.90) {
        dragging = false;
        this._ritualDone = true;
        this.session.audio.playSFX(kind === "lightBeaconFire" ? "sfx_fire_whoosh" : "sfx_star_chime");
        this.render();
      }
    };

    const onDown = (e) => {
      e.preventDefault();
      dragging = true;
      track.setPointerCapture?.(e.pointerId);
      this.session.audio.playSFX("sfx_ui_tap");
      onMove(e);
    };

    const onUp = () => {
      if (!dragging || this._ritualDone) return;
      dragging = false;
      // Smooth spring-back if released before reaching end
      knob.style.transition = "transform 0.28s cubic-bezier(0.22, 1, 0.36, 1)";
      if (fill) fill.style.transition = "width 0.28s ease";
      updateRatio(0);
      setTimeout(() => {
        knob.style.transition = "none";
        if (fill) fill.style.transition = "none";
      }, 290);
    };

    track.addEventListener("pointerdown", onDown);
    track.addEventListener("pointermove", onMove);
    track.addEventListener("pointerup", onUp);
    track.addEventListener("pointercancel", onUp);
  }

  _buildIntrigueHtml(node) {
    const s = this.session;
    const ch = node.intrigue;
    const isS2 = s.intrigueState.stageIndex === 1 && ch.secondStage;
    const stage = isS2 ? ch.secondStage : ch;
    const voiceKey = `v_intr_${node.id}_${isS2 ? 1 : 0}`;
    const hasVoice = s.audio.hasVoice(voiceKey, s.lang);
    const speaking = s.audio.isSpeaking && s.audio.currentVoiceBaseKey === voiceKey;

    if (s.intrigueState.exposed) {
      const more = ch.secondStage && !isS2;
      return `
        <div class="scroll-body" style="justify-content:center;">
          <div style="text-align:center;">
            <span class="seal-btn" style="font-size:24px;transform:rotate(-2deg);padding:10px 24px;">${escHtml(t(stage.objectionShout, s.lang))}</span>
          </div>
          <div class="song-glass elevated" style="padding:18px;">
            <div class="prose-text">${s.renderRichTextHtml(stage.breakthroughText)}</div>
          </div>
          <button type="button" class="seal-btn full" data-action="${more ? "intrigueNextStage" : "intrigueComplete"}">
            <span>${more ? uiStr("Corner Their Second Alibi (Stage 2/2)", "乘胜追问第二重破绽（第2/2合）", s.lang) : uiStr("Press the Advantage", "乘胜追击", s.lang)}</span>${icon("chevRight", 15)}
          </button>
        </div>`;
    }

    return `
      <div class="scroll-body">
        <div class="song-glass" style="padding:12px;display:flex;align-items:center;gap:12px;">
          <button type="button" class="portrait-btn" data-portrait="${stage.speakerPortrait}">
            <img src="${imgUrl(stage.speakerPortrait)}" style="width:62px;height:62px;border-radius:9px;object-fit:cover;border:1.5px solid var(--vermilion);" alt="">
          </button>
          <div style="flex:1;">
            <div style="font-size:10px;font-weight:700;letter-spacing:1px;color:var(--vermilion);">
              ${uiStr("SPOT THE LIE", "审词辨伪", s.lang)} ${ch.secondStage ? `· ${uiStr(`Stage ${s.intrigueState.stageIndex + 1}/2`, `第 ${s.intrigueState.stageIndex + 1}/2 合`, s.lang)}` : ""}
            </div>
            <div class="display-font" style="font-size:18px;">${escHtml(t(stage.speakerName, s.lang))}</div>
          </div>
          ${hasVoice ? `<button type="button" class="voice-btn ${speaking ? "speaking" : ""}" data-replay-voice="${voiceKey}">${speaking ? icon("wave", 15) : icon("speaker", 14)}</button>` : ""}
        </div>

        <div class="parchment-scroll">
          <div class="prose-text">${s.renderRichTextHtml(stage.claimQuote)}</div>
        </div>

        <div class="song-glass elevated" style="padding:10px 12px;font-size:12px;font-weight:700;color:var(--gold);display:flex;align-items:center;gap:7px;">
          ${icon("scroll", 14)} <span>${escHtml(t(stage.prompt, s.lang))}</span>
        </div>

        ${s.intrigueState.wrongFeedback ? `<div style="padding:11px;border-radius:9px;background:rgba(223,90,66,0.16);color:#FF9C8A;font-size:13.5px;">${escHtml(t(s.intrigueState.wrongFeedback, s.lang))}</div>` : ""}

        ${stage.options.map((opt, idx) => `
          <button type="button" class="song-glass elevated" data-intrigue-opt="${idx}" style="width:100%;padding:13px;text-align:left;cursor:pointer;color:var(--ivory);">
            <div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:4px;">
              <span class="display-font" style="font-size:15px;">${escHtml(t(opt.label, s.lang))}</span>
              <span style="font-size:10px;font-weight:700;color:var(--gold);">${uiStr("PRESENT", "呈证", s.lang)}</span>
            </div>
            <div class="prose-text compact" style="color:var(--chrome-text);">${escHtml(t(opt.detail, s.lang))}</div>
          </button>
        `).join("")}
      </div>`;
  }

  _buildStratagemPickHtml(node, chapterId) {
    const s = this.session;
    const specs = (node.stratagemIds || []).map(id => s.stratagemsById.get(id)).filter(Boolean);
    const cutIn = s.pickedStratagemCutIn;
    const bondsInfo = this._unreadBondsInfo();

    // Right before Chapter IV's Final Battle, make Campfire Personal Interactions unmissable!
    const preFinaleCampHtml = (chapterId === "ch4" || (chapterId === "ch3" && bondsInfo.count > 0)) ? `
      <button type="button" class="song-glass hq-spotlight-card" data-action="openHQFromStory">
        <div style="width:36px;height:36px;border-radius:10px;background:rgba(240,196,107,0.18);color:var(--gold);display:flex;align-items:center;justify-content:center;flex-shrink:0;">
          ${icon("camp", 20)}
        </div>
        <div style="flex:1;min-width:0;">
          <div style="display:flex;align-items:center;gap:6px;">
            <span class="display-font" style="font-size:14.5px;color:var(--gold);">${uiStr("Eve of Battle · Campfire Talks", "大战前夕 · 先往霜洲围炉夜话", s.lang)}</span>
            ${bondsInfo.count > 0 ? `<span class="hq-badge-dot">${bondsInfo.count}</span>` : ""}
          </div>
          <div style="font-size:11px;color:var(--soft-ivory);margin-top:2px;">
            ${bondsInfo.count > 0
              ? uiStr(`${bondsInfo.count} companion talks open — unlock Unite Stratagems & Perks before marching!`, `尚有 ${bondsInfo.count} 段豪杰夜话未听，可先往霜洲水寨解锁合击奇谋与副将后再出征！`, s.lang)
              : uiStr("Visit Frost-Sand Fortress to adjust your Sub-Officer perk before battle.", "可先往霜洲水寨调整随阵副将后再挥师出战。", s.lang)}
          </div>
        </div>
        <span style="color:var(--gold);">${icon("chevRight", 15)}</span>
      </button>` : "";

    const cutInArt = cutIn
      ? (["fire_marsh", "fire_barge", "beacon_ambush"].includes(cutIn.stratagem.effectKind) ? "fx_strat_fire"
        : (["mist_flank", "pipa_distract", "river_pincer"].includes(cutIn.stratagem.effectKind) ? "fx_strat_mist" : "fx_strat_bluff"))
      : null;

    return `
      <div class="scroll-body">
        ${preFinaleCampHtml}
        <div class="song-glass elevated" style="padding:14px;">
          <div style="font-size:10px;font-weight:700;letter-spacing:1.3px;color:var(--gold);margin-bottom:4px;">${uiStr("CHOOSE YOUR 36 STRATAGEM", "战前定计 · 三十六计", s.lang)}</div>
          <div class="prose-text compact" style="color:var(--soft-ivory);">${s.renderRichTextHtml(node.text)}</div>
        </div>
        ${specs.map(st => `
          <button type="button" class="song-glass elevated song-focal" data-pick-strat="${st.id}" style="width:100%;padding:14px;text-align:left;cursor:pointer;color:var(--ivory);">
            <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:4px;">
              <span class="display-font" style="font-size:17px;color:var(--gold);">${escHtml(t(st.name, s.lang))}</span>
              <span style="font-family:var(--font-zh);font-size:14px;color:var(--bronze);">${escHtml(st.hanziTitle)}</span>
            </div>
            <div class="prose-text compact" style="color:var(--soft-ivory);">${escHtml(t(st.description, s.lang))}</div>
            ${st.openingEffectSummary ? `<div class="strat-opening-pill">${icon("spark", 12)} ${escHtml(t(st.openingEffectSummary, s.lang))}</div>` : ""}
            <div class="strat-active-pill">${icon("crossedSwords", 12)} ${escHtml(t(st.battleEffectSummary, s.lang))}</div>
          </button>
        `).join("")}
      </div>
      ${cutIn ? `
        <div class="cutin-backdrop" data-action="dismissStratPick">
          <div class="cutin-card song-glass elevated song-focal">
            <div class="cutin-art-banner"><img src="${imgUrl(cutInArt)}" alt=""></div>
            <div style="font-family:var(--font-zh);font-size:26px;color:var(--gold);letter-spacing:4px;">${escHtml(cutIn.stratagem.hanziTitle)}</div>
            <div class="display-font" style="font-size:20px;">${escHtml(t(cutIn.stratagem.name, s.lang))}</div>
            <div class="prose-text compact">${escHtml(t(cutIn.stratagem.tagline, s.lang))}</div>
            ${cutIn.stratagem.openingEffectSummary ? `<div class="strat-opening-pill" style="width:100%;text-align:center;">${icon("spark", 12)} ${escHtml(t(cutIn.stratagem.openingEffectSummary, s.lang))}</div>` : ""}
            <div class="strat-active-pill" style="text-align:center;">${icon("crossedSwords", 12)} ${escHtml(t(cutIn.stratagem.battleEffectSummary, s.lang))}</div>
            <button type="button" class="seal-btn full" data-action="dismissStratPick" style="margin-top:6px;">
              <span>${uiStr("March to Battle", "挥师出战", s.lang)}</span>${icon("chevRight", 15)}
            </button>
          </div>
        </div>` : ""}`;
  }

  // ---- 4. TACTICAL WAR BATTLE (All 7 Battles — High-Contrast Roads, Faction Banner, Unit Sliding & Victory Fanfare!) ----
  _renderWarBattle() {
    const s = this.session;
    const b = s.activeBattle;
    if (!b) return;
    this._setAmbientBackdrop(b.spec.mapBackdrop, b.spec.weather || "embers");

    const validTargets = b.selectedUnitId ? b.validTargets(b.selectedUnitId) : [];
    const selUnit = b.selectedUnitId ? b.unit(b.selectedUnitId) : null;

    // Trigger iconic Final-Fantasy-style Battle Victory Fanfare once victory overlay appears!
    if (b.outcome === "victory" && !s.activeClash && !s.stratagemOverlay && !s.uniteOverlay) {
      s.playVictoryFanfareOnce();
    }

    // Clean, refined dotted battle roads (zero heavy black bars — soft drop-shadow keeps delicate gold dashes crisp against any terrain!)
    const goldLines = [];
    const activeLines = [];
    const hasSelection = Boolean(selUnit && validTargets.length);
    for (const edge of (b.spec.edges || [])) {
      const aId = Array.isArray(edge) ? edge[0] : edge.from;
      const bId = Array.isArray(edge) ? edge[1] : edge.to;
      const n1 = b.node(aId);
      const n2 = b.node(bId);
      if (!n1 || !n2) continue;
      const coords = `x1="${n1.x * 100}%" y1="${n1.y * 100}%" x2="${n2.x * 100}%" y2="${n2.y * 100}%"`;
      const isActiveEdge = selUnit && ((aId === selUnit.nodeId && validTargets.includes(bId)) || (bId === selUnit.nodeId && validTargets.includes(aId)));
      if (isActiveEdge) {
        const otherId = aId === selUnit.nodeId ? bId : aId;
        const isClashEdge = b.unitAt(otherId)?.side === "enemy";
        activeLines.push(`<line class="road-active-dash" ${coords} stroke="${isClashEdge ? "#FF7C66" : "#F9DE96"}" stroke-width="2.2" stroke-dasharray="5 5" stroke-linecap="round"/>`);
      } else {
        goldLines.push(`<line ${coords} stroke="rgba(246, 218, 152, ${hasSelection ? "0.46" : "0.76"})" stroke-width="1.6" stroke-dasharray="3.5 5.5" stroke-linecap="round"/>`);
      }
    }

    const nodesHtml = b.spec.nodes.map(n => {
      const occ = b.unitAt(n.id);
      const isTarget = validTargets.includes(n.id);
      const isSelected = occ && occ.id === b.selectedUnitId;
      const isBurning = b.burningNodeIds && b.burningNodeIds.has(n.id);
      const incoming = b.upcomingReinforcementAt(n.id);
      const isHigh = ["watchtower", "fort", "bastion", "wall"].includes(n.terrain);
      const isCamp = n.terrain === "camp";
      const terrainIconHtml = isBurning
        ? `<span style="color:#FF9354;">${icon("flame", 10)}</span> `
        : (isHigh ? `<span style="color:var(--celadon);">${icon("shield", 10)}</span> `
          : (isCamp ? `<span style="color:var(--jade-glow);">${icon("cross", 10)}</span> `
            : (incoming ? `<span style="color:var(--vermilion);">${icon("alert", 10)}</span> `
              : (n.isObjective ? `<span style="color:var(--gold);">${icon("crown", 10)}</span> ` : ""))));

      const nodeFloats = (s.activeMapFeedback || []).filter(fb => fb.nodeId === n.id);
      const floatHtml = nodeFloats.length ? `
        <div class="map-float-stack">
          ${nodeFloats.map(fb => `<span class="map-float-badge ${escHtml(fb.kind)}">${fb.icon ? `${icon(fb.icon, 11)} ` : ""}${escHtml(t(fb.label, s.lang))}</span>`).join("")}
        </div>` : "";

      let tokenHtml = "";
      if (occ) {
        const pips = Array.from({ length: occ.strength }, () => `<span class="unit-pip ${occ.side === "enemy" ? "enemy" : ""}"></span>`).join("");
        tokenHtml = `
          <div class="unit-token ${occ.side} ${occ.acted ? "acted" : ""} ${isSelected ? "selected" : ""} ${isTarget ? "target-clash" : ""} ${isBurning ? "burning" : ""}" data-unit-id="${occ.id}">
            <img src="${imgUrl(occ.portrait)}" alt="${escHtml(t(occ.name, s.lang))}" />
            ${isBurning ? `<span class="burning-badge" title="Burning tile (-1 HP/turn)">${icon("flame", 11)}</span>` : ""}
            ${occ.side === "ally" && occ.acted ? `<span class="unit-acted-badge">${icon("check", 10)}</span>` : ""}
            ${occ.bossShield > 0 ? `<span class="boss-shield-pill">${icon("shield", 10)} ${occ.bossShield}</span>` : ""}
          </div>
          <div class="unit-pips">${pips}</div>`;
      } else {
        const dotIcon = isBurning ? icon("flame", 14) : (n.isObjective ? icon("crown", 13) : (isHigh ? icon("shield", 12) : (isCamp ? icon("cross", 12) : (isTarget ? icon("target", 14) : "•"))));
        tokenHtml = `<div class="empty-node-dot ${isTarget ? "target-move" : ""} ${incoming ? "incoming" : ""} ${isBurning ? "burning" : ""}">${dotIcon}</div>`;
      }

      return `
        <button type="button" class="battle-node" data-battle-node="${n.id}" style="left:${n.x * 100}%;top:${n.y * 100}%;">
          ${floatHtml}
          ${tokenHtml}
          <span class="node-name-tag" ${isBurning ? 'style="border:0.75px solid rgba(255,123,59,0.75);color:#FFD4B0;"' : ""}>${terrainIconHtml}${escHtml(t(n.name, s.lang))}</span>
        </button>`;
    }).join("");

    const alertText = b.turnBannerAlert || b.upcomingReinforcements[0]?.warningText;
    // Calm, diegetic status line (no verbose tutorial coaching!)
    const statusCue = selUnit
      ? uiStr(`${selUnit.name.en} ready`, `${selUnit.name.zh} 待命 · 择路行军或交锋`, s.lang)
      : uiStr("All squads acted · End Turn", "全军已动 · 可结束本回合", s.lang);

    let cutInHtml = "";
    if (s.activeClash) {
      const c = s.activeClash;
      cutInHtml = `
        <div class="cutin-backdrop" data-action="dismissClash">
          <div class="cutin-card song-glass elevated song-focal">
            <div style="display:flex;align-items:center;gap:14px;">
              <img src="${imgUrl(c.attackerPortrait)}" style="width:74px;height:74px;border-radius:10px;object-fit:cover;border:2px solid var(--gold);" alt="">
              <span style="color:var(--gold);">${icon("crossedSwords", 24)}</span>
              <img src="${imgUrl(c.defenderPortrait)}" style="width:74px;height:74px;border-radius:10px;object-fit:cover;border:2px solid var(--vermilion);" alt="">
            </div>
            <div class="display-font" style="font-size:18px;color:var(--gold);">${escHtml(t(c.attackerName, s.lang))}</div>
            ${c.attackerCry ? `<div class="prose-text compact" style="font-style:italic;">“${escHtml(t(c.attackerCry, s.lang))}”</div>` : ""}
            <div class="prose-text compact" style="color:var(--soft-ivory);">${escHtml(t(c.summary, s.lang))}</div>
            <div class="tap-continue-cue">${uiStr("TAP ANYWHERE TO CONTINUE", "轻触任意处继续", s.lang)}</div>
          </div>
        </div>`;
    } else if (s.stratagemOverlay) {
      const so = s.stratagemOverlay;
      cutInHtml = `
        <div class="cutin-backdrop" data-action="dismissStratOverlay">
          <div class="cutin-card song-glass elevated song-focal">
            ${so.artImage ? `<div class="cutin-art-banner"><img src="${imgUrl(so.artImage)}" alt=""></div>` : ""}
            <div style="font-family:var(--font-zh);font-size:26px;color:var(--gold);letter-spacing:3px;">${escHtml(so.subtitle)}</div>
            <div class="display-font" style="font-size:20px;">${escHtml(t(so.title, s.lang))}</div>
            <div class="prose-text compact">${escHtml(t(so.detail, s.lang))}</div>
            <div class="tap-continue-cue">${uiStr("TAP ANYWHERE TO CONTINUE", "轻触任意处继续", s.lang)}</div>
          </div>
        </div>`;
    } else if (s.uniteOverlay) {
      const u = s.uniteOverlay;
      cutInHtml = `
        <div class="cutin-backdrop" data-action="dismissUniteOverlay">
          <div class="cutin-card song-glass elevated song-focal">
            ${u.artImage ? `<div class="cutin-art-banner"><img src="${imgUrl(u.artImage)}" alt=""></div>` : `
              <div style="display:flex;gap:8px;justify-content:center;">
                ${(u.heroPortraits || []).map(p => `<img src="${imgUrl(p)}" style="width:74px;height:90px;border-radius:9px;object-fit:cover;border:1.5px solid var(--gold);" alt="">`).join("")}
              </div>`}
            <div style="font-family:var(--font-zh);font-size:24px;color:var(--gold);letter-spacing:3px;">${escHtml(u.hanziTitle)}</div>
            <div class="display-font" style="font-size:19px;">${escHtml(t(u.name, s.lang))}</div>
            <div class="prose-text compact">${escHtml(t(u.battleEffectSummary || u.description, s.lang))}</div>
            <div class="tap-continue-cue">${uiStr("TAP ANYWHERE TO CONTINUE", "轻触任意处继续", s.lang)}</div>
          </div>
        </div>`;
    } else if (b.outcome !== "ongoing") {
      const won = b.outcome === "victory";
      const stratReaction = won && b.stratagem?.postBattleReaction ? b.stratagem.postBattleReaction : null;
      cutInHtml = `
        <div class="cutin-backdrop">
          <div class="cutin-card song-glass elevated song-focal">
            <div style="color:${won ? "var(--gold)" : "var(--vermilion)"};">${icon(won ? "crown" : "flame", 32)}</div>
            <div class="display-font" style="font-size:24px;color:${won ? "var(--gold)" : "var(--vermilion)"};">${escHtml(t(won ? b.spec.victoryHeadline : b.spec.fallbackHeadline, s.lang) || (won ? uiStr("VICTORY!", "大获全胜！", s.lang) : uiStr("DEFEAT", "战阵失利", s.lang)))}</div>
            <div class="prose-text compact">${escHtml(t(won ? b.spec.victorySummary : b.spec.fallbackSummary, s.lang))}</div>
            ${stratReaction ? `
              <div class="strat-aftermath-box">
                <div style="font-size:9.5px;font-weight:800;letter-spacing:1.1px;color:var(--gold);margin-bottom:4px;">${icon("spark", 11)} ${escHtml(t(b.stratagem.name, s.lang)).toUpperCase()}</div>
                <div class="prose-text compact" style="font-style:italic;color:var(--soft-ivory);">${escHtml(t(stratReaction, s.lang))}</div>
              </div>` : ""}
            ${won
              ? `<button type="button" class="seal-btn full" data-action="finishBattle"><span>${uiStr("Continue", "继续推进剧情", s.lang)}</span>${icon("chevRight", 15)}</button>`
              : `<button type="button" class="seal-btn full" data-action="retryBattle"><span>${icon("refresh", 14)} ${uiStr("Retry Battle", "重整旗鼓 · 再战一局", s.lang)}</span>${icon("chevRight", 15)}</button>`}
          </div>
        </div>`;
    }

    const turnCap = b.effectiveTurnLimit || b.spec.turnLimit;
    const turnShortened = turnCap < b.spec.turnLimit;

    // Clear Faction vs Faction Banner
    const factionHtml = (b.spec.allyFactionName && b.spec.enemyFactionName) ? `
      <div class="faction-vs-strip">
        <div class="faction-vs-row">
          <span class="faction-ally">${icon("shield", 11)} ${escHtml(t(b.spec.allyFactionName, s.lang))}</span>
          <span class="faction-vs-tag">VS</span>
          <span class="faction-enemy">${escHtml(t(b.spec.enemyFactionName, s.lang))} ${icon("crossedSwords", 11)}</span>
        </div>
        ${b.spec.enemyBriefing ? `<div class="faction-brief">${escHtml(t(b.spec.enemyBriefing, s.lang))}</div>` : ""}
      </div>` : "";

    this.screenRoot.innerHTML = `
      <div class="scene-layer" style="background:var(--lacquer);">
        <div class="battle-header">
          <button type="button" class="nav-btn" data-action="toHub">${icon("chevLeft", 15)}</button>
          <div style="flex:1;min-width:0;">
            <div class="display-font" style="font-size:15.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escHtml(t(b.spec.title, s.lang))}</div>
            <div style="font-size:10.5px;color:var(--chrome-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escHtml(t(b.spec.subtitle, s.lang))}</div>
          </div>
          <span style="font-size:11.5px;font-weight:700;color:${turnShortened ? "var(--jade-glow)" : "var(--bronze)"};white-space:nowrap;">${uiStr(`Turn ${Math.min(b.turn, turnCap)}/${turnCap}`, `第 ${Math.min(b.turn, turnCap)}/${turnCap} 回合`, s.lang)}</span>
          <button type="button" class="nav-btn" data-action="openGuide" title="${uiStr("Map Symbols & Rules", "符号说明", s.lang)}">${icon("guide", 15)}</button>
          <button type="button" class="nav-btn" data-action="toggleLang">${s.lang === "zh" ? "EN" : "中文"}</button>
        </div>

        ${factionHtml}

        ${!b.isTutorial && (b.activePerk || b.terrainRulesEnabled) ? `
          <div class="tactical-strip">
            ${b.activePerk ? `<span style="color:var(--jade-glow);">${icon("spark", 11)} ${escHtml(t(b.activePerk.name, s.lang))}</span>` : ""}
            ${b.terrainRulesEnabled ? `<span>${icon("shield", 10)} ${uiStr("High Ground -1", "高台减伤", s.lang)} · ${icon("cross", 10)} ${uiStr("Supply +1", "粮营回血", s.lang)} · ${icon("crossedSwords", 10)} ${uiStr("Flank Breaks Guard", "夹击破壁", s.lang)}</span>` : ""}
          </div>` : ""}

        <div class="battle-map-wrap" id="battle-map-wrap" style="background-image:url('${imgUrl(b.spec.mapBackdrop)}')">
          <svg class="battle-roads-svg">${goldLines.join("")}${activeLines.join("")}</svg>
          ${alertText ? `<div class="map-alert-banner">${icon("alert", 12)} ${escHtml(t(alertText, s.lang))}</div>` : ""}
          ${nodesHtml}
        </div>

        <div class="battle-dock">
          <div style="font-size:11px;font-weight:700;color:var(--gold);margin-bottom:4px;display:flex;align-items:center;gap:5px;">${icon("target", 11)} ${escHtml(statusCue)}</div>
          <div class="prose-text compact" style="color:var(--soft-ivory);">${escHtml(t(b.statusBanner, s.lang))}</div>
          <div class="battle-actions">
            ${b.stratagem ? `
              <button type="button" class="battle-action-btn" data-action="useStratagem" ${b.stratagemUsed ? "disabled" : ""}>
                <div class="act-eyebrow">${b.stratagemUsed ? uiStr("USED", "已用", s.lang) : uiStr("STRATAGEM", "三十六计", s.lang)}</div>
                <div class="act-name">${icon("flame", 12)} ${escHtml(t(b.stratagem.name, s.lang))}</div>
              </button>` : ""}
            ${b.uniteStratagem ? `
              <button type="button" class="battle-action-btn" data-action="useUnite" ${b.uniteUsed ? "disabled" : ""}>
                <div class="act-eyebrow">${b.uniteUsed ? uiStr("USED", "已用", s.lang) : uiStr("UNITE", "合击奇谋", s.lang)}</div>
                <div class="act-name">${icon("spark", 12)} ${escHtml(t(b.uniteStratagem.name, s.lang))}</div>
              </button>` : ""}
            <button type="button" class="seal-btn compact" data-action="endTurn" style="padding:10px 14px;">${uiStr("End Turn", "结束回合", s.lang)} ${icon("chevRight", 13)}</button>
          </div>
        </div>
        ${cutInHtml}
      </div>`;

    // Animate actual tactile unit sliding across map roads when units moved!
    if (s.recentUnitMoves && s.recentUnitMoves.length) {
      const moves = s.recentUnitMoves;
      s.recentUnitMoves = [];
      this._animateUnitSlides(b, moves);
    }
  }

  _animateUnitSlides(battle, moves) {
    const mapWrap = document.getElementById("battle-map-wrap");
    if (!mapWrap) return;
    const w = mapWrap.clientWidth || 380;
    const h = mapWrap.clientHeight || 380;
    for (const mv of moves) {
      const nFrom = battle.node(mv.fromNodeId);
      const nTo = battle.node(mv.toNodeId);
      if (!nFrom || !nTo) continue;
      const el = mapWrap.querySelector(`[data-unit-id="${mv.unitId}"]`);
      if (!el) continue;
      const dx = (nFrom.x - nTo.x) * w;
      const dy = (nFrom.y - nTo.y) * h;
      el.style.transition = "none";
      el.style.transform = `translate(${dx}px, ${dy}px) scale(1.08)`;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          el.style.transition = "transform 0.36s cubic-bezier(0.22, 1, 0.36, 1)";
          el.style.transform = "translate(0px, 0px) scale(1)";
        });
      });
    }
  }

  // ---- 5. 1v1 CLASSIC DUEL (All 7 Duels — Hint Cost in Ch II-IV, Finisher Art Plates & Victory Fanfare!) ----
  _renderDuel() {
    const s = this.session;
    const d = s.activeDuel;
    if (!d) return;
    this._setAmbientBackdrop(d.spec.backdrop, "rain");

    if (d.isFinished && d.playerWon && !s.duelSlashOverlay) {
      s.playVictoryFanfareOnce();
    }

    const rd = d.currentRound;
    const voiceKey = `v_duel_${rd.id}`;
    const hasVoice = s.audio.hasVoice(voiceKey, s.lang);
    const speaking = s.audio.isSpeaking && s.audio.currentVoiceBaseKey === voiceKey;

    const pBars = Array.from({ length: d.spec.maxSpirit }, (_, i) => `<span class="spirit-seg ${i < d.playerSpirit ? "player" : ""}"></span>`).join("");
    const eBars = Array.from({ length: d.spec.maxSpirit }, (_, i) => `<span class="spirit-seg ${i < d.enemySpirit ? "enemy" : ""}"></span>`).join("");
    const momPips = Array.from({ length: ClassicDuelState.MAX_MOMENTUM }, (_, i) => `<span class="momentum-pip ${i < d.momentum ? "filled" : ""}"></span>`).join("");

    let overlayHtml = "";
    if (s.duelSlashOverlay) {
      const sl = s.duelSlashOverlay;
      const isFinisher = sl.resultKind === "signatureFinisher";
      const finImg = isFinisher ? (sl.finisherImage || d.spec.finisherImage || "fx_finisher_three_stars") : null;
      overlayHtml = `
        <div class="cutin-backdrop" data-action="dismissDuelSlash">
          <div class="cutin-card song-glass elevated song-focal">
            ${finImg ? `<div class="cutin-art-banner"><img src="${imgUrl(finImg)}" alt=""></div>` : ""}
            <div class="display-font" style="font-size:21px;color:${sl.resultKind === "enemyCountered" ? "var(--vermilion)" : "var(--gold)"};">${escHtml(t(sl.headline, s.lang))}</div>
            <div class="prose-text compact">${escHtml(t(sl.bark, s.lang))}</div>
            ${sl.phaseJustTriggered && d.spec.phaseTwoQuote ? `<div style="padding:8px 12px;border-radius:8px;background:rgba(223,90,66,0.2);color:#FFB3A4;font-size:12px;font-weight:700;">${icon("bolt", 12)} ${escHtml(t(d.spec.phaseTwoQuote, s.lang))}</div>` : ""}
            <div class="tap-continue-cue">${uiStr("TAP ANYWHERE TO CONTINUE", "轻触任意处继续", s.lang)}</div>
          </div>
        </div>`;
    } else if (d.isFinished) {
      const won = d.playerWon;
      overlayHtml = `
        <div class="cutin-backdrop">
          <div class="cutin-card song-glass elevated song-focal">
            <div style="color:${won ? "var(--gold)" : "var(--vermilion)"};">${icon(won ? "crown" : "crossedSwords", 30)}</div>
            <div class="display-font" style="font-size:23px;color:${won ? "var(--gold)" : "var(--vermilion)"};">${won ? escHtml(t(d.spec.climaxHeadline, s.lang) || uiStr("DUEL WON!", "单挑获胜！", s.lang)) : uiStr("OVERWHELMED", "单挑落败", s.lang)}</div>
            <div class="prose-text compact">${won ? escHtml(t(d.spec.climaxNarrative, s.lang)) : uiStr("Steady your stance, listen closely to their spoken tell, and strike back!", "稳住架势，细听对手言辞破绽，再战一合！", s.lang)}</div>
            ${won
              ? `<button type="button" class="seal-btn full" data-action="finishDuel"><span>${uiStr("Continue", "继续推进剧情", s.lang)}</span>${icon("chevRight", 15)}</button>`
              : `<button type="button" class="seal-btn full" data-action="retryDuel"><span>${icon("refresh", 14)} ${uiStr("Rematch Duel", "重来一战", s.lang)}</span>${icon("chevRight", 15)}</button>`}
          </div>
        </div>`;
    }

    const finName = d.spec.finisherName;
    const hintCost = d.nextHintCost;
    let hintBtnHtml = "";
    if (d.revealInstinctHint) {
      hintBtnHtml = `<div style="font-size:11.5px;color:var(--celadon);display:flex;align-items:center;gap:6px;">${icon("eye", 13)} <span>${escHtml(t(rd.hintTag, s.lang))}</span></div>`;
    } else if (hintCost === "free") {
      hintBtnHtml = `<button type="button" class="duel-hint-btn" data-action="revealDuelHint">${icon("eye", 13)} <span>${uiStr("Read Stance Tell", "洞察敌势破绽", s.lang)}</span></button>`;
    } else if (hintCost === "momentum") {
      hintBtnHtml = `<button type="button" class="duel-hint-btn" data-action="revealDuelHint">${icon("eye", 13)} <span>${uiStr("Read Stance Tell", "洞察敌势破绽", s.lang)}</span><span class="duel-hint-cost">${uiStr("-1 Momentum", "耗 1 气势", s.lang)}</span></button>`;
    } else if (hintCost === "spirit") {
      hintBtnHtml = `<button type="button" class="duel-hint-btn" data-action="revealDuelHint">${icon("eye", 13)} <span>${uiStr("Force Read Tell", "凝神洞察破绽", s.lang)}</span><span class="duel-hint-cost">${uiStr("-1 Spirit", "耗 1 战意", s.lang)}</span></button>`;
    } else {
      hintBtnHtml = `<button type="button" class="duel-hint-btn" disabled>${icon("eye", 13)} <span>${uiStr("Need Momentum or >1 Spirit to inspect", "气势与战意不足，须凭直觉破招", s.lang)}</span></button>`;
    }

    this.screenRoot.innerHTML = `
      <div class="scene-bg" style="background-image:url('${imgUrl(d.spec.backdrop)}')"></div>
      <div class="scene-vignette"></div>
      <div class="scene-layer">
        <div class="top-nav">
          <button type="button" class="nav-btn" data-action="toHub">${icon("chevLeft", 15)}</button>
          <div style="flex:1;text-align:center;">
            <div class="display-font" style="font-size:14px;">${escHtml(t(d.spec.title, s.lang))}</div>
            <div style="font-size:10.5px;color:var(--chrome-muted);">
              ${uiStr(`Round ${d.roundIndex + 1}`, `第 ${d.roundIndex + 1} 合`, s.lang)}
            </div>
          </div>
          <button type="button" class="nav-btn" data-action="openGuide" title="${uiStr("Duel Rules", "招式说明", s.lang)}">${icon("guide", 14)}</button>
          <button type="button" class="nav-btn" data-action="openLog">${icon("log", 14)}</button>
          <button type="button" class="nav-btn" data-action="toggleLang">${s.lang === "zh" ? "EN" : "中文"}</button>
        </div>

        <div class="duel-matchup song-glass">
          <div class="duel-fighters">
            <div class="fighter-crest">
              <img src="${imgUrl(d.spec.playerPortrait)}" data-portrait="${d.spec.playerPortrait}" alt="">
              <div style="min-width:0;">
                <div class="display-font" style="font-size:13px;">${escHtml(t(d.spec.playerName, s.lang))}</div>
                <div class="spirit-bars">${pBars}</div>
              </div>
            </div>
            <span style="font-size:11px;font-weight:800;color:var(--chrome-muted);">VS</span>
            <div class="fighter-crest right">
              <img src="${imgUrl(d.spec.enemyPortrait)}" data-portrait="${d.spec.enemyPortrait}" alt="">
              <div style="min-width:0;">
                <div class="display-font" style="font-size:13px;">${escHtml(t(d.spec.enemyName, s.lang))}</div>
                <div class="spirit-bars">${eBars}</div>
              </div>
            </div>
          </div>
          ${d.spec.finisherName ? `
            <div class="momentum-row">
              <span style="color:${d.canUnleashFinisher ? "var(--gold)" : "var(--chrome-muted)"};display:inline-flex;align-items:center;gap:4px;">${icon("bolt", 11)} ${uiStr("MOMENTUM", "气势", s.lang)}</span>
              <div style="display:flex;gap:4px;">${momPips}</div>
              <span style="flex:1;"></span>
              ${d.hasBondedAssist && d.spec.bondedAssistName ? `<span style="color:var(--jade-glow);">+ ${escHtml(t(d.spec.bondedAssistName, s.lang))}</span>` : ""}
            </div>` : ""}
        </div>

        <div style="flex:1;"></div>

        <div style="padding:0 14px 10px;display:flex;flex-direction:column;gap:10px;">
          <div class="song-glass elevated" style="padding:14px;">
            <div style="display:flex;align-items:center;gap:11px;margin-bottom:9px;">
              <button type="button" class="portrait-btn" data-portrait="${d.spec.enemyPortrait}">
                <img src="${imgUrl(d.spec.enemyPortrait)}" style="width:58px;height:58px;border-radius:9px;object-fit:cover;border:1.5px solid var(--vermilion);" alt="">
              </button>
              <div style="flex:1;">
                <div style="font-size:10px;font-weight:700;color:var(--vermilion);letter-spacing:1px;">${uiStr("OPPONENT'S TAUNT", "听言辨势", s.lang)}</div>
                <div class="display-font" style="font-size:17px;">${escHtml(t(d.spec.enemyName, s.lang))}</div>
              </div>
              ${hasVoice ? `<button type="button" class="voice-btn ${speaking ? "speaking" : ""}" data-replay-voice="${voiceKey}">${speaking ? icon("wave", 15) : icon("speaker", 14)}</button>` : ""}
            </div>
            <div class="prose-text">${s.renderRichTextHtml(rd.enemyTaunt)}</div>
            <div style="margin-top:9px;">${hintBtnHtml}</div>
          </div>

          ${d.canUnleashFinisher && finName ? `
            <button type="button" class="seal-btn full" data-action="duelFinisher">
              <div style="text-align:left;">
                <div style="font-size:9.5px;letter-spacing:1px;">${icon("spark", 11)} ${d.hasBondedAssist ? uiStr("UNLEASH BONDED FINISHER (3 DMG)", "施放羁绊合击必杀（3 点重创）", s.lang) : uiStr("UNLEASH SIGNATURE FINISHER (2 DMG)", "施放招牌绝技（2 点重创）", s.lang)}</div>
                <div style="font-size:15px;">${escHtml(t(finName, s.lang))}</div>
              </div>
              ${icon("chevRight", 15)}
            </button>` : ""}

          <div class="stance-grid" style="${d.canUnleashFinisher ? "opacity:0.55;" : ""}">
            <button type="button" class="stance-btn song-glass elevated" data-duel-stance="attack">
              <span class="stance-seal" style="background:var(--vermilion);">攻</span>
              <strong style="font-size:13px;">${uiStr("Attack", "猛攻", s.lang)}</strong>
              <span class="stance-sub">${uiStr("Beats Wild Blow", "克制绝杀", s.lang)}</span>
            </button>
            <button type="button" class="stance-btn song-glass elevated" data-duel-stance="defend">
              <span class="stance-seal" style="background:var(--celadon);">守</span>
              <strong style="font-size:13px;">${uiStr("Defend", "格挡", s.lang)}</strong>
              <span class="stance-sub">${uiStr("Counters Attack", "反制猛攻", s.lang)}</span>
            </button>
            <button type="button" class="stance-btn song-glass elevated" data-duel-stance="wildBlow">
              <span class="stance-seal" style="background:var(--gold);">绝</span>
              <strong style="font-size:13px;">${uiStr("Wild Blow", "绝杀", s.lang)}</strong>
              <span class="stance-sub">${uiStr("Breaks Defend", "击破格挡", s.lang)}</span>
            </button>
          </div>
        </div>
        ${overlayHtml}
      </div>`;
  }

  // ---- 6. CONVERGENCE VIEW (3 Portraits + Clear Addressed Character Badge + Ripple Cards!) ----
  _renderConvergence() {
    const s = this.session;
    const chId = s.screen.chapterId;
    const ch = s.chaptersById.get(chId);
    const beats = s.visibleConvergenceBeats(chId);
    const isSummary = s.state.completedConvergences.includes(chId) && s.convergenceBeatIndex >= Math.max(0, beats.length - 1);

    if (isSummary) {
      this._setAmbientBackdrop(ch.backdrop, "snow");
      const nextCh = s.data.chapters.find(c => c.order === ch.order + 1);
      const rippleCardsHtml = (ch.convergence.rippleCards || []).map(rc => {
        const happened = s.state.ripples.includes(rc.rippleKey);
        const heroStar = s.starsById.get(rc.heroId);
        return `
          <div style="display:flex;gap:10px;padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.08);">
            ${heroStar ? `<img src="${imgUrl(heroStar.portrait)}" style="width:36px;height:36px;border-radius:50%;object-fit:cover;border:1.5px solid ${happened ? "var(--gold)" : "rgba(255,255,255,0.2)"};flex-shrink:0;" alt="">` : ""}
            <div style="flex:1;min-width:0;">
              <div style="display:flex;align-items:center;gap:6px;margin-bottom:2px;">
                ${heroStar ? `<span style="font-size:10px;font-weight:700;color:var(--gold);">${escHtml(t(heroStar.name, s.lang))}</span>` : ""}
                <span class="display-font" style="font-size:14px;">${escHtml(t(rc.title, s.lang))}</span>
              </div>
              <div class="prose-text compact" style="color:var(--chrome-text);">${escHtml(t(happened ? rc.happenedText : rc.alternateText, s.lang))}</div>
            </div>
          </div>`;
      }).join("");

      this.screenRoot.innerHTML = `
        <div class="scene-bg" style="background-image:url('${imgUrl(ch.backdrop)}')"></div>
        <div class="scene-vignette hub-dim"></div>
        <div class="scene-layer">
          <div class="scroll-body" style="padding-top:28px;">
            <div style="text-align:center;">
              <div style="font-size:10.5px;font-weight:700;letter-spacing:1.8px;color:var(--gold);">${uiStr(`CHAPTER ${ch.romanNumeral} COMPLETE`, `第${ch.romanNumeral}章 完结`, s.lang)}</div>
              <h1 class="display-font" style="font-size:25px;margin:6px 0;">${escHtml(t(ch.convergence.title, s.lang))}</h1>
              <p class="prose-text compact" style="color:var(--chrome-text);">${escHtml(t(ch.convergence.subtitle, s.lang))}</p>
            </div>
            <div class="song-glass elevated" style="padding:14px;">
              <div style="font-size:10.5px;font-weight:700;letter-spacing:1.2px;color:var(--gold);margin-bottom:6px;">${uiStr("THREE FATES RIPPLES", "你改写的三线因果回响", s.lang)}</div>
              ${rippleCardsHtml}
            </div>
            ${nextCh ? `<button type="button" class="seal-btn full" data-select-chapter-hub="${nextCh.id}"><span>${uiStr(`Continue to ${nextCh.title.en}`, `前往「${nextCh.title.zh}」`, s.lang)}</span>${icon("chevRight", 15)}</button>` : ""}
            <button type="button" class="ghost-btn" data-action="toHub" style="width:100%;">${uiStr("Return to Saga Hub", "返回总览", s.lang)}</button>
          </div>
        </div>`;
      return;
    }

    const beat = beats[Math.min(s.convergenceBeatIndex, beats.length - 1)];
    if (!beat) return;
    this._setAmbientBackdrop(beat.backdrop, beat.weather);
    const voiceKey = `v_conv_${beat.id}`;
    const hasVoice = s.audio.hasVoice(voiceKey, s.lang);
    const speaking = s.audio.isSpeaking && s.audio.currentVoiceBaseKey === voiceKey;

    const portraitsHtml = this._renderPortraitsRow(beat.speakerPortrait, beat.secondaryPortrait, beat.tertiaryPortrait, "#F0C46B");
    const eventPlateHtml = beat.eventImage ? `<div class="event-art-frame"><img src="${imgUrl(beat.eventImage)}" alt="" /></div>` : "";

    this.screenRoot.innerHTML = `
      <div class="scene-bg" style="background-image:url('${imgUrl(beat.backdrop)}')"></div>
      <div class="scene-vignette"></div>
      <div class="scene-layer">
        <div class="top-nav">
          <button type="button" class="nav-btn" data-action="toHub">${icon("chevLeft", 14)} ${uiStr("Hub", "总览", s.lang)}</button>
          <span class="nav-spacer"></span>
          <span style="font-size:11px;color:rgba(244,241,234,0.82);">${uiStr(`Convergence · ${s.convergenceBeatIndex + 1}/${beats.length}`, `三星汇流 · ${s.convergenceBeatIndex + 1}/${beats.length}`, s.lang)}</span>
          <span class="nav-spacer"></span>
          <button type="button" class="nav-btn" data-action="openLog">${icon("log", 14)}</button>
          <button type="button" class="nav-btn" data-action="toggleLang">${s.lang === "zh" ? "EN" : "中文"}</button>
        </div>

        <div class="story-stage">
          ${beat.dramaticCallout ? `<div class="callout-pill">${escHtml(t(beat.dramaticCallout, s.lang))}</div>` : (eventPlateHtml ? "" : `<div style="flex:1"></div>`)}
          ${eventPlateHtml}
          ${portraitsHtml}
          <div class="song-scroll-veil">
            ${beat.addressedHeroName ? `<div class="addressed-pill">${icon("compass", 11)} ${uiStr("Facing:", "面向：", s.lang)} ${escHtml(t(beat.addressedHeroName, s.lang))}</div>` : ""}
            <div class="speaker-header">
              <span class="speaker-name display-font">${escHtml(t(beat.speakerName, s.lang))}</span>
              ${beat.speakerTitle ? `<span class="speaker-title">· ${escHtml(t(beat.speakerTitle, s.lang))}</span>` : ""}
              ${hasVoice ? `<button type="button" class="voice-btn ${speaking ? "speaking" : ""}" data-replay-voice="${voiceKey}">${speaking ? icon("wave", 15) : icon("speaker", 14)}</button>` : ""}
            </div>
            <div class="prose-text">${s.renderRichTextHtml(beat.text)}</div>
            <button type="button" class="seal-btn full" data-action="advanceConv" style="margin-top:14px;">
              <span>${s.convergenceBeatIndex === beats.length - 1 ? uiStr("View Chapter Chronicle", "查看本章因果录", s.lang) : uiStr("Continue", "继续", s.lang)}</span>${icon("chevRight", 15)}
            </button>
          </div>
        </div>
      </div>`;
  }

  // ---- 7. RIVER FORTRESS HQ & FIRESIDE BONDS ----
  _renderFortressHQ() {
    const s = this.session;
    this._setAmbientBackdrop(s.activeBond?.backdrop || "bg_frost_sand_fortress", s.activeBond ? "starlight" : "embers");

    if (s.activeBond) {
      const bond = s.activeBond;
      const atChoice = s.bondBeatIndex >= bond.beats.length && !s.chosenBondReply && bond.choices?.length;
      const finished = (s.bondBeatIndex >= bond.beats.length && !bond.choices?.length) || !!s.chosenBondReply;

      if (finished) {
        const reply = s.chosenBondReply;
        this.screenRoot.innerHTML = `
          <div class="scene-bg" style="background-image:url('${imgUrl(bond.backdrop || "bg_frost_sand_fortress")}')"></div>
          <div class="scene-vignette"></div>
          <div class="scene-layer story-stage">
            ${reply?.responsePortrait ? this._renderPortraitsRow(reply.responsePortrait, null, null, "#F0C46B") : ""}
            <div class="song-scroll-veil">
              ${reply?.responseSpeaker ? `<div class="speaker-header"><span class="speaker-name display-font">${escHtml(t(reply.responseSpeaker, s.lang))}</span></div>` : ""}
              ${reply ? `<div class="prose-text" style="margin-bottom:10px;">${s.renderRichTextHtml(reply.responseText)}</div>` : ""}
              <div style="font-size:12px;font-weight:700;color:var(--gold);margin-bottom:12px;">${icon("spark", 12)} ${escHtml(t(bond.rewardSummary, s.lang))}</div>
              <button type="button" class="seal-btn full" data-action="sealBond"><span>${uiStr("Seal Bond & Return to Fortress", "铭记此夜，返回水寨", s.lang)}</span>${icon("chevRight", 15)}</button>
            </div>
          </div>`;
        return;
      }
      if (atChoice && bond.choices) {
        this.screenRoot.innerHTML = `
          <div class="scene-bg" style="background-image:url('${imgUrl(bond.backdrop || "bg_frost_sand_fortress")}')"></div>
          <div class="scene-vignette"></div>
          <div class="scene-layer story-stage">
            <div class="song-scroll-veil">
              <div class="choices-eyebrow" style="margin-bottom:10px;">${escHtml(t(bond.choicePrompt, s.lang) || uiStr("HOW DO YOU ANSWER?", "你如何作答？", s.lang))}</div>
              <div class="choices-stack" style="margin-top:0;">
                ${bond.choices.map((c, idx) => `
                  <button type="button" class="choice-btn song-glass elevated" data-bond-choice="${idx}">
                    <span class="choice-bar"></span>
                    <span class="choice-label" style="flex:1;">${escHtml(t(c.label, s.lang))}</span>
                    <span style="color:var(--gold);">${icon("chevRight", 15)}</span>
                  </button>`).join("")}
              </div>
            </div>
          </div>`;
        return;
      }

      const beat = bond.beats[s.bondBeatIndex];
      const voiceKey = `v_bond_${beat.id}`;
      const hasVoice = s.audio.hasVoice(voiceKey, s.lang);
      const speaking = s.audio.isSpeaking && s.audio.currentVoiceBaseKey === voiceKey;
      const portraitsHtml = this._renderPortraitsRow(beat.speakerPortrait, beat.secondaryPortrait, beat.tertiaryPortrait, bond.accentHex || "#F0C46B");

      this.screenRoot.innerHTML = `
        <div class="scene-bg" style="background-image:url('${imgUrl(bond.backdrop || "bg_frost_sand_fortress")}')"></div>
        <div class="scene-vignette"></div>
        <div class="scene-layer">
          <div class="top-nav">
            <button type="button" class="nav-btn" data-action="closeBond">${icon("chevLeft", 14)} ${uiStr("Fortress", "返回水寨", s.lang)}</button>
            <span class="nav-spacer"></span>
            <button type="button" class="nav-btn" data-action="openLog">${icon("log", 14)}</button>
            <button type="button" class="nav-btn" data-action="toggleLang">${s.lang === "zh" ? "EN" : "中文"}</button>
          </div>
          <div class="story-stage">
            ${portraitsHtml}
            <div class="song-scroll-veil">
              <div class="speaker-header">
                <span class="speaker-name display-font">${escHtml(t(beat.speakerName, s.lang))}</span>
                ${hasVoice ? `<button type="button" class="voice-btn ${speaking ? "speaking" : ""}" data-replay-voice="${voiceKey}">${speaking ? icon("wave", 15) : icon("speaker", 14)}</button>` : ""}
              </div>
              <div class="prose-text">${s.renderRichTextHtml(beat.text)}</div>
              <button type="button" class="seal-btn full" data-action="advanceBond" style="margin-top:14px;"><span>${uiStr("Continue", "继续", s.lang)}</span>${icon("chevRight", 15)}</button>
            </div>
          </div>
        </div>`;
      return;
    }

    const recruited = s.data.stars.filter(st => s.state.recruitedStarIds.includes(st.id));
    const maxCh = Math.max(s.currentChapter.order, s.highestUnlockedChapterOrder);
    const backLabel = s.hqReturnScreen ? uiStr("Back to Campaign", "返回战前部署", s.lang) : uiStr("Hub", "总览", s.lang);

    this.screenRoot.innerHTML = `
      <div class="scene-bg" style="background-image:url('${imgUrl("bg_frost_sand_fortress")}')"></div>
      <div class="scene-vignette hub-dim"></div>
      <div class="scene-layer">
        <div class="top-nav">
          <button type="button" class="nav-btn" data-action="leaveHQ">${icon("chevLeft", 14)} ${backLabel}</button>
          <span class="nav-spacer"></span>
          <button type="button" class="nav-btn" data-action="openRoster">${icon("heroes", 14)} ${recruited.length}/${s.data.stars.length}</button>
          <button type="button" class="nav-btn" data-action="toggleLang">${s.lang === "zh" ? "EN" : "中文"}</button>
        </div>

        <div class="scroll-body">
          <div class="song-glass elevated" style="padding:15px;">
            <div style="display:flex;justify-content:space-between;font-size:10px;font-weight:700;color:var(--bronze);letter-spacing:1px;">
              <span>${uiStr("HAVEN OF THREE STARS", "三星聚义所", s.lang)}</span>
              <span>${uiStr(`Bonds ${s.state.completedBondIds.length}/${s.data.firesideBonds.length}`, `夜话 ${s.state.completedBondIds.length}/${s.data.firesideBonds.length}`, s.lang)}</span>
            </div>
            <div class="display-font" style="font-size:21px;margin:4px 0 8px;">${uiStr("Frost-Sand River Fortress", "霜洲水寨 · 群英聚义所", s.lang)}</div>
            <div style="display:flex;gap:7px;overflow-x:auto;padding-bottom:2px;">
              ${recruited.slice(0, 12).map(st => `<button type="button" class="portrait-btn" data-star-id="${st.id}"><img src="${imgUrl(st.portrait)}" style="width:34px;height:34px;border-radius:50%;object-fit:cover;border:1px solid rgba(255,255,255,0.28);" alt=""></button>`).join("")}
            </div>
          </div>

          <div style="font-size:10.5px;font-weight:700;letter-spacing:1.2px;color:var(--chrome-muted);">${uiStr("FIRESIDE BOND TALKS", "篝火夜话 · 解锁合击与羁绊", s.lang)}</div>
          ${s.data.firesideBonds.map(bond => {
            const avail = bond.minChapterOrder <= maxCh || s.state.freeChronicleUnlocked;
            const done = s.state.completedBondIds.includes(bond.id);
            const isNew = avail && !done;
            const p1 = s.starsById.get(bond.participantStarIds[0]);
            return `
              <button type="button" class="song-glass ${isNew ? "elevated song-focal" : ""}" data-start-bond="${bond.id}" ${!avail ? "disabled style='opacity:0.55;width:100%;padding:12px;display:flex;gap:11px;text-align:left;color:var(--ivory);'" : "style='width:100%;padding:12px;display:flex;gap:11px;text-align:left;cursor:pointer;color:var(--ivory);'"}>
                ${p1 ? `<img src="${imgUrl(p1.portrait)}" style="width:50px;height:50px;border-radius:50%;object-fit:cover;border:1.5px solid ${isNew ? "var(--gold)" : "rgba(255,255,255,0.2)"};flex-shrink:0;" alt="">` : ""}
                <div style="flex:1;min-width:0;">
                  <div style="display:flex;justify-content:space-between;font-size:10px;color:var(--chrome-muted);">
                    <span>${escHtml(t(bond.locationTag, s.lang))}</span>
                    <span style="color:${isNew ? "var(--gold)" : "var(--chrome-muted)"};font-weight:700;">${done ? `${icon("check", 11)} ${uiStr("Bonded", "已结羁绊", s.lang)}` : (isNew ? uiStr("NEW", "新夜话", s.lang) : uiStr(`Ch ${bond.minChapterOrder}`, `第${bond.minChapterOrder}章解锁`, s.lang))}</span>
                  </div>
                  <div class="display-font" style="font-size:15px;margin:2px 0;">${escHtml(t(bond.title, s.lang))}</div>
                  <div style="font-size:11px;color:${isNew ? "var(--gold)" : "var(--chrome-muted)"};">${escHtml(t(bond.rewardSummary, s.lang))}</div>
                </div>
              </button>`;
          }).join("")}

          <div style="font-size:10.5px;font-weight:700;letter-spacing:1.2px;color:var(--chrome-muted);margin-top:4px;">${uiStr("SUB-OFFICER PERK (EQUIP ONE)", "点将配阵 · 任选一位副将技能", s.lang)}</div>
          ${s.data.subOfficerPerks.map(pk => {
            const active = s.state.selectedPerkId === pk.id;
            return `
              <button type="button" class="song-glass ${active ? "elevated song-focal" : ""}" data-select-perk="${pk.id}" style="width:100%;padding:12px;text-align:left;cursor:pointer;color:var(--ivory);">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <strong style="font-size:14px;color:${active ? "var(--gold)" : "var(--ivory)"};">${escHtml(t(pk.name, s.lang))}</strong>
                  <span style="font-size:10.5px;color:${active ? "var(--gold)" : "var(--chrome-muted)"};font-weight:700;">${active ? `${icon("check", 11)} ${uiStr("EQUIPPED", "已出阵", s.lang)}` : uiStr("Equip", "任命", s.lang)}</span>
                </div>
                <div style="font-size:11.5px;color:var(--chrome-text);margin-top:3px;">${escHtml(t(pk.effectDescription, s.lang))}</div>
              </button>`;
          }).join("")}
        </div>
      </div>`;
  }

  // ---- 8. GRAND FINALE EPILOGUE ----
  _renderEpilogue() {
    const s = this.session;
    const ending = s.evaluateEarnedEnding();
    this._setAmbientBackdrop(ending.backdrop, "petals");
    const hasOuyangVoice = s.audio.hasVoice("v_star_ouyang_xiu", s.lang);
    const speakingOuyang = s.audio.isSpeaking && s.audio.currentVoiceBaseKey === "v_star_ouyang_xiu";

    this.screenRoot.innerHTML = `
      <div class="scene-bg" style="background-image:url('${imgUrl(ending.backdrop)}')"></div>
      <div class="scene-vignette hub-dim"></div>
      <div class="scene-layer">
        <div class="top-nav">
          <button type="button" class="nav-btn" data-action="toHub">${icon("chevLeft", 14)} ${uiStr("Saga Hub", "返回总览", s.lang)}</button>
          <span class="nav-spacer"></span>
          <button type="button" class="nav-btn" data-action="shareEnding">${icon("share", 14)} ${uiStr("Share", "分享", s.lang)}</button>
          <button type="button" class="nav-btn" data-action="toggleLang">${s.lang === "zh" ? "EN" : "中文"}</button>
        </div>

        <div class="scroll-body">
          <div class="song-glass elevated song-focal" style="padding:18px;text-align:center;">
            <span class="seal-btn compact" style="pointer-events:none;font-size:10px;letter-spacing:1.5px;">${escHtml(t(ending.rankTag, s.lang))}</span>
            <h1 class="display-font" style="font-size:25px;margin:10px 0 6px;">${escHtml(t(ending.title, s.lang))}</h1>
            <p class="prose-text compact" style="color:var(--chrome-text);margin:0 0 8px;">${escHtml(t(ending.subtitle, s.lang))}</p>
            <div style="font-family:var(--font-zh);font-size:17px;color:var(--gold);margin:6px 0;">「${escHtml(ending.epigraphClassical)}」</div>
            <div class="song-divider gold"><span class="song-divider-knot">◆</span></div>
            <div class="prose-text" style="text-align:left;">${s.renderRichTextHtml(ending.narrative)}</div>
          </div>

          <div class="song-glass elevated" style="padding:15px;">
            <div style="display:flex;align-items:center;gap:11px;margin-bottom:8px;">
              <button type="button" class="portrait-btn" data-portrait="portrait_ouyang_xiu">
                <img src="${imgUrl("portrait_ouyang_xiu")}" style="width:50px;height:50px;border-radius:50%;object-fit:cover;border:1px solid rgba(255,255,255,0.28);" alt="Ouyang Xiu">
              </button>
              <div style="flex:1;">
                <div style="font-size:9.5px;font-weight:700;letter-spacing:1px;color:var(--bronze);">${uiStr("HISTORIAN'S VERDICT", "史官余韵 · 新五代史评", s.lang)}</div>
                <div class="display-font" style="font-size:16px;">${uiStr("Ouyang Xiu", "欧阳修", s.lang)}</div>
              </div>
              ${hasOuyangVoice ? `<button type="button" class="voice-btn ${speakingOuyang ? "speaking" : ""}" data-replay-voice="v_star_ouyang_xiu">${speakingOuyang ? icon("wave", 15) : icon("speaker", 14)}</button>` : ""}
            </div>
            <div class="prose-text compact" style="font-style:italic;color:var(--soft-ivory);">${escHtml(t(ending.ouyangVerdict, s.lang))}</div>
          </div>

          <div class="song-glass" style="display:flex;padding:12px 0;text-align:center;">
            <div style="flex:1;"><div class="display-font" style="font-size:18px;">${s.state.recruitedStarIds.length}/${s.data.stars.length}</div><div style="font-size:9.5px;color:var(--chrome-muted);">${uiStr("HEROES MET", "群英入谱", s.lang)}</div></div>
            <div style="flex:1;border-left:1px solid rgba(255,255,255,0.1);border-right:1px solid rgba(255,255,255,0.1);"><div class="display-font" style="font-size:18px;">${s.state.completedBondIds.length}/${s.data.firesideBonds.length}</div><div style="font-size:9.5px;color:var(--chrome-muted);">${uiStr("BONDS", "篝火夜话", s.lang)}</div></div>
            <div style="flex:1;"><div class="display-font" style="font-size:18px;">${s.state.ripples.length}</div><div style="font-size:9.5px;color:var(--chrome-muted);">${uiStr("RIPPLES", "因果回响", s.lang)}</div></div>
          </div>

          <div style="font-size:10.5px;font-weight:700;letter-spacing:1.2px;color:var(--chrome-muted);">${uiStr("WHERE THEY WALKED AFTER THE THAW", "春晓之后 · 群英归宿", s.lang)}</div>
          <div class="song-glass" style="padding:4px 12px;">
            ${s.data.characterFates.map(f => {
              const star = s.starsById.get(f.starId);
              if (!star) return "";
              const useAlt = f.alternateRipple && s.state.ripples.includes(f.alternateRipple);
              const txt = (useAlt && f.alternateFate) ? f.alternateFate : f.defaultFate;
              return `
                <button type="button" data-star-id="${star.id}" style="width:100%;display:flex;gap:11px;padding:11px 0;background:none;border:none;border-bottom:1px solid rgba(255,255,255,0.08);text-align:left;cursor:pointer;color:var(--ivory);">
                  <img src="${imgUrl(star.portrait)}" style="width:46px;height:46px;border-radius:8px;object-fit:cover;flex-shrink:0;" alt="">
                  <div style="flex:1;">
                    <div class="display-font" style="font-size:15px;">${escHtml(t(star.name, s.lang))} <span style="font-size:11px;color:var(--chrome-muted);font-weight:400;">· ${escHtml(t(star.epithet, s.lang))}</span></div>
                    <div class="prose-text compact" style="color:var(--chrome-text);margin-top:3px;">${escHtml(t(txt, s.lang))}</div>
                  </div>
                </button>`;
            }).join("")}
          </div>

          <button type="button" class="ghost-btn" data-action="shareEnding" style="width:100%;color:var(--gold);border-color:rgba(240,196,107,0.4);">
            ${icon("share", 14)} ${uiStr("Share Ending & Web Play Link", "分享你的结局与网页游玩链接", s.lang)}
          </button>

          <div style="display:flex;gap:8px;">
            <button type="button" class="seal-btn full" data-action="toHub" style="justify-content:center;">${uiStr("Return to Saga Hub", "返回命运总览", s.lang)}</button>
            <button type="button" class="ghost-btn" data-action="replayOp">${uiStr("Replay OP", "重温片头", s.lang)}</button>
          </div>
        </div>
      </div>`;
  }

  // ---- 9. MODAL SHEETS (Star Bio, Roster, Gloss, Dialogue Log, Sound, Field Guide!) ----
  _renderModal() {
    const s = this.session;
    if (!s.modal) {
      this.modalRoot.classList.remove("active");
      this.modalRoot.innerHTML = "";
      return;
    }
    this.modalRoot.classList.add("active");

    let title = "";
    let bodyHtml = "";

    if (s.modal.type === "starBio") {
      const star = s.modal.payload;
      const vKey = `v_star_${star.id}`;
      const hasVoice = s.audio.hasVoice(vKey, s.lang);
      const speaking = s.audio.isSpeaking && s.audio.currentVoiceBaseKey === vKey;
      title = uiStr("Hero Chronicle", "人物小传", s.lang);
      bodyHtml = `
        <div style="display:flex;gap:14px;align-items:center;">
          <img src="${imgUrl(star.portrait)}" style="width:94px;height:110px;border-radius:10px;object-fit:cover;border:1.5px solid var(--gold);" alt="">
          <div style="flex:1;">
            <div style="font-size:10px;font-weight:700;letter-spacing:1.1px;color:var(--bronze);">${escHtml(t(star.starName, s.lang))}</div>
            <div class="display-font" style="font-size:22px;margin:2px 0;">${escHtml(t(star.name, s.lang))}</div>
            <div style="font-size:12.5px;color:var(--gold);">${escHtml(t(star.epithet, s.lang))} · ${escHtml(t(star.faction, s.lang))}</div>
          </div>
        </div>
        <div class="prose-text">${escHtml(t(star.bio, s.lang))}</div>
        <div class="song-glass" style="padding:13px;display:flex;align-items:center;gap:10px;">
          <div class="prose-text compact" style="font-style:italic;flex:1;">“${escHtml(t(star.quote, s.lang))}”</div>
          ${hasVoice ? `<button type="button" class="seal-btn compact" data-replay-voice="${vKey}">${speaking ? icon("wave", 14) : icon("speaker", 13)} ${uiStr("Hear", "试听", s.lang)}</button>` : ""}
        </div>`;
    } else if (s.modal.type === "gloss") {
      const g = s.modal.payload;
      title = uiStr("Historical Note", "历史典故", s.lang);
      bodyHtml = `
        <div style="font-size:11px;font-weight:700;letter-spacing:1.2px;color:var(--gold);">${escHtml(g.hanzi || "")} ${g.pinyin ? `· ${escHtml(g.pinyin)}` : ""}</div>
        <div class="display-font" style="font-size:22px;">${escHtml(t(g.term, s.lang))}</div>
        <div class="prose-text">${escHtml(t(g.summary, s.lang))}</div>`;
    } else if (s.modal.type === "guide") {
      title = uiStr("Field Guide · Symbols & Rules", "图鉴 · 玩法与符号说明", s.lang);
      const mapSymbols = [
        ["crown", "var(--gold)", uiStr("Objective Node", "战略要地", s.lang), uiStr("Hold until turn limit, or capture to win immediately.", "坚守至回合结束，或攻占即可取胜。", s.lang)],
        ["shield", "var(--celadon)", uiStr("High Ground / Guard", "高台据守 / 铁壁", s.lang), uiStr("Defenders on towers/walls take -1 damage. Blue badge shows Boss Iron Guard.", "望楼城墙减伤 -1；敌将青盾为铁壁层数。", s.lang)],
        ["cross", "var(--jade-glow)", uiStr("Supply Camp", "粮营休整", s.lang), uiStr("Allies resting or moving here recover +1 strength pip.", "我方小队进驻或回合初恢复 +1 兵力。", s.lang)],
        ["flame", "#FF9354", uiStr("Burning Tile", "烈焰火障", s.lang), uiStr("Enemies standing in fire lose -1 HP every turn and try to detour.", "敌军滞留火区每回合灼伤 -1，且会绕行。", s.lang)],
        ["alert", "var(--vermilion)", uiStr("Reinforcements", "敌军增援预警", s.lang), uiStr("Dashed red ring telegraphs enemy squads arriving next turn.", "红色虚线预告下回合敌军增援落点。", s.lang)],
        ["crossedSwords", "var(--gold)", uiStr("Flanking Pincer", "双队夹击", s.lang), uiStr("Attack with a second ally adjacent to deal +1 dmg and shatter Boss Iron Guard.", "两支我军相邻夹击可加伤并瞬间击碎铁壁。", s.lang)],
      ];
      bodyHtml = `
        <div class="guide-section-title">${uiStr("WAR BATTLE MAP SYMBOLS", "军阵合战 · 地图与地形符号", s.lang)}</div>
        <div class="guide-grid">
          ${mapSymbols.map(([ic, col, nm, desc]) => `
            <div class="guide-item">
              <div class="guide-icon-box" style="color:${col};">${icon(ic, 16)}</div>
              <div style="min-width:0;">
                <div class="guide-item-title">${escHtml(nm)}</div>
                <div class="guide-item-desc">${escHtml(desc)}</div>
              </div>
            </div>`).join("")}
        </div>

        <div class="guide-section-title">${uiStr("36 STRATAGEMS & UNITE ATTACKS", "三十六计与合击奇谋", s.lang)}</div>
        <div class="song-glass" style="padding:12px;display:flex;flex-direction:column;gap:8px;font-size:12px;color:var(--soft-ivory);line-height:1.6;">
          <div><strong style="color:var(--gold);">${icon("flame", 12)} ${uiStr("36 Stratagems:", "三十六计：", s.lang)}</strong> ${uiStr("Reshapes the starting battlefield (burns flanks, deploys behind lines, or lures captains off cover) plus grants one tactical battle command.", "开局即改写战场局势（火封东翼、暗渡敌后、诱离高台或缩短守阵回合），战中还可施放一次奇谋破局。", s.lang)}</div>
          <div><strong style="color:var(--jade-glow);">${icon("camp", 12)} ${uiStr("Campfire Bonds & Unite:", "篝火夜话与合击：", s.lang)}</strong> ${uiStr("Visit Frost-Sand Fortress between chapters to unlock powerful Unite Stratagems that shatter all Boss Shields at once.", "在霜洲水寨与同伴夜话可解锁强力合击奇谋（瞬间崩碎全图敌帅铁壁）与随阵副将技能。", s.lang)}</div>
        </div>

        <div class="guide-section-title">${uiStr("1v1 DUEL · STANCE TRIANGLE & HINT COST", "一骑讨 · 招式克制与洞察代价", s.lang)}</div>
        <div class="song-glass" style="padding:12px;display:flex;flex-direction:column;gap:7px;font-size:12px;color:var(--soft-ivory);line-height:1.6;">
          <div><strong style="color:var(--gold);">${uiStr("Attack (攻) › Wild Blow (绝) › Defend (守) › Attack (攻)", "猛攻（攻）克 绝杀（绝） · 绝杀（绝）破 格挡（守） · 格挡（守）反 猛攻（攻）", s.lang)}</strong></div>
          <div>${icon("bolt", 12)} ${uiStr("Clean reads fill Spirit Momentum (3 pips) to unleash your Signature or Bonded Finisher.", "识破对手言辞破绽可蓄满 3 格气势，施放专属绝技或羁绊合击必杀。", s.lang)}</div>
          <div>${icon("eye", 12)} ${uiStr("From Chapter II onward, revealing a stance tell costs 1 Momentum (or 1 Spirit if Momentum is empty).", "第二章起，洞察对手招式破绽需消耗 1 点气势（气势为空时消耗 1 点战意）。", s.lang)}</div>
        </div>

        <div class="guide-section-title">${uiStr("STORY TEXT HIGHLIGHTS", "剧情交互标记", s.lang)}</div>
        <div class="song-glass" style="padding:12px;font-size:12px;color:var(--soft-ivory);line-height:1.7;">
          <div><span style="color:var(--celadon);text-decoration:underline dotted;">${uiStr("Celadon Underline", "天青色虚线", s.lang)}</span> — ${uiStr("Tap any hero name (or portrait) to view their biography & voice.", "轻触任意人名或头像，查看人物生平并试听配音。", s.lang)}</div>
          <div><span style="color:var(--gold);text-decoration:underline dotted;">${uiStr("Gold Underline", "鎏金色虚线", s.lang)}</span> — ${uiStr("Tap historical terms for Five Dynasties background notes.", "轻触历史名词，查看五代十国典故背景。", s.lang)}</div>
        </div>`;
    } else if (s.modal.type === "roster") {
      title = uiStr(`Chronicle of Heroes (${s.state.recruitedStarIds.length}/${s.data.stars.length})`, `群英谱（${s.state.recruitedStarIds.length}/${s.data.stars.length}）`, s.lang);
      bodyHtml = `
        <div style="font-size:12.5px;color:var(--chrome-muted);">${uiStr("Tap any portrait to read their story and hear their AI voice.", "轻触任意头像查看人物生平与专属 AI 配音。", s.lang)}</div>
        <div class="roster-grid">
          ${s.data.stars.map(st => {
            const met = s.state.recruitedStarIds.includes(st.id) || s.state.freeChronicleUnlocked;
            return `
              <button type="button" class="roster-tile song-glass ${met ? "" : "locked"}" data-star-id="${st.id}">
                <img src="${imgUrl(st.portrait)}" alt="${escHtml(t(st.name, s.lang))}">
                <div class="roster-tile-name">${escHtml(t(st.name, s.lang))}</div>
                <div class="roster-tile-ep">${escHtml(t(st.epithet, s.lang))}</div>
              </button>`;
          }).join("")}
        </div>`;
    } else if (s.modal.type === "log") {
      title = uiStr("Dialogue Log", "对话回顾", s.lang);
      bodyHtml = s.dialogueHistory.length === 0
        ? `<div class="prose-text compact" style="text-align:center;color:var(--chrome-muted);padding:24px 0;">${uiStr("No recent dialogue recorded yet.", "暂未记录近期对话。", s.lang)}</div>`
        : [...s.dialogueHistory].reverse().map(e => {
            const hasV = e.voiceKey && s.audio.hasVoice(e.voiceKey, s.lang);
            const sp = hasV && s.audio.isSpeaking && s.audio.currentVoiceBaseKey === e.voiceKey;
            return `
              <div style="display:flex;gap:11px;padding-bottom:12px;border-bottom:1px solid rgba(255,255,255,0.08);">
                ${e.speakerPortrait ? `<button type="button" class="portrait-btn" data-portrait="${e.speakerPortrait}"><img src="${imgUrl(e.speakerPortrait)}" style="width:42px;height:42px;border-radius:8px;object-fit:cover;" alt=""></button>` : ""}
                <div style="flex:1;min-width:0;">
                  <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px;">
                    <strong style="font-size:14px;color:var(--gold);">${escHtml(t(e.speakerName, s.lang))}</strong>
                    ${e.locationTag ? `<span style="font-size:10px;color:var(--chrome-muted);">${escHtml(t(e.locationTag, s.lang))}</span>` : ""}
                    ${hasV ? `<button type="button" class="voice-btn ${sp ? "speaking" : ""}" data-replay-voice="${e.voiceKey}">${sp ? icon("wave", 14) : icon("speaker", 13)}</button>` : ""}
                  </div>
                  <div class="prose-text compact" style="color:var(--soft-ivory);">${s.renderRichTextHtml(e.text)}</div>
                </div>
              </div>`;
          }).join("");
    } else if (s.modal.type === "sound") {
      title = uiStr("Sound, Voices & Settings", "雅乐、配音与设置", s.lang);
      bodyHtml = `
        <div class="song-glass elevated" style="padding:15px;display:flex;flex-direction:column;gap:13px;">
          <div style="font-size:10px;font-weight:700;letter-spacing:1.3px;color:var(--chrome-muted);">${uiStr("SOUND & VOICE SETTINGS", "音效与配音设置", s.lang)}</div>

          <div class="setting-row">
            <span style="font-size:14px;font-weight:600;display:inline-flex;align-items:center;gap:7px;">${icon("music", 15)} ${uiStr("Background Music", "背景音乐", s.lang)}</span>
            <button type="button" class="toggle-switch ${s.audio.isMusicEnabled ? "on" : ""}" data-action="toggleMusic" aria-label="Toggle Background Music"></button>
          </div>

          <div class="setting-row">
            <span style="font-size:14px;font-weight:600;display:inline-flex;align-items:center;gap:7px;">${icon("mic", 15)} ${uiStr("Character & Narrator Voices", "旁白与角色 AI 配音", s.lang)}</span>
            <button type="button" class="toggle-switch ${s.audio.isVoiceEnabled ? "on" : ""}" data-action="toggleVoice" aria-label="Toggle Voices"></button>
          </div>

          <div>
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
              <span style="font-size:13.5px;font-weight:600;">${uiStr("Voice Speed", "配音语速", s.lang)} <strong style="color:var(--gold);">${s.audio.voicePlaybackRate}×</strong></span>
              <button type="button" class="util-link" data-replay-voice="v_node_lin_intro" style="color:var(--gold);font-weight:700;">${icon("play", 11)} ${uiStr("Test Narrator + Voice", "试听旁白与配音", s.lang)}</button>
            </div>
            <div class="speed-pills">
              ${VOICE_SPEED_PRESETS.map(r => `<button type="button" class="speed-pill ${Math.abs(s.audio.voicePlaybackRate - r) < 0.03 ? "active" : ""}" data-voice-rate="${r}">${r}×</button>`).join("")}
            </div>
          </div>

          <div class="prose-text compact" style="color:var(--chrome-muted);">
            ${uiStr("Dedicated Narrator + distinct EN & 中文 voices for all 23 heroes & legends. Music ducks smoothly when anyone speaks.", "专属旁白配音 + 全 23 位主角与群英中英双语 AI 声线，开口时背景乐自动轻柔退让。", s.lang)}
          </div>
        </div>

        <div class="song-glass" style="padding:14px;display:flex;flex-direction:column;gap:9px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span class="beta-chip" style="font-size:10px;padding:2.5px 7px;">${uiStr("BETA · PREVIEW BUILD", "测试版 · 持续打磨中", s.lang)}</span>
            <span style="font-size:11px;color:var(--chrome-muted);">v0.9</span>
          </div>
          <div class="prose-text compact" style="color:var(--chrome-text);">
            ${uiStr("This is an active beta preview — story pacing, visuals, voices & combat balance are still evolving.", "当前为抢先测试版，剧情节奏、美术表现、配音与战棋平衡仍在持续迭代优化中。", s.lang)}
          </div>
          <button type="button" class="ghost-btn" data-action="share" style="width:100%;color:var(--gold);border-color:rgba(240,196,107,0.4);">
            ${icon("share", 14)} ${uiStr("Share Play Link with Friends", "分享游玩链接给好友", s.lang)}
          </button>
        </div>

        <div style="font-size:10.5px;font-weight:700;letter-spacing:1.2px;color:var(--chrome-muted);">${uiStr("SOUNDTRACK SUITE · TAP TO AUDITION", "三星乐章 · 轻触曲目试听", s.lang)}</div>
        <div class="song-glass" style="padding:4px 12px;">
          ${SOUNDTRACK_CATALOG.map(tr => {
            const active = s.audio.currentTrackName === tr.id;
            return `
              <button type="button" data-audition-track="${tr.id}" style="width:100%;display:flex;align-items:center;gap:10px;padding:11px 0;background:none;border:none;border-bottom:1px solid rgba(255,255,255,0.08);text-align:left;cursor:pointer;color:var(--ivory);">
                <span style="color:${active ? "var(--gold)" : "var(--chrome-muted)"};">${active ? icon("wave", 14) : icon("play", 12)}</span>
                <div style="flex:1;">
                  <div class="display-font" style="font-size:14px;color:${active ? "var(--gold)" : "var(--ivory)"};">${escHtml(t(tr.title, s.lang))}</div>
                  <div style="font-size:10.5px;color:var(--chrome-muted);margin-top:2px;">${escHtml(t(tr.instruments, s.lang))}</div>
                </div>
              </button>`;
          }).join("")}
        </div>`;
    }

    this.modalRoot.innerHTML = `
      <div class="sheet-backdrop" data-action="closeModalBackdrop">
        <div class="sheet-panel">
          <div class="sheet-header">
            <span class="sheet-title">${escHtml(title)}</span>
            <button type="button" class="sheet-done" data-action="closeModal">${uiStr("Done", "完成", s.lang)}</button>
          </div>
          <div class="sheet-body">${bodyHtml}</div>
        </div>
      </div>`;
  }

  // ---- UNIFIED CLICK DELEGATION ----
  _bindGlobalDelegation() {
    document.addEventListener("click", (e) => {
      this.session.audio.unlockFromGesture();
      const s = this.session;

      const starLink = e.target.closest("[data-star-id]");
      if (starLink) {
        e.stopPropagation();
        s.openStarBio(starLink.getAttribute("data-star-id"));
        return;
      }
      const glossLink = e.target.closest("[data-gloss-id]");
      if (glossLink) {
        e.stopPropagation();
        s.openGloss(glossLink.getAttribute("data-gloss-id"));
        return;
      }
      const portraitBtn = e.target.closest("[data-portrait]");
      if (portraitBtn) {
        e.stopPropagation();
        s.openStarBioByPortrait(portraitBtn.getAttribute("data-portrait"));
        return;
      }
      const replayBtn = e.target.closest("[data-replay-voice]");
      if (replayBtn) {
        e.stopPropagation();
        s.audio.playVoice(replayBtn.getAttribute("data-replay-voice"), s.lang, { force: true });
        return;
      }
      const chTab = e.target.closest("[data-select-chapter]");
      if (chTab) { s.selectChapter(chTab.getAttribute("data-select-chapter")); return; }

      const chHub = e.target.closest("[data-select-chapter-hub]");
      if (chHub) {
        s.selectChapter(chHub.getAttribute("data-select-chapter-hub"));
        s.returnToHub();
        return;
      }
      const heroBtn = e.target.closest("[data-enter-hero]");
      if (heroBtn) {
        s.enterHeroChapter(heroBtn.getAttribute("data-enter-hero"), heroBtn.getAttribute("data-chapter-id"));
        return;
      }
      const choiceBtn = e.target.closest("[data-choice-idx]");
      if (choiceBtn && s.screen.type === "story") {
        const node = s.currentNode(s.screen.chapterId, s.screen.heroId);
        const choice = node?.choices?.[Number(choiceBtn.getAttribute("data-choice-idx"))];
        if (choice) {
          s.audio.playSFX("sfx_ui_tap");
          s.advanceStory(s.screen.chapterId, s.screen.heroId, choice.nextNodeId, {
            setRipple: choice.setRipple,
            grantStarId: choice.grantStarId,
          });
        }
        return;
      }
      const hsBtn = e.target.closest("[data-hotspot-id]");
      if (hsBtn && s.screen.type === "story") {
        const node = s.currentNode(s.screen.chapterId, s.screen.heroId);
        const hs = (node?.hotspots || []).find(h => h.id === hsBtn.getAttribute("data-hotspot-id"));
        if (hs) s.inspectHotspot(hs);
        return;
      }
      const intrOpt = e.target.closest("[data-intrigue-opt]");
      if (intrOpt && s.screen.type === "story") {
        const node = s.currentNode(s.screen.chapterId, s.screen.heroId);
        const stage = (s.intrigueState.stageIndex === 1 && node.intrigue.secondStage) ? node.intrigue.secondStage : node.intrigue;
        const opt = stage.options[Number(intrOpt.getAttribute("data-intrigue-opt"))];
        if (opt?.isContradiction) {
          s.audio.stopVoice();
          s.audio.playSFX("sfx_brush_slash");
          s.audio.playSFX("sfx_star_chime");
          s.intrigueState.exposed = true;
          s.intrigueState.wrongFeedback = null;
        } else if (opt) {
          s.audio.playSFX("sfx_ui_tap");
          s.intrigueState.wrongFeedback = opt.wrongResponse;
        }
        s.onRender();
        return;
      }
      const pickStrat = e.target.closest("[data-pick-strat]");
      if (pickStrat && s.screen.type === "story") {
        const node = s.currentNode(s.screen.chapterId, s.screen.heroId);
        const strat = s.stratagemsById.get(pickStrat.getAttribute("data-pick-strat"));
        if (strat) s.chooseStratagem(s.screen.chapterId, s.screen.heroId, strat, node.nextNodeId);
        return;
      }
      const bNode = e.target.closest("[data-battle-node]");
      if (bNode && s.activeBattle) {
        const res = s.activeBattle.selectOrActOnNode(bNode.getAttribute("data-battle-node"));
        if (res.moves && res.moves.length) s.recentUnitMoves = res.moves;
        if (res.clashes && res.clashes.length) {
          s.audio.playSFX("sfx_sword_clash");
          s.pendingMapFeedback = res.feedback || [];
          s.clashQueue.push(...res.clashes);
          if (!s.activeClash) s.activeClash = s.clashQueue.shift();
        } else {
          if (res.feedback && res.feedback.length) s.triggerMapFeedback(res.feedback);
          s.audio.playSFX("sfx_ui_tap");
        }
        s.onRender();
        return;
      }
      const duelStance = e.target.closest("[data-duel-stance]");
      if (duelStance && s.activeDuel && !s.activeDuel.isFinished) {
        s.audio.stopVoice();
        s.audio.playSFX("sfx_sword_clash");
        s.duelSlashOverlay = s.activeDuel.choose(duelStance.getAttribute("data-duel-stance"));
        s.onRender();
        return;
      }
      const bondBtn = e.target.closest("[data-start-bond]");
      if (bondBtn) {
        const bond = s.data.firesideBonds.find(b => b.id === bondBtn.getAttribute("data-start-bond"));
        if (bond) s.startBond(bond);
        return;
      }
      const bondChoice = e.target.closest("[data-bond-choice]");
      if (bondChoice && s.activeBond) {
        s.audio.stopVoice({ silent: true });
        s.chosenBondReply = s.activeBond.choices[Number(bondChoice.getAttribute("data-bond-choice"))];
        s.audio.playSFX("sfx_ui_tap");
        s.onRender();
        return;
      }
      const perkBtn = e.target.closest("[data-select-perk]");
      if (perkBtn) { s.selectPerk(perkBtn.getAttribute("data-select-perk")); return; }

      const speedBtn = e.target.closest("[data-voice-rate]");
      if (speedBtn) {
        s.audio.setVoiceRate(parseFloat(speedBtn.getAttribute("data-voice-rate")));
        s.onRender();
        return;
      }
      const trackBtn = e.target.closest("[data-audition-track]");
      if (trackBtn) {
        const id = trackBtn.getAttribute("data-audition-track");
        const info = SOUNDTRACK_CATALOG.find(x => x.id === id);
        if (!s.audio.isMusicEnabled) s.audio.setMusicEnabled(true);
        s.audio.playMusic(id, { forceRestart: true, loops: info ? info.loops : true });
        s.onRender();
        return;
      }
      const opJump = e.target.closest("[data-op-jump]");
      if (opJump) {
        s.opState.index = Number(opJump.getAttribute("data-op-jump"));
        s.opState.manual = true;
        s.audio.playSFX("sfx_page_turn");
        s.onRender();
        return;
      }

      const actEl = e.target.closest("[data-action]");
      if (!actEl) return;
      const act = actEl.getAttribute("data-action");
      switch (act) {
        case "toggleLang": s.toggleLanguage(); break;
        case "finishOp": s.finishOpening(); break;
        case "replayOp": s.replayOpening(); break;
        case "opPrev":
          s.opState.index = Math.max(0, s.opState.index - 1);
          s.opState.manual = true;
          s.onRender();
          break;
        case "opNext":
          if (s.opState.index < OP_KEYFRAMES.length - 1) {
            s.opState.index += 1;
            s.opState.manual = true;
            s.onRender();
          } else {
            s.finishOpening();
          }
          break;
        case "toHub": s.returnToHub(); break;
        case "nextStep": s.hubNextStep.action(); break;
        case "openRoster": s.modal = { type: "roster" }; s.onRender(); break;
        case "openSound": s.modal = { type: "sound" }; s.onRender(); break;
        case "openLog": s.modal = { type: "log" }; s.onRender(); break;
        case "openGuide": s.audio.playSFX("sfx_ui_tap"); s.modal = { type: "guide" }; s.onRender(); break;
        case "closeModal": s.closeModal(); break;
        case "closeModalBackdrop":
          if (e.target === actEl) s.closeModal();
          break;
        case "share": s.shareGame(); break;
        case "shareEnding": s.shareGame(t(s.evaluateEarnedEnding().title, s.lang)); break;
        case "toggleUnlockAll": s.toggleFreeChronicleUnlock(); break;
        case "resetAll": s.resetAllProgress(); break;
        case "openHQ": s.openFortressHQ(null); break;
        case "openHQFromStory": s.openFortressHQ({ ...s.screen }); break;
        case "leaveHQ": s.leaveFortressHQ(); break;
        case "openEpilogue": s.openFinaleEpilogue(); break;
        case "enterConvergence": s.enterConvergence(actEl.getAttribute("data-chapter-id")); break;
        case "lockedConv":
          this.showToast({ text: uiStr("Complete all 3 hero paths first to unlock Convergence!", "请先完成本章三条路线，即可开启三星汇流！", s.lang) });
          break;
        case "advanceNext":
          if (s.screen.type === "story") {
            const node = s.currentNode(s.screen.chapterId, s.screen.heroId);
            s.audio.playSFX("sfx_page_turn");
            s.advanceStory(s.screen.chapterId, s.screen.heroId, node.nextNodeId);
          }
          break;
        case "completeHero":
          if (s.screen.type === "story") s.completeHeroChapter(s.screen.heroId, s.screen.chapterId);
          break;
        case "closeHotspot":
          s.activeHotspot = null;
          s.onRender();
          break;
        case "finishRitual":
          if (s.screen.type === "story") {
            const node = s.currentNode(s.screen.chapterId, s.screen.heroId);
            const ripple = this._ritualPerfect && node.ritualKind === "pourHotWine"
              ? "perfect_hot_wine"
              : node.ritualSuccessRipple;
            s.advanceStory(s.screen.chapterId, s.screen.heroId, node.nextNodeId, { setRipple: ripple });
          }
          break;
        case "intrigueNextStage":
          if (s.screen.type === "story") {
            const node = s.currentNode(s.screen.chapterId, s.screen.heroId);
            s.intrigueState.stageIndex = 1;
            s.intrigueState.exposed = false;
            s.intrigueState.wrongFeedback = null;
            s.audio.playVoice(`v_intr_${node.id}_1`, s.lang);
            s.onRender();
          }
          break;
        case "intrigueComplete":
          if (s.screen.type === "story") {
            const node = s.currentNode(s.screen.chapterId, s.screen.heroId);
            s.advanceStory(s.screen.chapterId, s.screen.heroId, node.nextNodeId, { setRipple: node.intrigue?.successRipple });
          }
          break;
        case "dismissStratPick": s.dismissStratagemPickCutIn(); break;
        case "useStratagem":
          if (s.activeBattle) {
            const stratRes = s.activeBattle.unleashStratagem();
            s.stratagemOverlay = stratRes;
            if (stratRes) {
              s.pendingMapFeedback = stratRes.feedback || [];
              s.audio.playSFX("sfx_fire_whoosh");
              s.audio.playSFX("sfx_brush_slash");
            }
            s.onRender();
          }
          break;
        case "useUnite":
          if (s.activeBattle) {
            const uRes = s.activeBattle.unleashUnite();
            s.uniteOverlay = uRes;
            if (uRes) {
              s.pendingMapFeedback = uRes.feedback || [];
              s.audio.playSFX("sfx_star_chime");
              s.audio.playSFX("sfx_brush_slash");
            }
            s.onRender();
          }
          break;
        case "endTurn":
          if (s.activeBattle) {
            const res = s.activeBattle.endPlayerTurn();
            if (res.moves && res.moves.length) s.recentUnitMoves = res.moves;
            if (res.clashes && res.clashes.length) {
              s.audio.playSFX("sfx_sword_clash");
              s.pendingMapFeedback = res.feedback || [];
              s.clashQueue.push(...res.clashes);
              if (!s.activeClash) s.activeClash = s.clashQueue.shift();
            } else if (res.feedback && res.feedback.length) {
              s.triggerMapFeedback(res.feedback);
            }
            s.onRender();
          }
          break;
        case "dismissClash":
          s.activeClash = s.clashQueue.shift() || null;
          if (!s.activeClash) s.flushPendingMapFeedback();
          s.onRender();
          break;
        case "dismissStratOverlay":
          s.stratagemOverlay = null;
          s.flushPendingMapFeedback();
          s.onRender();
          break;
        case "dismissUniteOverlay":
          s.uniteOverlay = null;
          s.flushPendingMapFeedback();
          s.onRender();
          break;
        case "finishBattle": s.finishCurrentBattle(); break;
        case "retryBattle": s.retryCurrentBattle(); break;
        case "revealDuelHint":
          if (s.activeDuel) {
            const res = s.activeDuel.spendForInstinctHint();
            if (res !== "unavailable") {
              s.audio.playSFX("sfx_ui_tap");
              s.onRender();
            }
          }
          break;
        case "duelFinisher":
          if (s.activeDuel) {
            s.audio.stopVoice();
            s.audio.playSFX("sfx_brush_slash");
            s.duelSlashOverlay = s.activeDuel.unleashFinisher();
            s.onRender();
          }
          break;
        case "dismissDuelSlash":
          s.duelSlashOverlay = null;
          if (s.activeDuel && !s.activeDuel.isFinished) {
            const rd = s.activeDuel.currentRound;
            s.recordDialogue({
              id: `duel_${rd.id}_${s.activeDuel.roundIndex}`,
              speakerName: s.activeDuel.spec.enemyName,
              portrait: s.activeDuel.spec.enemyPortrait,
              text: rd.enemyTaunt,
              voiceKey: `v_duel_${rd.id}`,
              locationTag: s.activeDuel.spec.title,
            });
            s.audio.playVoice(`v_duel_${rd.id}`, s.lang);
          }
          s.onRender();
          break;
        case "finishDuel": s.finishCurrentDuel(); break;
        case "retryDuel": s.retryCurrentDuel(); break;
        case "advanceConv":
          if (s.screen.type === "convergence") s.advanceConvergenceBeat(s.screen.chapterId);
          break;
        case "closeBond": s.activeBond = null; s.audio.stopVoice(); s.onRender(); break;
        case "advanceBond": s.advanceBondBeat(); break;
        case "sealBond":
          if (s.activeBond) s.completeFiresideBond(s.activeBond, s.chosenBondReply?.setRipple || null);
          break;
        case "toggleMusic": s.audio.setMusicEnabled(!s.audio.isMusicEnabled); s.onRender(); break;
        case "toggleVoice": s.audio.setVoiceEnabled(!s.audio.isVoiceEnabled); s.onRender(); break;
      }
    });
  }
}
