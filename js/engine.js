// TIANMING: THREE STARS OF FROST — Complete 4-Chapter Web Game Engine
// Faithful port of GameSession.swift, WarBattleEngine.swift, and ClassicDuelEngine.swift
import { trackEvent } from "./analytics.js?v=9.0";

export const WEB_PLAY_URL = "https://mikelux1.github.io/rpg-play/";
const SAVE_KEY = "tianming_web_save_v6";

export function t(loc, lang) {
  if (!loc) return "";
  if (typeof loc === "string") return loc;
  return loc[lang] || loc.en || loc.zh || "";
}

export function uiStr(en, zh, lang) {
  return lang === "zh" ? zh : en;
}

export function stripGlossTokens(str) {
  return (str || "").replace(/\[\[([a-z0-9_]+)\|([^\]]+)\]\]/g, "$2");
}

export function escHtml(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ============================================================================
// WAR BATTLE ENGINE (Exact Parity with WarBattleEngine.swift)
// ============================================================================
export class WarBattleState {
  constructor(spec, stratagem, uniteStratagem, activePerk, activeRipples) {
    this.spec = spec;
    this.stratagem = stratagem;
    this.uniteStratagem = uniteStratagem;
    this.activePerk = activePerk;
    this.activeRipples = new Set(activeRipples || []);
    this.turn = 1;
    this.effectiveTurnLimit = spec.turnLimit;
    this.outcome = "ongoing"; // ongoing | victory | defeat
    this.stratagemUsed = false;
    this.uniteUsed = false;
    this.turnOneAmbushNoCounter = false;
    this.burningNodeIds = new Set();
    this.spawnedReinforcementIds = new Set();
    this.turnBannerAlert = null;
    this.openingShiftBanner = null;
    this.lastFeedbackBurst = [];
    this.statusBanner = { ...(spec.objectiveBanner || spec.subtitle) };

    // Build bidirectional adjacency map from spec.edges ([a, b] pairs)
    this.adj = new Map(spec.nodes.map(n => [n.id, []]));
    for (const edge of (spec.edges || [])) {
      const a = Array.isArray(edge) ? edge[0] : edge.from;
      const b = Array.isArray(edge) ? edge[1] : edge.to;
      if (this.adj.has(a) && !this.adj.get(a).includes(b)) this.adj.get(a).push(b);
      if (this.adj.has(b) && !this.adj.get(b).includes(a)) this.adj.get(b).push(a);
    }

    // Clone units + apply Sub-Officer Perks
    this.units = spec.units.map(u => {
      const copy = {
        ...u,
        nodeId: u.startNodeId,
        maxStrength: u.strength,
        bossShield: u.bossShield || 0,
        maxBossShield: u.bossShield || 0,
        acted: false,
      };
      if (copy.side === "ally" && activePerk) {
        if (activePerk.kind === "iron_wall" && (copy.role === "commander" || copy.role === "vanguard")) {
          copy.strength += 1;
          copy.maxStrength += 1;
        }
        if (activePerk.kind === "vanguard_rally" && (copy.id.includes("_lin") || copy.role === "vanguard")) {
          copy.strength += 1;
          copy.maxStrength += 1;
        }
      }
      if (copy.side === "enemy" && activePerk?.kind === "pipa_weaken" && copy.bossShield > 0) {
        copy.bossShield = Math.max(0, copy.bossShield - 1);
      }
      return copy;
    });

    this._applyPreBattleStratagemShift();
    this.selectedUnitId = this.firstAvailableAllyId();
  }

  _applyPreBattleStratagemShift() {
    const strat = this.stratagem;
    if (!strat) return;
    const burst = [];
    const eff = strat.effectKind;
    const highTerrains = new Set(["watchtower", "fort", "wall", "bastion"]);
    const openNodes = () => this.spec.nodes.filter(n => !this.unitAt(n.id));
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const pushFb = (nodeId, en, zh, kind, iconName = "") => burst.push({ id: `${Date.now()}_${Math.random()}`, nodeId, label: { en, zh }, kind, icon: iconName });

    if (eff === "fire_marsh") {
      let targets = this.spec.nodes.filter(n => n.terrain === "marsh");
      if (!targets.length) targets = this.spec.nodes.filter(n => ["oil", "bridge"].includes(n.terrain));
      for (const n of targets) {
        this.burningNodeIds.add(n.id);
        pushFb(n.id, "ABLAZE", "烈焰封翼", "fire", "flame");
        const e = this.unitAt(n.id);
        if (e && e.side === "enemy" && e.strength > 1) {
          e.strength -= 1;
          pushFb(n.id, "-1", "-1", "damage");
        }
      }
    } else if (eff === "fire_barge") {
      let targets = this.spec.nodes.filter(n => ["chain", "oil"].includes(n.terrain));
      if (!targets.length) targets = this.spec.nodes.filter(n => ["bridge", "marsh"].includes(n.terrain)).slice(0, 1);
      for (const n of targets) {
        this.burningNodeIds.add(n.id);
        pushFb(n.id, "ABLAZE", "火舫焚锁", "fire", "flame");
        const e = this.unitAt(n.id);
        if (e && e.side === "enemy" && e.strength > 1) {
          e.strength -= 1;
          pushFb(n.id, "-1", "-1", "damage");
        }
      }
    } else if (eff === "beacon_ambush") {
      const targets = this.spec.nodes.filter(n => ["oil", "marsh"].includes(n.terrain));
      for (const n of targets) {
        this.burningNodeIds.add(n.id);
        pushFb(n.id, "ABLAZE", "火油封道", "fire", "flame");
        const e = this.unitAt(n.id);
        if (e && e.side === "enemy" && e.strength > 1) {
          e.strength -= 1;
          pushFb(n.id, "-1", "-1", "damage");
        }
      }
    } else if (eff === "mist_flank") {
      this.turnOneAmbushNoCounter = true;
      const opens = openNodes();
      const ally = this.livingAllies().find(u => u.nodeId !== this.spec.objectiveNodeId && ["vanguard", "raider"].includes(u.role));
      if (opens[0] && ally) {
        ally.nodeId = opens[0].id;
        pushFb(opens[0].id, "MIST FLANK", "芦雾奇兵", "tactic", "bolt");
      }
      const lead = this.livingAllies()[0];
      if (lead) pushFb(lead.nodeId, "0 COUNTER T1", "首回免反击", "tactic", "bolt");
    } else if (eff === "secret_chain") {
      const opens = openNodes();
      const obj = this.node(this.spec.objectiveNodeId);
      const behind = obj && opens.length ? [...opens].sort((a, b) => dist(a, obj) - dist(b, obj))[0] : opens[0];
      const infil = this.livingAllies().find(u => u.role === "vanguard")
        || this.livingAllies().find(u => u.nodeId !== this.spec.objectiveNodeId);
      if (behind && infil) {
        infil.nodeId = behind.id;
        pushFb(behind.id, "BEHIND LINES", "暗渡敌后", "tactic", "sword");
      }
      const guard = this.livingEnemies().find(e => !e.maxBossShield && e.role !== "commander" && e.strength > 1);
      if (guard) {
        guard.strength -= 1;
        pushFb(guard.nodeId, "-1", "-1", "damage");
      }
    } else if (eff === "river_pincer") {
      this.turnOneAmbushNoCounter = true;
      const opens = openNodes();
      const obj = this.node(this.spec.objectiveNodeId);
      const rear = obj && opens.length ? [...opens].sort((a, b) => dist(a, obj) - dist(b, obj))[0] : opens[0];
      const flanker = this.livingAllies().find(u => u.nodeId !== this.spec.objectiveNodeId && ["raider", "vanguard"].includes(u.role));
      if (rear && flanker) {
        flanker.nodeId = rear.id;
        pushFb(rear.id, "PINCER FLANK", "奇兵抄后", "tactic", "bolt");
      }
      const lead = this.livingAllies()[0];
      if (lead) pushFb(lead.nodeId, "0 COUNTER T1", "首回免反击", "tactic", "bolt");
    } else if (eff === "bluff_stall") {
      const opens = openNodes();
      const lowOpen = opens.find(n => !highTerrains.has(n.terrain)) || opens[0];
      const highEnemy = this.livingEnemies().find(e => !e.maxBossShield && e.role !== "commander" && highTerrains.has(this.node(e.nodeId)?.terrain || ""));
      if (lowOpen && highEnemy) {
        const oldId = highEnemy.nodeId;
        highEnemy.nodeId = lowOpen.id;
        pushFb(oldId, "LEFT COVER", "弃守高台", "tactic", "arrowDown");
        pushFb(lowOpen.id, "LURED!", "中计孤进", "tactic", "arrowDown");
      }
      if (this.spec.objectiveMode === "hold") {
        this.effectiveTurnLimit = Math.max(2, this.spec.turnLimit - 1);
        pushFb(this.spec.objectiveNodeId, "HOLD -1 TURN", "守阵 -1 回合", "heal", "hourglass");
      }
    } else if (eff === "pipa_distract") {
      this.turnOneAmbushNoCounter = true;
      const opens = openNodes();
      const highEnemy = this.livingEnemies().find(e => !e.maxBossShield && e.role !== "commander" && highTerrains.has(this.node(e.nodeId)?.terrain || ""));
      if (opens[0] && highEnemy) {
        const oldId = highEnemy.nodeId;
        highEnemy.nodeId = opens[0].id;
        pushFb(oldId, "LEFT TOWER", "弃堡中计", "tactic", "music");
        pushFb(opens[0].id, "DISTRACTED", "琵琶惑敌", "tactic", "music");
      } else {
        const foe = this.livingEnemies().find(e => !e.maxBossShield && e.strength > 1);
        if (foe) {
          foe.strength -= 1;
          pushFb(foe.nodeId, "-1", "-1", "damage", "music");
        }
      }
    } else if (eff === "frost_shieldwall") {
      const defendTerrains = new Set(["fort", "wall", "bridge"]);
      for (const a of this.livingAllies()) {
        if (defendTerrains.has(this.node(a.nodeId)?.terrain || "")) {
          a.strength += 1;
          a.maxStrength += 1;
          pushFb(a.nodeId, "+1 HP", "固阵 +1", "heal", "shield");
        }
      }
      if (this.spec.objectiveMode === "hold") {
        this.effectiveTurnLimit = Math.max(2, this.spec.turnLimit - 1);
        pushFb(this.spec.objectiveNodeId, "HOLD -1 TURN", "守阵 -1 回合", "heal", "hourglass");
      }
    }

    if (strat.openingEffectSummary) {
      this.openingShiftBanner = strat.openingEffectSummary;
      this.turnBannerAlert = strat.openingEffectSummary;
      this.statusBanner = strat.openingEffectSummary;
    }
    this.lastFeedbackBurst = burst;
  }

  get isTutorial() { return !!this.spec.isTutorial; }
  get terrainRulesEnabled() { return !!this.spec.enableTerrainRules; }

  static isHighGround(terrain) {
    return ["watchtower", "fort", "bastion", "wall"].includes(terrain);
  }
  static isSupplyCamp(terrain) {
    return terrain === "camp";
  }

  neighborsOf(nodeId) { return this.adj.get(nodeId) || []; }
  node(id) { return this.spec.nodes.find(n => n.id === id) || null; }
  unit(id) { return this.units.find(u => u.id === id) || null; }
  unitAt(nodeId) { return this.units.find(u => u.strength > 0 && u.nodeId === nodeId) || null; }
  livingAllies() { return this.units.filter(u => u.side === "ally" && u.strength > 0); }
  livingEnemies() { return this.units.filter(u => u.side === "enemy" && u.strength > 0); }
  firstAvailableAllyId() {
    const a = this.livingAllies().find(u => !u.acted);
    return a ? a.id : null;
  }

  get upcomingReinforcements() {
    const list = this.spec.reinforcements || [];
    return list.filter(r => {
      if (this.spawnedReinforcementIds.has(r.id)) return false;
      if (r.requiredRipple && !this.activeRipples.has(r.requiredRipple)) return false;
      return r.spawnTurn === this.turn + 1;
    });
  }

  upcomingReinforcementAt(nodeId) {
    return this.upcomingReinforcements.find(r => (r.nodeId || r.unit?.startNodeId) === nodeId) || null;
  }

  validTargets(unitId) {
    const u = this.unit(unitId);
    if (!u || u.strength <= 0 || u.acted || u.side !== "ally") return [];
    return this.neighborsOf(u.nodeId).filter(nid => {
      const occ = this.unitAt(nid);
      return !occ || occ.side === "enemy";
    });
  }

  selectOrActOnNode(nodeId) {
    if (this.outcome !== "ongoing") return { clashes: [] };
    const occ = this.unitAt(nodeId);
    if (occ && occ.side === "ally" && !occ.acted) {
      this.selectedUnitId = occ.id;
      return { clashes: [], selected: true };
    }
    if (!this.selectedUnitId) return { clashes: [] };
    const valid = this.validTargets(this.selectedUnitId);
    if (!valid.includes(nodeId)) return { clashes: [] };

    const attacker = this.unit(this.selectedUnitId);
    const defender = this.unitAt(nodeId);
    const clashes = [];
    this.turnBannerAlert = null;
    this.lastFeedbackBurst = [];

    const moves = [];
    if (!defender) {
      const fromNodeId = attacker.nodeId;
      attacker.nodeId = nodeId;
      attacker.acted = true;
      moves.push({ unitId: attacker.id, fromNodeId, toNodeId: nodeId });
      const targetNode = this.node(nodeId);
      if (this.terrainRulesEnabled && WarBattleState.isSupplyCamp(targetNode?.terrain) && attacker.strength < attacker.maxStrength) {
        attacker.strength += 1;
        this.lastFeedbackBurst.push({ id: `${Date.now()}_${Math.random()}`, nodeId, label: { en: "+1", zh: "+1" }, kind: "heal" });
        this.statusBanner = {
          en: `${attacker.name.en} secures ${targetNode.name.en} and recovers +1 strength!`,
          zh: `${attacker.name.zh}占据${targetNode.name.zh}，恢复 1 点兵力！`,
        };
      } else {
        this.statusBanner = {
          en: `${attacker.name.en} marches to ${targetNode?.name.en || nodeId}.`,
          zh: `${attacker.name.zh}移阵至${targetNode?.name.zh || nodeId}。`,
        };
      }
    } else if (defender.side === "enemy") {
      const fromNodeId = attacker.nodeId;
      clashes.push(this._resolveClash(attacker, defender));
      if (attacker.nodeId !== fromNodeId) {
        moves.push({ unitId: attacker.id, fromNodeId, toNodeId: attacker.nodeId });
      }
    }

    this._evaluateOutcome();
    this.selectedUnitId = this.firstAvailableAllyId();
    return { clashes, feedback: [...this.lastFeedbackBurst], moves };
  }

  _countAdjacentAllies(nodeId, side, excludeId) {
    return this.neighborsOf(nodeId).filter(nid => {
      const u = this.unitAt(nid);
      return u && u.side === side && u.id !== excludeId;
    }).length;
  }

  _resolveClash(attacker, defender) {
    const defNode = this.node(defender.nodeId);
    const isFlanking = this._countAdjacentAllies(defender.nodeId, attacker.side, attacker.id) >= 1;
    let dmgToDef = 1;
    let dmgToAtk = 1;
    let shieldBroken = false;
    const checkHighGround = this.terrainRulesEnabled || ["bluff_stall", "pipa_distract"].includes(this.stratagem?.effectKind);

    if (attacker.side === "ally") {
      if (this.isTutorial) {
        dmgToDef = 2;
        if (checkHighGround && WarBattleState.isHighGround(defNode?.terrain) && !isFlanking) {
          dmgToDef = Math.max(1, dmgToDef - 1);
        }
        dmgToAtk = defender.role === "commander" ? 1 : 0;
      } else {
        dmgToDef = (isFlanking || attacker.role === "vanguard" || attacker.role === "commander") ? 2 : 1;
        if (this.activePerk?.kind === "archer_volley" && attacker.role === "archer") dmgToDef += 1;
        if (checkHighGround && WarBattleState.isHighGround(defNode?.terrain) && !isFlanking) {
          dmgToDef = Math.max(1, dmgToDef - 1);
        }
        dmgToAtk = (defender.role === "commander" || WarBattleState.isHighGround(defNode?.terrain)) ? 1 : 0;
        if (attacker.role === "archer") dmgToAtk = 0;
      }

      if (defender.bossShield > 0) {
        if (isFlanking) {
          defender.bossShield = 0;
          shieldBroken = true;
          dmgToDef = Math.max(1, dmgToDef);
        } else {
          defender.bossShield = Math.max(0, defender.bossShield - 1);
          shieldBroken = defender.bossShield === 0;
          dmgToDef = 1;
        }
      }

      if (this.turn === 1 && this.turnOneAmbushNoCounter) {
        dmgToAtk = 0;
      }
      if (defender.strength <= dmgToDef) {
        dmgToAtk = 0;
      }
    } else {
      dmgToDef = (attacker.role === "commander" || isFlanking) ? 2 : 1;
      if (this.isTutorial) dmgToDef = 1;
      if (checkHighGround && WarBattleState.isHighGround(defNode?.terrain) && !isFlanking) {
        dmgToDef = Math.max(1, dmgToDef - 1);
      }
      if (this.activePerk?.kind === "iron_wall") {
        dmgToDef = Math.max(1, dmgToDef - 1);
      }
      dmgToAtk = (defender.role === "vanguard" || defender.role === "commander") ? 1 : 0;
      if (defender.strength <= dmgToDef) dmgToAtk = 0;
    }

    const defNodeId = defender.nodeId;
    const atkNodeId = attacker.nodeId;
    defender.strength = Math.max(0, defender.strength - dmgToDef);
    attacker.strength = Math.max(0, attacker.strength - dmgToAtk);
    attacker.acted = true;

    if (defender.strength <= 0 && attacker.strength > 0 && attacker.role !== "archer") {
      attacker.nodeId = defNodeId;
    }

    this.lastFeedbackBurst.push({ id: `${Date.now()}_${Math.random()}`, nodeId: defNodeId, label: { en: `-${dmgToDef}`, zh: `-${dmgToDef}` }, kind: "damage" });
    if (shieldBroken) {
      this.lastFeedbackBurst.push({ id: `${Date.now()}_${Math.random()}`, nodeId: defNodeId, label: { en: "BROKEN!", zh: "破壁" }, kind: "shield", icon: "shield" });
    }
    if (dmgToAtk > 0) {
      this.lastFeedbackBurst.push({ id: `${Date.now()}_${Math.random()}`, nodeId: atkNodeId, label: { en: `-${dmgToAtk}`, zh: `-${dmgToAtk}` }, kind: "damage" });
    }

    const summary = {
      en: shieldBroken
        ? `${attacker.name.en} shatters ${defender.name.en}'s Iron Guard!`
        : `${attacker.name.en} deals ${dmgToDef} dmg to ${defender.name.en}${isFlanking ? " (Flank!)" : ""}${dmgToAtk > 0 ? ` · took ${dmgToAtk}` : ""}.`,
      zh: shieldBroken
        ? `${attacker.name.zh}一击破开${defender.name.zh}的铁壁护甲！`
        : `${attacker.name.zh}对${defender.name.zh}造成 ${dmgToDef} 点伤害${isFlanking ? "（夹击！）" : ""}${dmgToAtk > 0 ? ` · 受反击 ${dmgToAtk}` : ""}。`,
    };
    this.statusBanner = summary;
    return {
      attackerName: attacker.name,
      attackerPortrait: attacker.portrait,
      attackerCry: attacker.battleCry,
      defenderName: defender.name,
      defenderPortrait: defender.portrait,
      dmgToDef,
      dmgToAtk,
      summary,
      defenderDefeated: defender.strength <= 0,
    };
  }

  unleashStratagem() {
    if (this.stratagemUsed || this.outcome !== "ongoing" || !this.stratagem) return null;
    this.stratagemUsed = true;
    this.turnBannerAlert = null;
    const eff = this.stratagem.effectKind;
    const burst = [];
    const pushFb = (nodeId, en, zh, kind, iconName = "") => burst.push({ id: `${Date.now()}_${Math.random()}`, nodeId, label: { en, zh }, kind, icon: iconName });

    // Any active 36 Stratagem cracks enemy Boss Shields by 1!
    this.livingEnemies().forEach(e => {
      if (e.bossShield > 0) {
        e.bossShield = Math.max(0, e.bossShield - 1);
        pushFb(e.nodeId, "-1 GUARD", "破壁 -1", "shield", "shield");
      }
    });

    let detail = this.stratagem.battleEffectSummary || { en: "", zh: "" };
    let artImage = "fx_strat_bluff";

    if (["fire_barge", "fire_marsh", "beacon_ambush"].includes(eff)) {
      artImage = "fx_strat_fire";
      let lit = 0;
      this.spec.nodes
        .filter(n => ["marsh", "bridge", "chain", "oil", "gate"].includes(n.terrain))
        .forEach(n => {
          if (lit < 2) {
            if (!this.burningNodeIds.has(n.id)) {
              this.burningNodeIds.add(n.id);
              pushFb(n.id, "ABLAZE", "火障", "fire", "flame");
            }
            lit += 1;
          }
        });
      let hits = 0;
      this.livingEnemies().forEach(e => {
        if (hits < 2) {
          e.strength = Math.max(0, e.strength - 1);
          pushFb(e.nodeId, "-1", "-1", "damage");
          hits += 1;
        }
      });
      detail = {
        en: `${this.stratagem.name.en} erupts! Blazing chokepoints scorch the enemy vanguard (-1 HP)!`,
        zh: `「${this.stratagem.hanziTitle}」发动！火障封锁要道，两支前锋敌军受创（-1 兵力）！`,
      };
    } else if (["mist_flank", "pipa_distract", "river_pincer"].includes(eff)) {
      artImage = "fx_strat_mist";
      let foeHits = 0;
      this.livingEnemies().forEach(e => {
        if (foeHits < 2) {
          e.strength = Math.max(0, e.strength - 1);
          pushFb(e.nodeId, "-1", "-1", "damage");
          foeHits += 1;
        }
      });
      let refreshed = 0;
      this.livingAllies().forEach(a => {
        if (a.acted && refreshed < 2) {
          a.acted = false;
          pushFb(a.nodeId, "ACT AGAIN", "再动", "refresh", "refresh");
          refreshed += 1;
        }
      });
      if (refreshed === 0 && this.livingAllies()[0]) {
        pushFb(this.livingAllies()[0].nodeId, "AMBUSH READY", "先机已成", "refresh", "bolt");
      }
      detail = {
        en: `${this.stratagem.name.en} confounds the foe—up to 2 frontline foes take -1 HP and 2 acted squads rally!`,
        zh: `「${this.stratagem.hanziTitle}」得手！两支前锋敌军阵脚大乱（-1 兵力），至多两支已动我军再得先机！`,
      };
    } else {
      // bluff_stall / secret_chain / frost_shieldwall
      artImage = "fx_strat_bluff";
      let healedCount = 0;
      this.livingAllies().forEach(a => {
        if (a.strength < a.maxStrength && healedCount < 2) {
          a.strength = Math.min(a.maxStrength, a.strength + 1);
          pushFb(a.nodeId, "+1 HP", "+1 兵力", "heal", "cross");
          healedCount += 1;
        }
      });
      const actedAlly = this.livingAllies().find(a => a.acted);
      if (actedAlly) {
        actedAlly.acted = false;
        pushFb(actedAlly.nodeId, "ACT AGAIN", "再动", "refresh", "refresh");
      }
      const strongest = [...this.livingEnemies()].sort((a, b) => b.strength - a.strength)[0];
      if (strongest && !strongest.maxBossShield) {
        strongest.strength = Math.max(0, strongest.strength - 1);
        pushFb(strongest.nodeId, "-1", "-1", "damage");
      }
      detail = {
        en: `${this.stratagem.name.en} steadies the line—wounded allies mend (+1) and one squad seizes an extra move!`,
        zh: `「${this.stratagem.hanziTitle}」稳住战线！至多两支伤兵回血（+1），一支已动小队再行进军！`,
      };
    }

    this.lastFeedbackBurst = burst;
    this.statusBanner = detail;
    this._evaluateOutcome();
    this.selectedUnitId = this.firstAvailableAllyId();
    return { title: this.stratagem.name, subtitle: this.stratagem.hanziTitle, detail, feedback: burst, artImage };
  }

  unleashUnite() {
    if (this.uniteUsed || this.outcome !== "ongoing" || !this.uniteStratagem) return null;
    this.uniteUsed = true;
    this.turnBannerAlert = null;
    const u = this.uniteStratagem;
    const burst = [];
    const pushFb = (nodeId, en, zh, kind, iconName = "") => burst.push({ id: `${Date.now()}_${Math.random()}`, nodeId, label: { en, zh }, kind, icon: iconName });

    this.livingEnemies().forEach(e => {
      if (e.bossShield > 0) {
        e.bossShield = 0;
        pushFb(e.nodeId, "BROKEN!", "铁壁崩碎", "shield", "shield");
      }
    });

    if (u.effectKind === "twin_flame_frost") {
      [...this.livingEnemies()].sort((a, b) => b.strength - a.strength).slice(0, 2).forEach(e => {
        e.strength = Math.max(0, e.strength - 2);
        pushFb(e.nodeId, "-2", "-2", "damage");
      });
      this.livingAllies().forEach(a => {
        a.strength = Math.min(a.maxStrength, a.strength + 1);
        pushFb(a.nodeId, "+1", "+1", "heal", "cross");
      });
    } else if (u.effectKind === "shadow_spear_pincer") {
      this.livingEnemies().forEach(e => {
        const dmg = e.maxBossShield > 0 ? 1 : 2;
        e.strength = Math.max(0, e.strength - dmg);
        pushFb(e.nodeId, `-${dmg}`, `-${dmg}`, "damage");
      });
      this.livingAllies().forEach(a => {
        a.acted = false;
        pushFb(a.nodeId, "ACT AGAIN", "再动", "refresh", "refresh");
      });
    } else {
      // three_stars_dawn
      this.livingEnemies().forEach(e => {
        e.strength = Math.max(0, e.strength - 2);
        pushFb(e.nodeId, "-2", "-2", "damage");
      });
      this.livingAllies().forEach(a => {
        a.strength = Math.min(a.maxStrength, a.strength + 1);
        a.acted = false;
        pushFb(a.nodeId, "+1 · ACT AGAIN", "+1 · 再动", "refresh", "refresh");
      });
    }

    this.lastFeedbackBurst = burst;
    this.statusBanner = u.battleEffectSummary;
    this._evaluateOutcome();
    this.selectedUnitId = this.firstAvailableAllyId();
    return { ...u, feedback: burst, artImage: "fx_finisher_three_stars" };
  }

  endPlayerTurn() {
    if (this.outcome !== "ongoing") return { clashes: [], feedback: [] };
    const clashes = [];
    this.turnBannerAlert = null;
    this.lastFeedbackBurst = [];

    // Burning tile tick damage on enemies standing in fire (Ch 1-4!)
    const moves = [];
    if (this.burningNodeIds.size > 0) {
      for (const enemy of this.livingEnemies()) {
        if (this.burningNodeIds.has(enemy.nodeId)) {
          enemy.strength = Math.max(0, enemy.strength - 1);
          this.lastFeedbackBurst.push({ id: `${Date.now()}_${Math.random()}`, nodeId: enemy.nodeId, label: { en: "-1 BURN", zh: "灼伤 -1" }, kind: "fire", icon: "flame" });
        }
      }
      this._evaluateOutcome();
      if (this.outcome !== "ongoing") return { clashes, feedback: [...this.lastFeedbackBurst], moves };
    }

    for (const enemy of this.livingEnemies()) {
      const adjAllies = this.neighborsOf(enemy.nodeId)
        .map(nid => this.unitAt(nid))
        .filter(u => u && u.side === "ally");

      if (adjAllies.length > 0) {
        adjAllies.sort((a, b) => a.strength - b.strength);
        clashes.push(this._resolveClash(enemy, adjAllies[0]));
        this._evaluateOutcome();
        if (this.outcome !== "ongoing") break;
      } else {
        const goalNode = this.node(this.spec.objectiveNodeId) || this.node(this.livingAllies()[0]?.nodeId);
        const unlitNeighbors = this.neighborsOf(enemy.nodeId)
          .map(nid => this.node(nid))
          .filter(n => n && !this.unitAt(n.id) && !this.burningNodeIds.has(n.id));
        const freeNeighbors = unlitNeighbors.length > 0
          ? unlitNeighbors
          : this.neighborsOf(enemy.nodeId).map(nid => this.node(nid)).filter(n => n && !this.unitAt(n.id));
        if (goalNode && freeNeighbors.length > 0) {
          freeNeighbors.sort((a, b) =>
            Math.hypot(a.x - goalNode.x, a.y - goalNode.y) - Math.hypot(b.x - goalNode.x, b.y - goalNode.y)
          );
          const fromNodeId = enemy.nodeId;
          enemy.nodeId = freeNeighbors[0].id;
          moves.push({ unitId: enemy.id, fromNodeId, toNodeId: enemy.nodeId });
        }
      }
    }

    if (this.outcome !== "ongoing") return { clashes, feedback: [...this.lastFeedbackBurst], moves };

    this.turn += 1;
    this.livingAllies().forEach(a => {
      a.acted = false;
      const n = this.node(a.nodeId);
      if (this.terrainRulesEnabled && WarBattleState.isSupplyCamp(n?.terrain) && a.strength < a.maxStrength) {
        a.strength += 1;
        this.lastFeedbackBurst.push({ id: `${Date.now()}_${Math.random()}`, nodeId: a.nodeId, label: { en: "+1", zh: "+1" }, kind: "heal" });
      }
    });

    for (const r of (this.spec.reinforcements || [])) {
      if (this.spawnedReinforcementIds.has(r.id)) continue;
      if (r.spawnTurn !== this.turn) continue;
      if (r.requiredRipple && !this.activeRipples.has(r.requiredRipple)) continue;

      let spawnNodeId = r.nodeId || r.unit.startNodeId;
      if (this.unitAt(spawnNodeId)) {
        const alt = this.neighborsOf(spawnNodeId).find(nid => !this.unitAt(nid))
          || this.spec.nodes.find(n => !this.unitAt(n.id))?.id;
        if (alt) spawnNodeId = alt;
        else continue;
      }
      this.spawnedReinforcementIds.add(r.id);
      this.units.push({
        ...r.unit,
        nodeId: spawnNodeId,
        maxStrength: r.unit.strength,
        bossShield: r.unit.bossShield || 0,
        maxBossShield: r.unit.bossShield || 0,
        acted: false,
      });
      this.turnBannerAlert = r.arrivalText || r.warningText;
    }

    this._evaluateOutcome();
    this.selectedUnitId = this.firstAvailableAllyId();
    return { clashes, feedback: [...this.lastFeedbackBurst], moves };
  }

  _evaluateOutcome() {
    if (this.livingAllies().length === 0) {
      this.outcome = "defeat";
      return;
    }
    if (this.livingEnemies().length === 0) {
      this.outcome = "victory";
      return;
    }
    if (this.spec.objectiveMode === "capture" && this.spec.objectiveNodeId) {
      const occ = this.unitAt(this.spec.objectiveNodeId);
      if (occ && occ.side === "ally") {
        this.outcome = "victory";
        return;
      }
    }
    if (this.turn > this.effectiveTurnLimit) {
      const defOcc = this.spec.objectiveNodeId ? this.unitAt(this.spec.objectiveNodeId) : null;
      if (this.spec.objectiveMode === "hold") {
        this.outcome = (defOcc && defOcc.side === "enemy") ? "defeat" : "victory";
      } else {
        this.outcome = this.livingAllies().length >= this.livingEnemies().length ? "victory" : "defeat";
      }
    }
  }
}

// ============================================================================
// 1v1 CLASSIC DUEL ENGINE (Exact Parity with ClassicDuelEngine.swift)
// ============================================================================
export class ClassicDuelState {
  static MAX_MOMENTUM = 3;

  constructor(spec, hasBondedAssist = false) {
    this.spec = spec;
    this.hasBondedAssist = hasBondedAssist;
    this.playerSpirit = spec.maxSpirit;
    this.enemySpirit = spec.maxSpirit;
    this.roundIndex = 0;
    this.momentum = 0;
    this.phaseTwoTriggered = false;
    this.difficultyMode = spec.difficultyMode || (spec.isTutorial ? "guided" : "tactical");
    this.revealInstinctHint = this.difficultyMode === "guided";
  }

  get isTutorial() { return !!this.spec.isTutorial; }
  get isFinished() { return this.playerSpirit <= 0 || this.enemySpirit <= 0; }
  get playerWon() { return this.enemySpirit <= 0 && this.playerSpirit > 0; }
  get canUnleashFinisher() { return !!this.spec.finisherName && this.momentum >= ClassicDuelState.MAX_MOMENTUM; }
  get currentRound() {
    return this.spec.rounds[this.roundIndex % this.spec.rounds.length];
  }

  get nextHintCost() {
    if (this.difficultyMode === "guided" || this.isTutorial) return "free";
    if (this.momentum >= 1) return "momentum";
    if (this.playerSpirit > 1) return "spirit";
    return "unavailable";
  }

  spendForInstinctHint() {
    if (this.revealInstinctHint || this.isFinished) return "free";
    const cost = this.nextHintCost;
    if (cost === "free") {
      this.revealInstinctHint = true;
      return "free";
    }
    if (cost === "momentum") {
      this.momentum = Math.max(0, this.momentum - 1);
      this.revealInstinctHint = true;
      return "momentum";
    }
    if (cost === "spirit") {
      this.playerSpirit = Math.max(1, this.playerSpirit - 1);
      this.revealInstinctHint = true;
      return "spirit";
    }
    return "unavailable";
  }

  static resolveTriangle(player, enemy) {
    if (player === "attack" && enemy === "wildBlow") return ["playerCountered", 2, 0];
    if (player === "wildBlow" && enemy === "defend") return ["playerCountered", 2, 0];
    if (player === "defend" && enemy === "attack") return ["playerCountered", 1, 0];
    if (player === "defend" && enemy === "wildBlow") return ["enemyCountered", 0, 2];
    if (player === "attack" && enemy === "defend") return ["enemyCountered", 0, 1];
    if (player === "wildBlow" && enemy === "attack") return ["enemyCountered", 0, 2];
    if (player === "defend" && enemy === "defend") return ["standoff", 0, 0];
    return ["mutualClash", 1, 1];
  }

  choose(stance) {
    const rd = this.currentRound;
    const enemyStance = rd.enemyStance;
    const [kind, dmgE, dmgP] = ClassicDuelState.resolveTriangle(stance, enemyStance);
    let actualDmgP = dmgP;
    if (this.isTutorial && actualDmgP > 1) actualDmgP = 1;

    this.enemySpirit = Math.max(0, this.enemySpirit - dmgE);
    this.playerSpirit = Math.max(0, this.playerSpirit - actualDmgP);

    if (kind === "playerCountered") {
      const gain = dmgE >= 2 ? 2 : 1;
      this.momentum = Math.min(ClassicDuelState.MAX_MOMENTUM, this.momentum + gain);
    } else if (kind === "enemyCountered") {
      const loss = this.difficultyMode === "master" ? 2 : 1;
      this.momentum = Math.max(0, this.momentum - loss);
    }

    const phaseJustTriggered = this._checkPhaseTwo();
    this.roundIndex += 1;
    if (this.difficultyMode !== "guided" && !this.isTutorial) this.revealInstinctHint = false;

    return {
      resultKind: kind,
      playerStance: stance,
      enemyStance,
      dmgToEnemy: dmgE,
      dmgToPlayer: actualDmgP,
      isBondedUnite: false,
      phaseJustTriggered,
      headline: this._headline(kind, dmgE, actualDmgP),
      bark: (kind === "playerCountered" ? rd.clashWinBark : (kind === "enemyCountered" ? rd.clashLoseBark : null)) || this._defaultBark(kind),
    };
  }

  unleashFinisher() {
    const dmg = this.hasBondedAssist ? 3 : 2;
    this.momentum = 0;
    this.enemySpirit = Math.max(0, this.enemySpirit - dmg);
    const phaseJustTriggered = this._checkPhaseTwo();
    this.roundIndex += 1;
    if (this.difficultyMode !== "guided" && !this.isTutorial) this.revealInstinctHint = false;

    return {
      resultKind: "signatureFinisher",
      playerStance: "finisher",
      enemyStance: this.currentRound.enemyStance,
      dmgToEnemy: dmg,
      dmgToPlayer: 0,
      isBondedUnite: this.hasBondedAssist,
      finisherImage: this.spec.finisherImage || "fx_finisher_three_stars",
      phaseJustTriggered,
      headline: this.spec.finisherName || { en: "SIGNATURE FINISHER!", zh: "绝技破敌！" },
      bark: this.spec.finisherBark || {
        en: `Full momentum erupts — dealing ${dmg} devastating Spirit damage!`,
        zh: `气势如虹，一击斩落对手 ${dmg} 点战意！`,
      },
    };
  }

  _checkPhaseTwo() {
    if (!this.phaseTwoTriggered && this.spec.phaseTwoQuote && this.enemySpirit > 0 && this.enemySpirit <= Math.ceil(this.spec.maxSpirit / 2)) {
      this.phaseTwoTriggered = true;
      return true;
    }
    return false;
  }

  _headline(kind, dmgE, dmgP) {
    if (kind === "playerCountered") return { en: `CLEAN READ! (-${dmgE} Enemy Spirit)`, zh: `识破反击！（敌方 -${dmgE} 战意）` };
    if (kind === "enemyCountered") return { en: `MISREAD! (-${dmgP} Your Spirit)`, zh: `失势受创！（己方 -${dmgP} 战意）` };
    if (kind === "standoff") return { en: "BLADES LOCKED · STANDOFF", zh: "双刃相持 · 势均力敌" };
    return { en: "FIERCE CLASH! (-1 Both)", zh: "硬撼交锋！（双方各 -1 战意）" };
  }

  _defaultBark(kind) {
    if (kind === "playerCountered") return { en: "You read their footwork a heartbeat early and drive them back!", zh: "你料敌先机，一击震退对手！" };
    if (kind === "enemyCountered") return { en: "Steel rings against your guard — steady your breath and watch their next tell!", zh: "对方抢得先手，稳住气息再察其破绽！" };
    return { en: "Sparks shower the stones as neither blade yields an inch!", zh: "寒星四溅，双方寸步不让！" };
  }
}

// ============================================================================
// GAME SESSION CONTROLLER
// ============================================================================
export class WebGameSession {
  constructor(data, audio, onRender, onToast) {
    this.data = data;
    this.audio = audio;
    this.onRender = onRender;
    this.onToast = onToast;

    this.state = this._loadSave() || this._freshState("zh");
    this.screen = this.state.hasWatchedOpening ? { type: "hub" } : { type: "opening" };
    this.modal = null; // null | { type: 'roster' | 'starBio' | 'gloss' | 'log' | 'sound' | 'guide', payload }
    this.victoryFanfarePlayed = false;
    this.recentUnitMoves = [];

    this.activeBattle = null;
    this.activeDuel = null;
    this.inspectedHotspotIds = new Set();
    this.activeHotspot = null;
    this.convergenceBeatIndex = 0;
    this.dialogueHistory = [];
    this.clashQueue = [];
    this.activeClash = null;
    this.stratagemOverlay = null;
    this.uniteOverlay = null;
    this.pendingMapFeedback = [];
    this.activeMapFeedback = [];
    this._mapFeedbackTimer = null;
    this.duelSlashOverlay = null;
    this.intrigueState = { nodeId: null, stageIndex: 0, exposed: false, wrongFeedback: null };
    this.pickedStratagemCutIn = null;
    this.activeBond = null;
    this.bondBeatIndex = 0;
    this.chosenBondReply = null;
    this.opState = { index: 0, paused: false, startedAt: performance.now(), manual: false };

    this._buildEntityLookups();
  }

  _buildEntityLookups() {
    this.starsById = new Map(this.data.stars.map(s => [s.id, s]));
    this.glossesById = new Map(this.data.glosses.map(g => [g.id, g]));
    this.stratagemsById = new Map(this.data.stratagems.map(s => [s.id, s]));
    this.battlesById = new Map(this.data.warBattles.map(b => [b.id, b]));
    this.duelsById = new Map(this.data.duels.map(d => [d.id, d]));
    this.chaptersById = new Map(this.data.chapters.map(c => [c.id, c]));

    // Build inline character name matcher (sorted longest-first!)
    const aliases = {
      lin_cheng: { en: ["Lin Cheng"], zh: ["林澄"] },
      shen_qingzhao: { en: ["Shen Qingzhao", "Captain Shen"], zh: ["沈清昭", "沈都尉", "沈都头"] },
      gu_wuyan: { en: ["Gu Wuyan", "Wuyan"], zh: ["顾无言", "顾船头", "顾老大"] },
      zhao_kuangyin: { en: ["Zhao Kuangyin", "Commander Zhao"], zh: ["赵匡胤", "赵点检"] },
      guo_rong: { en: ["Emperor Guo Rong", "Guo Rong"], zh: ["郭荣", "柴荣"] },
      qian_hongchu: { en: ["King Qian Hongchu", "Qian Hongchu", "Ninth Prince"], zh: ["钱弘俶", "九郎君"] },
      sun_taizhen: { en: ["Sun Taizhen"], zh: ["孙太真"] },
      feng_dao: { en: ["Master Feng Dao", "Feng Dao"], zh: ["冯道"] },
      uncle_meng: { en: ["Old Uncle Meng", "Uncle Meng"], zh: ["孟老叔", "老孟"] },
      yao_ji: { en: ["Yao Ji"], zh: ["瑶姬"] },
      bai_ling: { en: ["Bai Ling"], zh: ["白翎", "白灵"] },
      hu_jinsi: { en: ["General Hu Jinsi", "Hu Jinsi"], zh: ["胡进思"] },
      gao_huai: { en: ["Warlord Gao Huai", "Gao Huai"], zh: ["高怀"] },
      zhao_pu: { en: ["Strategist Zhao Pu", "Zhao Pu"], zh: ["赵普"] },
      han_tong: { en: ["General Han Tong", "Han Tong"], zh: ["韩通"] },
      su_wanqing: { en: ["Su Wanqing", "Wanqing"], zh: ["苏晚晴", "晚晴"] },
      ahu: { en: ["A-Hu"], zh: ["阿虎"] },
      little_jin: { en: ["Little Jin"], zh: ["小金"] },
      tie_xuan: { en: ["Iron-Ox Tie Xuan", "Tie Xuan"], zh: ["铁牛铁轩", "铁轩"] },
      wei_xun: { en: ["Wei Xun"], zh: ["魏勋"] },
      master_pei: { en: ["Master Pei"], zh: ["裴先生"] },
      shuiqiu: { en: ["Minister Shuiqiu Zhaojuan", "Shuiqiu Zhaojuan"], zh: ["水丘昭券"] },
      ouyang_xiu: { en: ["Ouyang Xiu"], zh: ["欧阳修"] },
    };

    this.nameMatchers = { en: [], zh: [] };
    for (const star of this.data.stars) {
      const a = aliases[star.id] || { en: [star.name.en], zh: [star.name.zh] };
      for (const lang of ["en", "zh"]) {
        const list = Array.from(new Set([...(a[lang] || []), star.name[lang]])).filter(x => x && x.length >= 2);
        for (const needle of list) {
          this.nameMatchers[lang].push({ needle, starId: star.id });
        }
      }
    }
    this.nameMatchers.en.sort((a, b) => b.needle.length - a.needle.length);
    this.nameMatchers.zh.sort((a, b) => b.needle.length - a.needle.length);
  }

  _freshState(lang) {
    const startNodes = {};
    const statuses = {};
    for (const ch of this.data.chapters) {
      for (const h of ch.heroes) {
        startNodes[`${ch.id}:${h.id}`] = h.startNodeId;
        statuses[`${ch.id}:${h.id}`] = "notStarted";
      }
    }
    return {
      language: lang,
      v9LangDefaultMigrated: true,
      hasWatchedOpening: false,
      selectedChapterId: "ch1",
      freeChronicleUnlocked: false,
      statuses,
      currentNodes: startNodes,
      chosenStratagems: {},
      ripples: [],
      recruitedStarIds: ["lin_cheng", "shen_qingzhao", "gu_wuyan", "ahu", "bai_ling", "wei_xun", "yao_ji", "uncle_meng"],
      completedConvergences: [],
      completedBondIds: [],
      unlockedUniteIds: [],
      selectedPerkId: null,
    };
  }

  _loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.currentNodes) return null;
      if (!parsed.v9LangDefaultMigrated) {
        parsed.language = "zh";
        parsed.v9LangDefaultMigrated = true;
      }
      return parsed;
    } catch { return null; }
  }

  save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.state)); } catch {}
  }

  get lang() { return this.state.language || "zh"; }
  get currentChapter() { return this.chaptersById.get(this.state.selectedChapterId) || this.data.chapters[0]; }

  heroSpec(chId, heroId) {
    const ch = this.chaptersById.get(chId) || this.data.chapters[0];
    return ch.heroes.find(h => h.id === heroId) || ch.heroes[0];
  }

  currentNode(chId, heroId) {
    const hero = this.heroSpec(chId, heroId);
    const nid = this.state.currentNodes[`${chId}:${heroId}`] || hero.startNodeId;
    return hero.nodes.find(n => n.id === nid) || hero.nodes[0];
  }

  status(chId, heroId) { return this.state.statuses[`${chId}:${heroId}`] || "notStarted"; }

  isChapterUnlocked(ch) {
    if (this.state.freeChronicleUnlocked || ch.order <= 1) return true;
    const prev = this.data.chapters.find(c => c.order === ch.order - 1);
    return prev ? this.state.completedConvergences.includes(prev.id) : true;
  }

  get highestUnlockedChapterOrder() {
    let highest = 1;
    for (const ch of this.data.chapters) {
      if (this.isChapterUnlocked(ch)) highest = Math.max(highest, ch.order);
    }
    return highest;
  }

  starForPortrait(portraitName) {
    if (!portraitName) return null;
    const trimmed = portraitName.trim();
    const exact = this.data.stars.find(s => s.portrait === trimmed);
    if (exact) return exact;
    const base = trimmed.replace(/_(smile|fierce|smirk|warm)$/, "");
    const baseMatch = this.data.stars.find(s => s.portrait === base);
    if (baseMatch) return baseMatch;
    const strippedId = base.replace(/^portrait_/, "");
    return this.starsById.get(strippedId) || null;
  }

  openStarBioByPortrait(portraitName) {
    const star = this.starForPortrait(portraitName);
    if (!star) return;
    this.audio.playSFX("sfx_ui_tap");
    this.modal = { type: "starBio", payload: star };
    trackEvent("portrait_bio_open", { star_id: star.id, source: "portrait" });
    this.onRender();
  }

  openStarBio(starId) {
    const star = typeof starId === "string" ? this.starsById.get(starId) : starId;
    if (!star) return;
    this.audio.playSFX("sfx_ui_tap");
    this.modal = { type: "starBio", payload: star };
    trackEvent("portrait_bio_open", { star_id: star.id, source: "inline_or_roster" });
    this.onRender();
  }

  openGloss(glossId) {
    const g = this.glossesById.get(glossId);
    if (!g) return;
    this.audio.playSFX("sfx_ui_tap");
    this.modal = { type: "gloss", payload: g };
    this.onRender();
  }

  closeModal() {
    this.modal = null;
    this.onRender();
  }

  toggleLanguage() {
    const wasSpeaking = this.audio.isSpeaking;
    const lastKey = this.audio.lastVoiceBaseKey;
    this.state.language = this.lang === "en" ? "zh" : "en";
    document.body.classList.toggle("lang-zh", this.lang === "zh");
    this.audio.playSFX("sfx_ui_tap");
    trackEvent("language_toggle", { language: this.lang });
    this.save();
    if (wasSpeaking && lastKey) {
      this.audio.playVoice(lastKey, this.lang);
    }
    this.onRender();
  }

  shareMessage(endingTitle = null) {
    if (endingTitle) {
      return this.lang === "en"
        ? `I reached "${endingTitle}" in Tianming: Three Stars of Frost (Beta) — a Five Dynasties multi-POV RPG! Play right in your browser:`
        : `我在《天命 · 三星映霜》（测试版）达成了结局「${endingTitle}」！五代十国多视角互动战棋RPG，点开链接即可试玩：`;
    }
    return this.lang === "en"
      ? "Play Tianming: Three Stars of Frost (Beta) — a Five Dynasties historical RPG in your browser!"
      : "来试玩《天命 · 三星映霜》（测试版）——五代十国多视角互动战棋RPG，浏览器打开即玩！";
  }

  async shareGame(endingTitle = null) {
    const title = uiStr("Tianming: Three Stars of Frost (Beta)", "《天命 · 三星映霜》测试版", this.lang);
    const text = this.shareMessage(endingTitle);
    const url = WEB_PLAY_URL;
    this.audio.playSFX("sfx_ui_tap");
    trackEvent("share_click", { ending_title: endingTitle || "hub", language: this.lang });

    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch (e) {
        if (e && e.name === "AbortError") return;
      }
    }
    const copyStr = `${text} ${url}`;
    try {
      await navigator.clipboard.writeText(copyStr);
      this.onToast({
        text: uiStr("Play link copied! Paste anywhere to share.", "游玩链接已复制！可直接粘贴发给好友。", this.lang),
      });
    } catch {
      window.prompt(uiStr("Copy link to share:", "复制游玩链接分享给好友：", this.lang), url);
    }
  }

  // Inline rich prose HTML renderer (directly tappable [[gloss|label]] + character names!)
  renderRichTextHtml(locText) {
    const raw = t(locText, this.lang);
    if (!raw) return "";
    // Split by [[glossId|label]] tokens first
    const parts = [];
    const glossRe = /\[\[([a-z0-9_]+)\|([^\]]+)\]\]/g;
    let lastIdx = 0;
    let m;
    while ((m = glossRe.exec(raw)) !== null) {
      if (m.index > lastIdx) parts.push({ kind: "text", val: raw.slice(lastIdx, m.index) });
      parts.push({ kind: "gloss", id: m[1], label: m[2] });
      lastIdx = m.index + m[0].length;
    }
    if (lastIdx < raw.length) parts.push({ kind: "text", val: raw.slice(lastIdx) });

    const matchers = this.nameMatchers[this.lang] || [];
    const linkifyPlain = (seg) => {
      if (!seg) return "";
      const hits = [];
      for (const { needle, starId } of matchers) {
        let pos = 0;
        while ((pos = seg.indexOf(needle, pos)) !== -1) {
          const end = pos + needle.length;
          // Word boundary check for EN
          let boundaryOk = true;
          if (this.lang === "en") {
            const before = pos > 0 ? seg[pos - 1] : " ";
            const after = end < seg.length ? seg[end] : " ";
            if (/[A-Za-z]/.test(before) || /[A-Za-z]/.test(after)) boundaryOk = false;
          }
          if (boundaryOk && !hits.some(h => pos < h.end && end > h.start)) {
            hits.push({ start: pos, end, starId, text: needle });
          }
          pos = end;
        }
      }
      if (hits.length === 0) return escHtml(seg);
      hits.sort((a, b) => a.start - b.start);
      let out = "";
      let cur = 0;
      for (const h of hits) {
        if (h.start > cur) out += escHtml(seg.slice(cur, h.start));
        out += `<button type="button" class="inline-star" data-star-id="${escHtml(h.starId)}">${escHtml(h.text)}</button>`;
        cur = h.end;
      }
      if (cur < seg.length) out += escHtml(seg.slice(cur));
      return out;
    };

    return parts.map(p => {
      if (p.kind === "gloss") {
        return `<button type="button" class="inline-gloss" data-gloss-id="${escHtml(p.id)}">${escHtml(p.label)}</button>`;
      }
      return linkifyPlain(p.val);
    }).join("");
  }

  // Dialogue History
  recordDialogue({ id, speakerName, portrait, text, voiceKey, locationTag }) {
    const entry = {
      id,
      speakerName: speakerName || { en: "Chronicle", zh: "旁白" },
      speakerPortrait: portrait || null,
      text,
      voiceKey: voiceKey || null,
      locationTag: locationTag || null,
    };
    if (this.dialogueHistory.length && this.dialogueHistory[this.dialogueHistory.length - 1].id === id) return;
    this.dialogueHistory.push(entry);
    if (this.dialogueHistory.length > 60) this.dialogueHistory.shift();
  }

  recruitStar(starId) {
    if (!starId || this.state.recruitedStarIds.includes(starId)) return;
    this.state.recruitedStarIds.push(starId);
    const star = this.starsById.get(starId);
    if (star) {
      this.audio.playSFX("sfx_star_chime");
      this.onToast({
        portrait: star.portrait,
        starId: star.id,
        text: uiStr(
          `${star.name.en} joined the Chronicle of Heroes!`,
          `${star.name.zh}已入群英谱！`,
          this.lang
        ),
      });
    }
    this.save();
  }

  // Hub Next Step Guidance
  recommendedHeroId(chapter) {
    if (chapter.isFinale && this.state.completedConvergences.includes(chapter.id)) return null;
    const ordered = [...chapter.heroes].sort((a, b) => a.order - b.order);
    const inProg = ordered.find(h => this.status(chapter.id, h.id) === "inProgress");
    if (inProg) return inProg.id;
    const unstarted = ordered.find(h => this.status(chapter.id, h.id) === "notStarted");
    return unstarted ? unstarted.id : null;
  }

  get hubNextStep() {
    const ch = this.currentChapter;
    const ordered = [...ch.heroes].sort((a, b) => a.order - b.order);
    const done = ordered.filter(h => this.status(ch.id, h.id) === "completed").length;

    if (ch.isFinale) {
      if (!this.state.completedConvergences.includes(ch.id)) {
        const h = ordered[0];
        const cont = this.status(ch.id, h.id) === "inProgress";
        return {
          action: () => this.enterHeroChapter(h.id, ch.id),
          eyebrow: { en: "GRAND FINALE · ALL 3 HEROES", zh: "大结局 · 三星齐聚" },
          headline: { en: cont ? "Continue the Final Campaign" : "March into the Dawn Finale", zh: cont ? "继续推进终章大决战" : "开启终章 · 共饮太平年" },
          buttonLabel: { en: cont ? "Continue →" : "Start →", zh: cont ? "继续 →" : "启程 →" },
        };
      }
      return {
        action: () => this.openFinaleEpilogue(),
        eyebrow: { en: "SAGA COMPLETE", zh: "全卷圆满" },
        headline: { en: "Revisit Your Earned Ending & Cast Fates", zh: "重温终章结局与群英归宿" },
        buttonLabel: { en: "View →", zh: "查看 →" },
      };
    }

    const recId = this.recommendedHeroId(ch);
    if (recId) {
      const h = ordered.find(x => x.id === recId);
      const cont = this.status(ch.id, h.id) === "inProgress";
      return {
        action: () => this.enterHeroChapter(h.id, ch.id),
        eyebrow: { en: `NEXT STEP · ${done}/${ordered.length} CLEARED`, zh: `下一步 · 已完成 ${done}/${ordered.length}` },
        headline: {
          en: cont ? `Continue ${h.name.en}` : (done === 0 ? `Play ${h.name.en} (or pick any path below)` : `Play ${h.name.en}`),
          zh: cont ? `继续 ${h.name.zh} 篇章` : (done === 0 ? `开启 ${h.name.zh} 篇章（三线可任选）` : `开启 ${h.name.zh} 篇章`),
        },
        buttonLabel: { en: cont ? "Continue →" : "Start →", zh: cont ? "继续 →" : "启程 →" },
      };
    }

    if (!this.state.completedConvergences.includes(ch.id)) {
      return {
        action: () => this.enterConvergence(ch.id),
        eyebrow: { en: "ALL 3 PATHS CLEARED · READY!", zh: "三线已齐 · 汇流开启" },
        headline: { en: `Enter ${ch.convergence.title.en}`, zh: `开启「${ch.convergence.title.zh}」` },
        buttonLabel: { en: "Converge →", zh: "汇流 →" },
      };
    }

    const nextCh = this.data.chapters.find(c => c.order === ch.order + 1);
    if (nextCh) {
      return {
        isAdvanceChapter: true,
        action: () => this.selectChapter(nextCh.id),
        eyebrow: { en: `CHAPTER ${ch.romanNumeral} COMPLETE`, zh: `第${ch.romanNumeral}章 已完结` },
        headline: { en: `Advance to ${nextCh.title.en}`, zh: `前往「${nextCh.title.zh}」` },
        buttonLabel: { en: "Next Ch →", zh: "下一章 →" },
      };
    }

    return {
      action: () => this.openFinaleEpilogue(),
      eyebrow: { en: "SAGA COMPLETE", zh: "全卷圆满" },
      headline: { en: "Revisit Grand Epilogue", zh: "重温终章大结局" },
      buttonLabel: { en: "View →", zh: "查看 →" },
    };
  }

  // Navigation Actions
  finishOpening() {
    this.state.hasWatchedOpening = true;
    this.audio.stopVoice();
    this.screen = { type: "hub" };
    this.syncMusic();
    this.save();
    this.onRender();
  }

  replayOpening() {
    this.audio.stopVoice();
    this.opState = { index: 0, paused: false, startedAt: performance.now(), manual: false };
    this.screen = { type: "opening" };
    this.audio.playMusic("op_three_stars", { forceRestart: true, loops: false });
    this.onRender();
  }

  returnToHub() {
    this.audio.stopVoice();
    this.activeBattle = null;
    this.activeDuel = null;
    this.activeBond = null;
    this.activeClash = null;
    this.clashQueue = [];
    this.duelSlashOverlay = null;
    this.stratagemOverlay = null;
    this.uniteOverlay = null;
    this.screen = { type: "hub" };
    this.syncMusic();
    this.onRender();
  }

  selectChapter(chId) {
    const ch = this.chaptersById.get(chId);
    if (!ch || !this.isChapterUnlocked(ch)) {
      this.audio.playSFX("sfx_ui_tap");
      this.onToast({ text: uiStr("Complete the previous chapter's Convergence (or tap Unlock All Chapters below).", "请先完成上一章的三线汇流（或轻触底部「开放全部章节」）。", this.lang) });
      return;
    }
    this.state.selectedChapterId = chId;
    this.audio.playSFX("sfx_page_turn");
    trackEvent("chapter_select", { chapter_id: chId });
    this.syncMusic();
    this.save();
    this.onRender();
  }

  toggleFreeChronicleUnlock() {
    this.state.freeChronicleUnlocked = !this.state.freeChronicleUnlocked;
    this.audio.playSFX("sfx_star_chime");
    this.save();
    this.onRender();
  }

  resetAllProgress() {
    const lang = this.lang;
    this.state = this._freshState(lang);
    this.state.hasWatchedOpening = true;
    this.dialogueHistory = [];
    this.audio.stopVoice();
    this.screen = { type: "hub" };
    this.syncMusic();
    this.save();
    this.onRender();
  }

  enterHeroChapter(heroId, chapterId) {
    this.audio.stopVoice({ silent: true });
    const chId = chapterId || this.state.selectedChapterId;
    const hero = this.heroSpec(chId, heroId);
    const key = `${chId}:${heroId}`;
    if (this.status(chId, heroId) === "completed" || !this.state.currentNodes[key]) {
      this.state.currentNodes[key] = hero.startNodeId;
    }
    this.state.statuses[key] = "inProgress";
    this.inspectedHotspotIds = new Set();
    this.activeHotspot = null;
    this.intrigueState = { nodeId: null, stageIndex: 0, exposed: false, wrongFeedback: null };
    this.screen = { type: "story", chapterId: chId, heroId };
    this.audio.playSFX("sfx_page_turn");
    trackEvent("hero_start", { chapter_id: chId, hero_id: heroId, language: this.lang });
    this._applyNodeArrival(chId, heroId);
    this.syncMusic();
    this.save();
    this.onRender();
  }

  resolvedVariant(node) {
    if (!node || !node.rippleVariants) return null;
    return node.rippleVariants.find(rv => this.state.ripples.includes(rv.requiredRipple)) || null;
  }

  voiceKeyForNode(node) {
    if (!node) return null;
    const rv = this.resolvedVariant(node);
    if (rv) {
      const rvKey = `v_node_${node.id}_rv_${rv.requiredRipple}`;
      if (this.audio.hasVoice(rvKey, this.lang)) return rvKey;
    }
    return `v_node_${node.id}`;
  }

  advanceStory(chId, heroId, nextNodeId, { setRipple = null, grantStarId = null } = {}) {
    // Immediately kill previous page's voice so audio NEVER bleeds into the next screen!
    this.audio.stopVoice({ silent: true });
    if (setRipple && !this.state.ripples.includes(setRipple)) this.state.ripples.push(setRipple);
    if (grantStarId) this.recruitStar(grantStarId);
    if (!nextNodeId) {
      this.completeHeroChapter(heroId, chId);
      return;
    }
    this.state.currentNodes[`${chId}:${heroId}`] = nextNodeId;
    this.inspectedHotspotIds = new Set();
    this.activeHotspot = null;
    this.intrigueState = { nodeId: null, stageIndex: 0, exposed: false, wrongFeedback: null };
    this.pickedStratagemCutIn = null;

    const node = this.currentNode(chId, heroId);
    if (node.kind === "warBattle" && node.battleId) {
      this._launchBattle(chId, heroId, node.battleId, node.nextNodeId);
    } else if (node.kind === "duel" && node.duelId) {
      this._launchDuel(chId, heroId, node.duelId, node.nextNodeId);
    } else {
      this.screen = { type: "story", chapterId: chId, heroId };
      this._applyNodeArrival(chId, heroId);
      this.syncMusic();
    }
    this.save();
    this.onRender();
  }

  inspectHotspot(hs) {
    this.audio.stopVoice({ silent: true });
    this.inspectedHotspotIds.add(hs.id);
    this.activeHotspot = hs;
    if (hs.setRipple && !this.state.ripples.includes(hs.setRipple)) this.state.ripples.push(hs.setRipple);
    if (hs.grantStarId) this.recruitStar(hs.grantStarId);
    this.recordDialogue({
      id: `hs_${hs.id}`,
      speakerName: hs.speakerName,
      portrait: hs.speakerPortrait,
      text: hs.text,
      locationTag: hs.label,
    });
    this.audio.playSFX("sfx_ui_tap");
    this.save();
    this.onRender();
  }

  chooseStratagem(chId, heroId, stratagem, nextNodeId) {
    this.audio.stopVoice({ silent: true });
    this.state.chosenStratagems[`${chId}:${heroId}`] = stratagem.id;
    const rippleKey = `stratagem_${stratagem.id}`;
    if (!this.state.ripples.includes(rippleKey)) this.state.ripples.push(rippleKey);
    this.pickedStratagemCutIn = { chId, heroId, stratagem, nextNodeId };
    this.audio.playSFX("sfx_brush_slash");
    trackEvent("stratagem_pick", { chapter_id: chId, hero_id: heroId, stratagem_id: stratagem.id });
    this.save();
    this.onRender();
  }

  triggerMapFeedback(items = []) {
    if (!items || !items.length) return;
    clearTimeout(this._mapFeedbackTimer);
    this.activeMapFeedback = items.map(it => ({ ...it, id: `${Date.now()}_${Math.random()}` }));
    this._mapFeedbackTimer = setTimeout(() => {
      this.activeMapFeedback = [];
      if (this.screen.type === "warBattle") this.onRender();
    }, 2350);
  }

  flushPendingMapFeedback() {
    if (this.pendingMapFeedback && this.pendingMapFeedback.length) {
      const items = this.pendingMapFeedback;
      this.pendingMapFeedback = [];
      this.triggerMapFeedback(items);
    }
  }

  dismissStratagemPickCutIn() {
    if (!this.pickedStratagemCutIn) return;
    const { chId, heroId, nextNodeId } = this.pickedStratagemCutIn;
    this.pickedStratagemCutIn = null;
    this.advanceStory(chId, heroId, nextNodeId);
  }

  _resolveActiveUnite(chId) {
    if (chId === "ch1") return null;
    const unlocked = this.data.uniteStratagems.filter(u =>
      this.state.unlockedUniteIds.includes(u.id) || (chId === "ch4" && u.id === "unite_three_stars_dawn")
    );
    return unlocked[unlocked.length - 1] || null;
  }

  _launchBattle(chId, heroId, battleId, nextNodeId) {
    const spec = this.battlesById.get(battleId);
    if (!spec) return;
    const chosenId = this.state.chosenStratagems[`${chId}:${heroId}`] || spec.defaultStratagemId;
    const strat = this.stratagemsById.get(chosenId) || this.stratagemsById.get(spec.defaultStratagemId);
    const unite = this._resolveActiveUnite(chId);
    const perk = chId === "ch1" ? null : this.data.subOfficerPerks.find(p => p.id === this.state.selectedPerkId) || null;
    this.activeBattle = new WarBattleState(spec, strat, unite, perk, this.state.ripples);
    this.activeClash = null;
    this.clashQueue = [];
    this.stratagemOverlay = null;
    this.uniteOverlay = null;
    this.pendingMapFeedback = [];
    this.victoryFanfarePlayed = false;
    this.recentUnitMoves = [];
    this.triggerMapFeedback(this.activeBattle.lastFeedbackBurst || []);
    this.audio.stopVoice({ silent: true });
    this.audio.playSFX("sfx_war_horn");
    this.screen = { type: "warBattle", chapterId: chId, heroId, battleId, nextNodeId };
    trackEvent("battle_start", { chapter_id: chId, battle_id: battleId, stratagem_id: strat?.id || "none" });
    this.syncMusic();
  }

  retryCurrentBattle() {
    if (this.screen.type !== "warBattle") return;
    const { chapterId, heroId, battleId, nextNodeId } = this.screen;
    this._launchBattle(chapterId, heroId, battleId, nextNodeId);
    this.onRender();
  }

  finishCurrentBattle() {
    if (this.screen.type !== "warBattle") return;
    const { chapterId, heroId, nextNodeId } = this.screen;
    this.activeBattle = null;
    this.advanceStory(chapterId, heroId, nextNodeId);
  }

  _launchDuel(chId, heroId, duelId, nextNodeId) {
    const spec = this.duelsById.get(duelId);
    if (!spec) return;
    const hasAssist = spec.bondedAssistBondId
      ? (this.state.completedBondIds.includes(spec.bondedAssistBondId) || chId === "ch4")
      : false;
    this.activeDuel = new ClassicDuelState(spec, hasAssist);
    this.duelSlashOverlay = null;
    this.victoryFanfarePlayed = false;
    this.audio.stopVoice({ silent: true });
    this.audio.playSFX("sfx_sword_clash");
    this.screen = { type: "duel", chapterId: chId, heroId, duelId, nextNodeId };
    trackEvent("duel_start", { chapter_id: chId, duel_id: duelId });
    this.syncMusic();
    if (spec.rounds.length > 0) {
      const r0 = spec.rounds[0];
      this.recordDialogue({
        id: `duel_${r0.id}`,
        speakerName: spec.enemyName,
        portrait: spec.enemyPortrait,
        text: r0.enemyTaunt,
        voiceKey: `v_duel_${r0.id}`,
        locationTag: spec.title,
      });
      this.audio.playVoice(`v_duel_${r0.id}`, this.lang);
    }
  }

  retryCurrentDuel() {
    if (this.screen.type !== "duel") return;
    const { chapterId, heroId, duelId, nextNodeId } = this.screen;
    this._launchDuel(chapterId, heroId, duelId, nextNodeId);
    this.onRender();
  }

  finishCurrentDuel() {
    if (this.screen.type !== "duel") return;
    const { chapterId, heroId, nextNodeId } = this.screen;
    this.activeDuel = null;
    this.audio.stopVoice();
    this.advanceStory(chapterId, heroId, nextNodeId);
  }

  completeHeroChapter(heroId, chId) {
    this.state.statuses[`${chId}:${heroId}`] = "completed";
    this.audio.stopVoice();
    trackEvent("hero_complete", { chapter_id: chId, hero_id: heroId });
    const ch = this.chaptersById.get(chId);
    if (ch && ch.isFinale) {
      if (!this.state.completedConvergences.includes(chId)) this.state.completedConvergences.push(chId);
      const ending = this.evaluateEarnedEnding();
      trackEvent("ending_reached", { ending_id: ending.id, language: this.lang });
      this.save();
      this.openFinaleEpilogue();
      return;
    }
    this.screen = { type: "hub" };
    this.syncMusic();
    this.save();
    this.onRender();
  }

  // Convergence
  visibleConvergenceBeats(chId) {
    const ch = this.chaptersById.get(chId);
    if (!ch) return [];
    return ch.convergence.beats.filter(b => !b.requiredRipple || this.state.ripples.includes(b.requiredRipple));
  }

  playVictoryFanfareOnce() {
    if (this.victoryFanfarePlayed) return;
    this.victoryFanfarePlayed = true;
    this.audio.stopVoice({ silent: true });
    this.audio.playMusic("theme_victory_fanfare", { forceRestart: true, loops: false });
  }

  enterConvergence(chId) {
    this.audio.stopVoice({ silent: true });
    this.convergenceBeatIndex = 0;
    this.screen = { type: "convergence", chapterId: chId };
    const beats = this.visibleConvergenceBeats(chId);
    if (beats[0]) {
      this.recordDialogue({
        id: `conv_${beats[0].id}`,
        speakerName: beats[0].speakerName,
        portrait: beats[0].speakerPortrait,
        text: beats[0].text,
        voiceKey: `v_conv_${beats[0].id}`,
        locationTag: this.chaptersById.get(chId).convergence.title,
      });
      this.audio.playVoice(`v_conv_${beats[0].id}`, this.lang);
    }
    this.syncMusic();
    this.onRender();
  }

  advanceConvergenceBeat(chId) {
    this.audio.stopVoice({ silent: true });
    const beats = this.visibleConvergenceBeats(chId);
    if (this.convergenceBeatIndex < beats.length - 1) {
      this.convergenceBeatIndex += 1;
      const b = beats[this.convergenceBeatIndex];
      this.recordDialogue({
        id: `conv_${b.id}`,
        speakerName: b.speakerName,
        portrait: b.speakerPortrait,
        text: b.text,
        voiceKey: `v_conv_${b.id}`,
        locationTag: this.chaptersById.get(chId).convergence.title,
      });
      this.audio.playSFX("sfx_page_turn");
      this.audio.playVoice(`v_conv_${b.id}`, this.lang);
    } else {
      this.audio.stopVoice();
      if (!this.state.completedConvergences.includes(chId)) {
        this.state.completedConvergences.push(chId);
      }
      this.audio.playSFX("sfx_star_chime");
      this.save();
    }
    this.onRender();
  }

  // Fortress HQ
  openFortressHQ(returnTo = null) {
    this.activeBond = null;
    this.hqReturnScreen = returnTo;
    this.screen = { type: "fortressHQ" };
    this.audio.stopVoice();
    this.syncMusic();
    this.onRender();
  }

  leaveFortressHQ() {
    this.audio.stopVoice();
    this.activeBond = null;
    if (this.hqReturnScreen && this.hqReturnScreen.type === "story") {
      const ret = this.hqReturnScreen;
      this.hqReturnScreen = null;
      this.screen = ret;
      this._applyNodeArrival(ret.chapterId, ret.heroId);
      this.syncMusic();
      this.onRender();
      return;
    }
    this.hqReturnScreen = null;
    this.returnToHub();
  }

  startBond(bond) {
    this.audio.stopVoice({ silent: true });
    this.activeBond = bond;
    this.bondBeatIndex = 0;
    this.chosenBondReply = null;
    const b0 = bond.beats[0];
    if (b0) {
      this.recordDialogue({
        id: `bond_${b0.id}`,
        speakerName: b0.speakerName,
        portrait: b0.speakerPortrait,
        text: b0.text,
        voiceKey: `v_bond_${b0.id}`,
        locationTag: bond.locationTag,
      });
      this.audio.playVoice(`v_bond_${b0.id}`, this.lang);
    }
    this.onRender();
  }

  advanceBondBeat() {
    if (!this.activeBond) return;
    this.audio.stopVoice({ silent: true });
    this.bondBeatIndex += 1;
    if (this.bondBeatIndex < this.activeBond.beats.length) {
      const b = this.activeBond.beats[this.bondBeatIndex];
      this.recordDialogue({
        id: `bond_${b.id}`,
        speakerName: b.speakerName,
        portrait: b.speakerPortrait,
        text: b.text,
        voiceKey: `v_bond_${b.id}`,
        locationTag: this.activeBond.locationTag,
      });
      this.audio.playSFX("sfx_page_turn");
      this.audio.playVoice(`v_bond_${b.id}`, this.lang);
    } else {
      this.audio.stopVoice();
    }
    this.onRender();
  }

  completeFiresideBond(bond, choiceRipple = null) {
    if (!this.state.completedBondIds.includes(bond.id)) this.state.completedBondIds.push(bond.id);
    if (bond.rewardUniteId && !this.state.unlockedUniteIds.includes(bond.rewardUniteId)) {
      this.state.unlockedUniteIds.push(bond.rewardUniteId);
    }
    if (bond.grantStarId) this.recruitStar(bond.grantStarId);
    if (choiceRipple && !this.state.ripples.includes(choiceRipple)) this.state.ripples.push(choiceRipple);
    this.activeBond = null;
    this.audio.stopVoice();
    this.audio.playSFX("sfx_star_chime");
    this.save();
    this.onRender();
  }

  selectPerk(perkId) {
    this.state.selectedPerkId = this.state.selectedPerkId === perkId ? null : perkId;
    this.audio.playSFX("sfx_ui_tap");
    this.save();
    this.onRender();
  }

  // Grand Finale Epilogue
  openFinaleEpilogue() {
    this.screen = { type: "epilogue" };
    this.audio.stopVoice();
    this.syncMusic();
    this.onRender();
  }

  evaluateEarnedEnding() {
    const nobleRipples = [
      "helped_feng_dao",
      "rescued_northern_scout",
      "saved_shuiqiu_zhaojuan",
      "secured_bloodless_oath",
      "spared_northern_prisoners",
      "saved_uncle_meng",
      "kept_peace_bowl_oath",
    ];
    const mercyCount = nobleRipples.filter(r => this.state.ripples.includes(r)).length;
    const bonds = this.state.completedBondIds.length;
    if (mercyCount >= 4 && bonds >= 2) {
      return this.data.endings.find(e => e.id === "ending_age_of_peace") || this.data.endings[0];
    }
    if (mercyCount >= 2 || bonds >= 1) {
      return this.data.endings.find(e => e.id === "ending_frost_watchers") || this.data.endings[1] || this.data.endings[0];
    }
    return this.data.endings.find(e => e.id === "ending_unbound_rivers") || this.data.endings[this.data.endings.length - 1];
  }

  _applyNodeArrival(chId, heroId) {
    const node = this.currentNode(chId, heroId);
    if (!node) return;
    if (node.setRipple && !this.state.ripples.includes(node.setRipple)) this.state.ripples.push(node.setRipple);
    if (node.grantStarId) this.recruitStar(node.grantStarId);
    if (node.sfx) this.audio.playSFX(node.sfx);

    if (node.kind === "dialogue" || node.kind === "chapterEnd") {
      const rv = this.resolvedVariant(node);
      const vKey = this.voiceKeyForNode(node);
      this.recordDialogue({
        id: `node_${node.id}`,
        speakerName: node.speakerName,
        portrait: rv?.speakerPortrait || node.speakerPortrait,
        text: rv?.text || node.text,
        voiceKey: vKey,
        locationTag: node.locationBanner,
      });
      this.audio.playVoice(vKey, this.lang);
    } else if (node.kind === "explore" || node.kind === "ritual") {
      const vKey = this.voiceKeyForNode(node);
      this.recordDialogue({
        id: `node_${node.id}`,
        speakerName: node.speakerName,
        portrait: node.speakerPortrait,
        text: node.text,
        voiceKey: vKey,
        locationTag: node.locationBanner,
      });
      this.audio.playVoice(vKey, this.lang);
    } else if (node.kind === "intrigue" && node.intrigue) {
      this.intrigueState = { nodeId: node.id, stageIndex: 0, exposed: false, wrongFeedback: null };
      this.recordDialogue({
        id: `intr_${node.id}_0`,
        speakerName: node.intrigue.speakerName,
        portrait: node.intrigue.speakerPortrait,
        text: node.intrigue.claimQuote,
        voiceKey: `v_intr_${node.id}_0`,
        locationTag: node.locationBanner,
      });
      this.audio.playVoice(`v_intr_${node.id}_0`, this.lang);
    } else {
      this.audio.stopVoice();
    }
  }

  syncMusic() {
    const s = this.screen;
    if (s.type === "opening") {
      this.audio.playMusic("op_three_stars", { loops: false });
    } else if (s.type === "hub") {
      const ch = this.currentChapter;
      const track = ch.id === "ch2" ? "theme_fortress_hq" : ch.id === "ch3" ? "theme_chenqiao_storm" : ch.id === "ch4" ? "theme_epilogue_peace" : "theme_convergence";
      this.audio.playMusic(track, { loops: true });
    } else if (s.type === "fortressHQ") {
      this.audio.playMusic("theme_fortress_hq", { loops: true });
    } else if (s.type === "warBattle") {
      this.audio.playMusic(s.chapterId === "ch4" ? "theme_boss_battle" : "theme_war_battle", { loops: true });
    } else if (s.type === "duel") {
      this.audio.playMusic("theme_duel_1v1", { loops: true });
    } else if (s.type === "convergence") {
      this.audio.playMusic("theme_convergence", { loops: true });
    } else if (s.type === "epilogue") {
      this.audio.playMusic("theme_epilogue_peace", { loops: true });
    } else if (s.type === "story") {
      const node = this.currentNode(s.chapterId, s.heroId);
      const hero = this.heroSpec(s.chapterId, s.heroId);
      this.audio.playMusic(node?.musicTrack || hero.themeTrack, { loops: true });
    }
  }
}
