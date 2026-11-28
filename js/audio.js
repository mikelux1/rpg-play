// TIANMING: THREE STARS OF FROST — Web Audio Controller (BGM Auto-Ducking + 1.2x AI Narrator & Cast Voices)

export const SOUNDTRACK_CATALOG = [
  {
    id: "op_three_stars",
    title: { en: "OP · Three Stars of Frost (Opening Anthem)", zh: "片头曲 · 三星映霜" },
    instruments: { en: "136 BPM Dagu · Soaring Erhu · Blistering Pipa · Guzheng · Xiao", zh: "136 BPM 战鼓 · 激越二胡 · 疾风琵琶 · 古筝 · 洞箫" },
    mood: { en: "Soaring heroic Five Dynasties anthem synced beat-for-beat to the 8-keyframe opening storyboard.", zh: "燃情五代豪侠片头主题曲，与八幕开场分镜逐拍同步。" },
    loops: false,
  },
  {
    id: "theme_lin_cheng",
    title: { en: "I. Wind Over Clear-Frost Ferry (Lin Cheng)", zh: "一 · 清霜渡口风（林澄主题）" },
    instruments: { en: "Bright Xiao Flute · Guzheng · Warm Cello · Frontier Dagu", zh: "清朗洞箫 · 古筝 · 暖色大提琴 · 淮河小鼓" },
    mood: { en: "Sunlit river piers, steaming noodle stalls, and the fierce hope of youth before war reaches the shore.", zh: "淮水渡口的烟火晨雾，与战火将至前少年的炽热心气。" },
    loops: true,
  },
  {
    id: "theme_shen_qingzhao",
    title: { en: "II. Frost on the Imperial Wall (Shen Qingzhao)", zh: "二 · 汴梁雪城（沈清昭主题）" },
    instruments: { en: "Noble Erhu · Low Cello · Bronze Bianzhong Chimes · Winter Wind", zh: "清冷二胡 · 低音大提琴 · 编钟 · 朔风" },
    mood: { en: "Bittersweet honor atop Bianliang's snowbound ramparts—warm wine shared beneath impossible duty.", zh: "汴梁风雪城楼上的炽热誓愿与孤清铁甲。" },
    loops: true,
  },
  {
    id: "theme_gu_wuyan",
    title: { en: "III. Rain on Hangzhou Canals (Gu Wuyan)", zh: "三 · 临安雨巷（顾无言主题）" },
    instruments: { en: "Noir Pipa · Walking Guqin · Sultry Erhu · Canal Night Rain", zh: "夜色琵琶 · 游走古琴 · 烟雨二胡 · 运河夜雨" },
    mood: { en: "Amber lantern reflections on malachite water, dry mercenary wit, and secret princes in shadowed booths.", zh: "画舫暖灯映绿水，浪子冷眼观棋局，雨夜茶楼托重信。" },
    loops: true,
  },
  {
    id: "theme_war_battle",
    title: { en: "IV. Banner of the Crossing (War Battle)", zh: "四 · 铁血争渡（军阵合战）" },
    instruments: { en: "Bronze War Horns · Pounding Dagu · Racing Pipa · Heroic Erhu", zh: "号角 · 擂鼓 · 急弦琵琶 · 冲阵二胡" },
    mood: { en: "Relentless on-field army march driving node maneuvers, fire-ships, and bridge clashes.", zh: "激昂急促的军阵行军曲，助阵清霜渡桥与运河突围。" },
    loops: true,
  },
  {
    id: "theme_duel_1v1",
    title: { en: "V. Blade Reads Blade (1v1 Duel)", zh: "五 · 刃问人心（一骑讨）" },
    instruments: { en: "Standoff Dagu · Wood Clacks · Staccato Pipa · Slashing Erhu", zh: "对峙战鼓 · 急板梆子 · 断奏琵琶 · 利刃二胡" },
    mood: { en: "Razor-sharp 1v1 standoff percussion—read the spoken taunt, strike the opening.", zh: "一触即发的单挑律动，听言辨势，一招破敌。" },
    loops: true,
  },
  {
    id: "theme_convergence",
    title: { en: "VI. Three Stars in Frost (Convergence)", zh: "六 · 三星汇霜（汇流主题）" },
    instruments: { en: "Guzheng Waterfalls · Tender Xiao · Soaring Erhu · War Horns", zh: "古筝流水 · 温润洞箫 · 昂扬二胡 · 远方号角" },
    mood: { en: "Sweeping emotional reprise of the opening leitmotif as three fates meet in winter frost.", zh: "三线汇流清霜桥，片头主旋律化作绵长深沉的太平之愿。" },
    loops: true,
  },
  {
    id: "theme_fortress_hq",
    title: { en: "VII. Hearth of Frost-Sand Isle (Fortress HQ)", zh: "七 · 霜洲篝火夜话（水寨大本营）" },
    instruments: { en: "Warm Guzheng · Intimate Xiao · Gentle Pipa · Crackling Embers", zh: "温润古筝 · 孤清洞箫 · 轻拨琵琶 · 炉火余音" },
    mood: { en: "Quiet camaraderie beside driftwood braziers where former rivals trade noodles, tea, and oaths.", zh: "霜洲篝火旁，南北故人分食热面、论剑结义的片刻温情。" },
    loops: true,
  },
  {
    id: "theme_chenqiao_storm",
    title: { en: "VIII. Snowstorm at Chenqiao (Chapter III)", zh: "八 · 陈桥风雪夜（第三章暗潮）" },
    instruments: { en: "Bianzhong Tolls · Deep Cello Tremolo · Urgent Erhu · Blizzard", zh: "编钟丧鸣 · 低沉大提琴 · 急促二胡 · 朔风夜雪" },
    mood: { en: "Torches circling in midnight snow as a dynasty turns on a single breath.", zh: "三千火把环绕风雪大帐，江山易主悬于一线之间的暗涌。" },
    loops: true,
  },
  {
    id: "theme_boss_battle",
    title: { en: "IX. Shatter the Iron Chains (Grand Finale Battle)", zh: "九 · 焚舟断锁（终章大决战）" },
    instruments: { en: "Thundering Dagu · Brass Horns · Blazing Erhu · Full Ensemble", zh: "惊雷战鼓 · 齐鸣号角 · 炽烈二胡 · 全编终战" },
    mood: { en: "All three heroes united on the thawing Huai River against Gao Huai's chained armada.", zh: "三星齐聚解冻大江，破铁索、焚连舟、定太平的终章壮歌！" },
    loops: true,
  },
  {
    id: "theme_epilogue_peace",
    title: { en: "X. Spring Dawn Over the Huai (Grand Epilogue)", zh: "十 · 春晓归舟（终章尾声）" },
    instruments: { en: "Luminous Guzheng · Serene Xiao · Soaring Strings · Morning Bells", zh: "明朗古筝 · 悠远洞箫 · 暖色弦乐 · 晨钟余韵" },
    mood: { en: "Plum petals drifting over clear spring water—fifty years of ash turning at last to quiet dawn.", zh: "春水初生，梅瓣飘落清霜桥，五十年兵戈终化晨光。" },
    loops: true,
  },
  {
    id: "theme_victory_fanfare",
    title: { en: "XI. Banner of Triumph (Victory Fanfare)", zh: "十一 · 凯歌奏捷（战胜凯旋曲）" },
    instruments: { en: "Triumphant Brass · Dagu Roll · Sparkling Guzheng · Bright Dizi", zh: "凯旋号角 · 捷鼓 · 流光古筝 · 欢越竹笛" },
    mood: { en: "Classic celebratory battle victory fanfare greeting every hard-won clash and duel.", zh: "经典激昂的战后凯旋乐章，每一场军阵破敌与一骑讨获胜皆为你奏响！" },
    loops: false,
  },
];

export const VOICE_SPEED_PRESETS = [0.9, 1.0, 1.1, 1.2, 1.4, 1.5];
const AUDIO_VER = "9.0";

export class WebAudioController {
  constructor(voiceFiles = [], onChange = () => {}) {
    this.voiceSet = new Set(voiceFiles);
    this.onChange = onChange;

    this.isMusicEnabled = this._loadBool("tm_music_enabled", true);
    this.isVoiceEnabled = this._loadBool("tm_voice_enabled", true);
    this.voicePlaybackRate = this._loadFloat("tm_voice_rate", 1.2);
    this.currentTrackName = "theme_convergence";
    this.currentVoiceBaseKey = null;
    this.lastVoiceBaseKey = null;
    this.isSpeaking = false;
    this.unlocked = false;
    this._voiceToken = 0;
    this._musicToken = 0;

    this.musicEl = new Audio();
    this.musicEl.preload = "auto";
    this.voiceEl = new Audio();
    this.voiceEl.preload = "auto";

    this.voiceEl.addEventListener("ended", () => this._onVoiceDone());
    this.voiceEl.addEventListener("error", () => this._onVoiceDone());

    this._pendingMusic = null;
    this._pendingVoice = null;
  }

  _loadBool(key, def) {
    try {
      const v = localStorage.getItem(key);
      return v === null ? def : v === "true";
    } catch { return def; }
  }

  _loadFloat(key, def) {
    try {
      const v = parseFloat(localStorage.getItem(key));
      return Number.isFinite(v) && v >= 0.8 && v <= 1.6 ? v : def;
    } catch { return def; }
  }

  unlockFromGesture() {
    if (this.unlocked) return;
    this.unlocked = true;
    if (this._pendingMusic && this.isMusicEnabled) {
      const { track, loops } = this._pendingMusic;
      this._pendingMusic = null;
      this.playMusic(track, { forceRestart: false, loops });
    }
    if (this._pendingVoice && this.isVoiceEnabled) {
      const { baseKey, lang } = this._pendingVoice;
      this._pendingVoice = null;
      this.playVoice(baseKey, lang);
    }
  }

  get currentTrackInfo() {
    return SOUNDTRACK_CATALOG.find(t => t.id === this.currentTrackName) || SOUNDTRACK_CATALOG[6];
  }

  get effectiveMusicVolume() {
    if (!this.isMusicEnabled) return 0;
    return this.isSpeaking ? 0.13 : 0.44;
  }

  setMusicEnabled(enabled) {
    this.isMusicEnabled = !!enabled;
    try { localStorage.setItem("tm_music_enabled", String(this.isMusicEnabled)); } catch {}
    if (this.isMusicEnabled) {
      this.musicEl.volume = this.effectiveMusicVolume;
      if (this.musicEl.paused && this.currentTrackName) {
        this.playMusic(this.currentTrackName, { forceRestart: false, loops: this.currentTrackInfo.loops });
      }
    } else {
      this.musicEl.volume = 0;
      this.musicEl.pause();
    }
    this.onChange();
  }

  setVoiceEnabled(enabled) {
    this.isVoiceEnabled = !!enabled;
    try { localStorage.setItem("tm_voice_enabled", String(this.isVoiceEnabled)); } catch {}
    if (!this.isVoiceEnabled) this.stopVoice();
    this.onChange();
  }

  setVoiceRate(rate) {
    this.voicePlaybackRate = rate;
    try { localStorage.setItem("tm_voice_rate", String(rate)); } catch {}
    this.voiceEl.playbackRate = rate;
    if ("preservesPitch" in this.voiceEl) this.voiceEl.preservesPitch = true;
    this.onChange();
  }

  playMusic(trackName, { forceRestart = false, loops = true } = {}) {
    if (!trackName) return;
    const sameTrack = this.currentTrackName === trackName && this.musicEl.src.includes(`/${trackName}.m4a`);
    this.currentTrackName = trackName;
    if (!this.isMusicEnabled) {
      this.onChange();
      return;
    }
    if (sameTrack && !forceRestart && !this.musicEl.paused) {
      this.musicEl.volume = this.effectiveMusicVolume;
      return;
    }
    this.musicEl.loop = loops;
    const myMusicToken = ++this._musicToken;
    if (!sameTrack || forceRestart) {
      this.musicEl.src = `./assets/audio/music/${trackName}.m4a?v=${AUDIO_VER}`;
      this.musicEl.currentTime = 0;
    }
    this.musicEl.volume = this.effectiveMusicVolume;
    const p = this.musicEl.play();
    if (p && p.catch) {
      p.catch(() => {
        if (myMusicToken === this._musicToken) {
          this._pendingMusic = { track: trackName, loops };
        }
      });
    }
    this.onChange();
  }

  setMusicPaused(paused) {
    if (paused) this.musicEl.pause();
    else if (this.isMusicEnabled) this.musicEl.play().catch(() => {});
  }

  seekMusic(sec) {
    try { this.musicEl.currentTime = sec; } catch {}
  }

  playSFX(sfxName) {
    if (!sfxName) return;
    const el = new Audio(`./assets/audio/music/${sfxName}.m4a?v=${AUDIO_VER}`);
    el.volume = 0.55;
    el.play().catch(() => {});
  }

  hasVoice(baseKey, lang) {
    return this.voiceSet.has(`${baseKey}_${lang}`);
  }

  playVoice(baseKey, lang, { force = false } = {}) {
    // Always invalidate & halt any previous page's in-flight voice immediately!
    this.stopVoice({ silent: true });
    if (!baseKey) return;
    if (!this.isVoiceEnabled && !force) return;
    const key = `${baseKey}_${lang}`;
    if (!this.voiceSet.has(key)) return;

    const myToken = ++this._voiceToken;
    this.lastVoiceBaseKey = baseKey;
    this.currentVoiceBaseKey = baseKey;
    this.isSpeaking = true;
    this.musicEl.volume = this.effectiveMusicVolume;

    this.voiceEl.src = `./assets/audio/voices/${key}.m4a?v=${AUDIO_VER}`;
    this.voiceEl.playbackRate = this.voicePlaybackRate;
    if ("preservesPitch" in this.voiceEl) this.voiceEl.preservesPitch = true;
    this.voiceEl.volume = 0.96;

    const p = this.voiceEl.play();
    if (p && p.then) {
      p.then(() => {
        // If the user navigated to a new page while audio was buffering, kill it immediately!
        if (myToken !== this._voiceToken) {
          try { this.voiceEl.pause(); } catch {}
        }
      }).catch(() => {
        if (myToken !== this._voiceToken) return;
        this.isSpeaking = false;
        this.musicEl.volume = this.effectiveMusicVolume;
        this._pendingVoice = { baseKey, lang };
        this.onChange();
      });
    }
    this.onChange();
  }

  stopVoice({ silent = false } = {}) {
    this._voiceToken += 1;
    this._pendingVoice = null;
    try {
      this.voiceEl.pause();
      this.voiceEl.removeAttribute("src");
      this.voiceEl.load();
    } catch {}
    this.isSpeaking = false;
    this.currentVoiceBaseKey = null;
    this.musicEl.volume = this.effectiveMusicVolume;
    if (!silent) this.onChange();
  }

  _onVoiceDone() {
    if (!this.isSpeaking && !this.currentVoiceBaseKey) return;
    this.isSpeaking = false;
    this.currentVoiceBaseKey = null;
    this.musicEl.volume = this.effectiveMusicVolume;
    this.onChange();
  }
}
