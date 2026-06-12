import { useEffect, useRef, useState, useCallback } from "react";
import bgCyber from "@/assets/bg-cyber.jpg";
import bgFar from "@/assets/bg-far.jpg";
import bgJungle from "@/assets/bg-jungle.jpg";
import bgSubway from "@/assets/bg-subway.jpg";
import bgArctic from "@/assets/bg-arctic.jpg";
import bgInferno from "@/assets/bg-inferno.jpg";
import bgVoid from "@/assets/bg-void.jpg";


// ---------- Types ----------
type EntityKind =
  | "platform"
  | "wall"
  | "hazard"
  | "boost"
  | "checkpoint"
  | "goal"
  | "shortcut";

interface Entity {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: EntityKind;
  vx?: number;
  hidden?: boolean;
}

interface MusicConfig {
  bass: number[];
  lead: number[];
  tempo: number; // ms per step
  leadType: OscillatorType;
}

interface Level {
  id: string;
  name: string;
  bg: string;
  far: string;
  width: number;
  entities: Entity[];
  spawn: { x: number; y: number };
  par: number;
  tint: string;
  skyTop: string;
  skyBottom: string;
  skyline: string;
  weather: "rain" | "snow" | "embers" | "glitch" | "none";
  music: MusicConfig;
}

// ---------- Level Design ----------
const GROUND = 520;

function makePlatform(x: number, y: number, w: number, h = 32): Entity {
  return { x, y, w, h, kind: "platform" };
}
function makeWall(x: number, y: number, h: number, w = 32): Entity {
  return { x, y, w, h, kind: "wall" };
}
function hz(x: number, y: number, w: number, h = 24): Entity {
  return { x, y, w, h, kind: "hazard" };
}
function boost(x: number, y: number, dir = 1, w = 80): Entity {
  return { x, y, w, h: 16, kind: "boost", vx: dir };
}
function cp(x: number, y: number): Entity {
  return { x, y, w: 64, h: 32, kind: "checkpoint" };
}
function goal(x: number, y: number): Entity {
  return { x, y, w: 48, h: 80, kind: "goal" };
}

// ---- Music presets per stage (escalating energy) ----
const M = {
  chill: { bass: [55, 55, 65.4, 73.4, 55, 55, 49, 73.4], lead: [220, 277, 330, 277, 247, 220, 196, 247], tempo: 240, leadType: "square" as OscillatorType },
  drive: { bass: [65.4, 65.4, 49, 73.4, 65.4, 82.4, 49, 73.4], lead: [261, 329, 392, 329, 293, 261, 246, 329], tempo: 200, leadType: "sawtooth" as OscillatorType },
  dark:  { bass: [41.2, 41.2, 49, 55, 41.2, 49, 36.7, 49], lead: [196, 233, 261, 233, 207, 196, 174, 207], tempo: 180, leadType: "triangle" as OscillatorType },
  rush:  { bass: [82.4, 49, 82.4, 65.4, 82.4, 98, 49, 73.4], lead: [329, 392, 493, 392, 329, 293, 261, 329], tempo: 160, leadType: "sawtooth" as OscillatorType },
  hyper: { bass: [98, 73.4, 98, 65.4, 98, 110, 49, 82.4], lead: [392, 466, 587, 466, 392, 349, 311, 392], tempo: 140, leadType: "square" as OscillatorType },
  jungle:{ bass: [49, 49, 58.3, 65.4, 49, 73.4, 49, 65.4], lead: [196, 246, 293, 246, 220, 196, 174, 220], tempo: 220, leadType: "triangle" as OscillatorType },
  subway:{ bass: [36.7, 36.7, 49, 55, 36.7, 49, 41.2, 55], lead: [174, 207, 246, 207, 184, 174, 155, 184], tempo: 190, leadType: "sawtooth" as OscillatorType },
  arctic:{ bass: [73.4, 65.4, 82.4, 65.4, 73.4, 82.4, 65.4, 98], lead: [293, 349, 440, 349, 329, 293, 261, 329], tempo: 210, leadType: "sine" as OscillatorType },
  inferno:{bass: [110, 82.4, 110, 98, 110, 123.5, 98, 82.4], lead: [440, 523, 622, 523, 466, 440, 392, 466], tempo: 150, leadType: "sawtooth" as OscillatorType },
  glitch:{ bass: [123.5, 98, 130.8, 110, 123.5, 146.8, 98, 110], lead: [493, 587, 698, 587, 523, 493, 440, 523], tempo: 120, leadType: "square" as OscillatorType },
};


const level1: Level = {
  id: "rooftops", name: "CITY ROOFTOPS", bg: bgCyber, far: bgFar,
  width: 6400, spawn: { x: 80, y: GROUND - 80 }, par: 28,
  tint: "#451a5e", skyTop: "#0a0418", skyBottom: "#0a0418",
  skyline: "#160a2e", weather: "rain",
  music: M.chill,
  entities: [
    makePlatform(0, GROUND, 800),
    hz(320, GROUND - 24, 96),
    makePlatform(900, GROUND, 400),
    boost(1000, GROUND - 24),
    makePlatform(1400, GROUND - 80, 300),
    makePlatform(1800, GROUND - 160, 240),
    cp(2100, GROUND - 192),
    makePlatform(2200, GROUND, 500),
    hz(2400, GROUND - 24, 120),
    makeWall(2800, GROUND - 240, 240),
    makePlatform(2850, GROUND - 240, 200),
    makePlatform(3200, GROUND - 120, 240),
    boost(3260, GROUND - 152, 1, 100),
    makePlatform(3600, GROUND, 600),
    hz(3800, GROUND - 24, 60), hz(3920, GROUND - 24, 60),
    makePlatform(4400, GROUND - 60, 200),
    makePlatform(4700, GROUND - 140, 200),
    boost(4750, GROUND - 172),
    makePlatform(5050, GROUND - 80, 300),
    cp(5100, GROUND - 112),
    makePlatform(5450, GROUND, 600),
    hz(5600, GROUND - 24, 100),
    { x: 1500, y: GROUND - 320, w: 160, h: 24, kind: "shortcut", hidden: true },
    goal(6200, GROUND - 80),
  ],
};

const level2: Level = {
  id: "cybercity", name: "CYBER CITY", bg: bgCyber, far: bgFar,
  width: 7200, spawn: { x: 80, y: GROUND - 80 }, par: 34,
  tint: "#1a3a5e", skyTop: "#04081a", skyBottom: "#0a0418",
  skyline: "#0a1a3a", weather: "rain",
  music: M.drive,
  entities: [
    makePlatform(0, GROUND, 500),
    boost(250, GROUND - 24),
    makePlatform(600, GROUND - 80, 200),
    makeWall(900, GROUND - 280, 280),
    makePlatform(950, GROUND - 280, 180),
    makePlatform(1250, GROUND - 180, 200),
    boost(1300, GROUND - 212),
    makePlatform(1600, GROUND, 400),
    hz(1700, GROUND - 24, 80), hz(1820, GROUND - 24, 80),
    makePlatform(2100, GROUND - 60, 180),
    cp(2200, GROUND - 92),
    makePlatform(2350, GROUND - 160, 180),
    makePlatform(2600, GROUND - 260, 220),
    makeWall(2900, GROUND - 360, 360),
    makePlatform(2950, GROUND - 360, 200),
    makePlatform(3250, GROUND - 240, 200),
    boost(3300, GROUND - 272, 1, 100),
    makePlatform(3600, GROUND - 120, 240),
    makePlatform(3950, GROUND, 600),
    hz(4100, GROUND - 24, 60), hz(4220, GROUND - 24, 60), hz(4340, GROUND - 24, 60),
    makePlatform(4700, GROUND - 80, 240),
    boost(4750, GROUND - 112),
    makePlatform(5050, GROUND - 180, 220),
    makePlatform(5350, GROUND - 280, 220),
    cp(5400, GROUND - 312),
    makePlatform(5650, GROUND - 160, 200),
    makePlatform(5950, GROUND, 600),
    hz(6100, GROUND - 24, 140),
    { x: 4500, y: GROUND - 420, w: 160, h: 24, kind: "shortcut", hidden: true },
    goal(6900, GROUND - 80),
  ],
};

const level3: Level = {
  id: "neonsewers", name: "NEON SEWERS", bg: bgSubway, far: bgFar,
  width: 8000, spawn: { x: 80, y: GROUND - 80 }, par: 42,
  tint: "#1a5e3a", skyTop: "#08140c", skyBottom: "#0a0418",
  skyline: "#0a2a14", weather: "none",
  music: M.dark,
  entities: [
    makePlatform(0, GROUND, 400),
    hz(200, GROUND - 24, 80),
    makePlatform(500, GROUND - 40, 200),
    makePlatform(800, GROUND - 100, 160),
    makePlatform(1050, GROUND - 180, 160),
    boost(1100, GROUND - 212),
    makeWall(1350, GROUND - 360, 360),
    makePlatform(1400, GROUND - 360, 200),
    makePlatform(1700, GROUND - 240, 160),
    cp(1780, GROUND - 272),
    makePlatform(1950, GROUND - 140, 160),
    makePlatform(2200, GROUND, 500),
    hz(2300, GROUND - 24, 70), hz(2400, GROUND - 24, 70), hz(2500, GROUND - 24, 70),
    boost(2600, GROUND - 24, 1, 90),
    makePlatform(2800, GROUND - 80, 180),
    makeWall(3050, GROUND - 280, 280),
    makePlatform(3100, GROUND - 280, 180),
    makePlatform(3400, GROUND - 180, 160),
    makePlatform(3650, GROUND - 80, 160),
    hz(3700, GROUND - 104, 100),
    makePlatform(3950, GROUND, 400),
    cp(4100, GROUND - 32),
    hz(4200, GROUND - 24, 60), hz(4300, GROUND - 24, 60),
    makePlatform(4500, GROUND - 100, 180),
    makePlatform(4750, GROUND - 200, 180),
    boost(4800, GROUND - 232, 1, 100),
    makePlatform(5100, GROUND - 120, 200),
    makePlatform(5400, GROUND - 220, 200),
    makePlatform(5700, GROUND - 320, 220),
    makeWall(6000, GROUND - 380, 380),
    makePlatform(6050, GROUND - 380, 200),
    cp(6200, GROUND - 412),
    makePlatform(6400, GROUND - 240, 200),
    makePlatform(6700, GROUND, 600),
    hz(6850, GROUND - 24, 80), hz(6970, GROUND - 24, 80), hz(7090, GROUND - 24, 80),
    boost(7250, GROUND - 24, 1, 100),
    makePlatform(7400, GROUND - 80, 200),
    { x: 4900, y: GROUND - 440, w: 160, h: 24, kind: "shortcut", hidden: true },
    goal(7700, GROUND - 80),
  ],
};

const level4: Level = {
  id: "skylines", name: "VOLT SKYLINES", bg: bgCyber, far: bgFar,
  width: 9000, spawn: { x: 80, y: GROUND - 80 }, par: 50,
  tint: "#5e1a3a", skyTop: "#1a0418", skyBottom: "#0a0418",
  skyline: "#2a0a1e", weather: "rain",
  music: M.rush,
  entities: [
    makePlatform(0, GROUND, 300),
    boost(180, GROUND - 24),
    makePlatform(450, GROUND - 60, 140),
    makePlatform(680, GROUND - 140, 140),
    makePlatform(900, GROUND - 220, 140),
    boost(940, GROUND - 252, 1, 80),
    makeWall(1200, GROUND - 380, 380),
    makePlatform(1250, GROUND - 380, 160),
    makePlatform(1500, GROUND - 280, 140),
    cp(1560, GROUND - 312),
    makePlatform(1750, GROUND - 180, 140),
    makePlatform(2000, GROUND - 80, 140),
    hz(2050, GROUND - 104, 80),
    makePlatform(2250, GROUND, 250),
    hz(2300, GROUND - 24, 90),
    boost(2450, GROUND - 24, 1, 80),
    makePlatform(2650, GROUND - 80, 140),
    makePlatform(2900, GROUND - 180, 140),
    makePlatform(3150, GROUND - 280, 140),
    makeWall(3400, GROUND - 420, 420),
    makePlatform(3450, GROUND - 420, 180),
    cp(3550, GROUND - 452),
    makePlatform(3750, GROUND - 320, 140),
    makePlatform(4000, GROUND - 200, 140),
    boost(4040, GROUND - 232, 1, 80),
    makePlatform(4350, GROUND - 100, 200),
    makePlatform(4650, GROUND, 400),
    hz(4750, GROUND - 24, 70), hz(4850, GROUND - 24, 70), hz(4950, GROUND - 24, 70),
    makePlatform(5150, GROUND - 100, 160),
    makePlatform(5400, GROUND - 220, 160),
    makePlatform(5650, GROUND - 340, 160),
    makeWall(5900, GROUND - 480, 480),
    makePlatform(5950, GROUND - 480, 180),
    cp(6050, GROUND - 512),
    makePlatform(6250, GROUND - 380, 160),
    makePlatform(6500, GROUND - 260, 160),
    makePlatform(6750, GROUND - 140, 160),
    boost(6800, GROUND - 172, 1, 100),
    makePlatform(7100, GROUND, 500),
    hz(7200, GROUND - 24, 60), hz(7300, GROUND - 24, 60), hz(7400, GROUND - 24, 60), hz(7500, GROUND - 24, 60),
    makePlatform(7700, GROUND - 80, 200),
    makePlatform(7980, GROUND - 180, 200),
    cp(8050, GROUND - 212),
    makePlatform(8280, GROUND - 80, 200),
    makePlatform(8550, GROUND, 400),
    { x: 5600, y: GROUND - 540, w: 160, h: 24, kind: "shortcut", hidden: true },
    goal(8800, GROUND - 80),
  ],
};

const level5: Level = {
  id: "thecore", name: "THE CORE", bg: bgInferno, far: bgFar,
  width: 10000, spawn: { x: 80, y: GROUND - 80 }, par: 60,
  tint: "#5e2a1a", skyTop: "#1a0a04", skyBottom: "#0a0204",
  skyline: "#2a0a0a", weather: "embers",
  music: M.hyper,
  entities: [
    makePlatform(0, GROUND, 250),
    hz(160, GROUND - 24, 70),
    boost(280, GROUND - 24, 1, 100),
    makePlatform(500, GROUND - 80, 120),
    makePlatform(700, GROUND - 180, 120),
    makePlatform(900, GROUND - 280, 120),
    boost(930, GROUND - 312, 1, 80),
    makeWall(1180, GROUND - 460, 460),
    makePlatform(1230, GROUND - 460, 150),
    cp(1290, GROUND - 492),
    makePlatform(1450, GROUND - 360, 120),
    makePlatform(1650, GROUND - 260, 120),
    makePlatform(1850, GROUND - 160, 120),
    hz(1900, GROUND - 184, 70),
    makePlatform(2050, GROUND, 200),
    hz(2080, GROUND - 24, 140),
    boost(2270, GROUND - 24, 1, 100),
    makePlatform(2470, GROUND - 100, 140),
    makePlatform(2690, GROUND - 220, 140),
    makeWall(2910, GROUND - 380, 380),
    makePlatform(2960, GROUND - 380, 160),
    makePlatform(3200, GROUND - 260, 120),
    makePlatform(3400, GROUND - 140, 120),
    cp(3460, GROUND - 172),
    hz(3600, GROUND - 164, 70),
    makePlatform(3750, GROUND, 350),
    hz(3820, GROUND - 24, 80), hz(3920, GROUND - 24, 80), hz(4020, GROUND - 24, 80),
    boost(4100, GROUND - 24, 1, 90),
    makePlatform(4280, GROUND - 100, 120),
    makePlatform(4500, GROUND - 220, 120),
    makePlatform(4720, GROUND - 340, 120),
    makeWall(4940, GROUND - 500, 500),
    makePlatform(4990, GROUND - 500, 160),
    cp(5050, GROUND - 532),
    makePlatform(5230, GROUND - 380, 120),
    makePlatform(5430, GROUND - 260, 120),
    makePlatform(5630, GROUND - 140, 120),
    boost(5680, GROUND - 172, 1, 100),
    makePlatform(5950, GROUND, 400),
    hz(6050, GROUND - 24, 70), hz(6160, GROUND - 24, 70), hz(6270, GROUND - 24, 70),
    makePlatform(6450, GROUND - 80, 140),
    makePlatform(6680, GROUND - 200, 140),
    makePlatform(6900, GROUND - 320, 140),
    makeWall(7120, GROUND - 480, 480),
    makePlatform(7170, GROUND - 480, 160),
    cp(7240, GROUND - 512),
    makePlatform(7400, GROUND - 360, 120),
    makePlatform(7600, GROUND - 240, 120),
    makePlatform(7800, GROUND - 120, 120),
    boost(7850, GROUND - 152, 1, 100),
    makePlatform(8100, GROUND, 500),
    hz(8200, GROUND - 24, 60), hz(8300, GROUND - 24, 60), hz(8400, GROUND - 24, 60), hz(8500, GROUND - 24, 60),
    boost(8650, GROUND - 24, 1, 100),
    makePlatform(8850, GROUND - 80, 180),
    makePlatform(9100, GROUND - 200, 180),
    cp(9180, GROUND - 232),
    makePlatform(9400, GROUND - 100, 180),
    makePlatform(9680, GROUND, 320),
    { x: 6300, y: GROUND - 560, w: 160, h: 24, kind: "shortcut", hidden: true },
    goal(9880, GROUND - 80),
  ],
};

// Procedural level generator for stages 6-10 (escalating density + obstacles)
function genLevel(opts: {
  id: string; name: string; bg: string; par: number; width: number;
  tint: string; skyTop: string; skyBottom: string; skyline: string;
  weather: Level["weather"]; music: MusicConfig; difficulty: number;
}): Level {
  const ents: Entity[] = [];
  // RNG seeded by id so layouts are stable
  let seed = 0;
  for (let i = 0; i < opts.id.length; i++) seed = (seed * 31 + opts.id.charCodeAt(i)) | 0;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) | 0; return ((seed >>> 0) % 1000) / 1000; };

  ents.push(makePlatform(0, GROUND, 400));
  let x = 400;
  let lastY = GROUND;
  let cpCount = 0;
  const d = opts.difficulty; // 1..5
  while (x < opts.width - 400) {
    const r = rnd();
    const gap = 80 + rnd() * (80 + d * 20);
    x += gap;
    if (r < 0.35) {
      // ground platform with hazards
      const w = 220 + rnd() * 200;
      ents.push(makePlatform(x, GROUND, w));
      const hzCount = Math.min(4, 1 + Math.floor(d / 2 + rnd() * 2));
      for (let i = 0; i < hzCount; i++) {
        ents.push(hz(x + 40 + i * 70, GROUND - 24, 50 + rnd() * 30));
      }
      if (rnd() < 0.5) ents.push(boost(x + w - 100, GROUND - 24, 1, 80));
      lastY = GROUND; x += w;
    } else if (r < 0.65) {
      // staircase up
      const steps = 3 + Math.floor(rnd() * (2 + d));
      for (let i = 0; i < steps; i++) {
        const py = GROUND - 80 - i * (80 + d * 8);
        ents.push(makePlatform(x + i * 200, py, 140));
        if (rnd() < 0.3 + d * 0.05) ents.push(boost(x + i * 200 + 30, py - 32, 1, 70));
      }
      lastY = GROUND - 80 - (steps - 1) * (80 + d * 8);
      x += steps * 200;
    } else if (r < 0.85) {
      // tall wall + ledge (wall jump)
      const wh = 280 + rnd() * (120 + d * 30);
      ents.push(makeWall(x, GROUND - wh, wh));
      ents.push(makePlatform(x + 50, GROUND - wh, 160));
      lastY = GROUND - wh;
      x += 250;
    } else {
      // air gauntlet
      const segs = 3 + Math.floor(rnd() * (1 + d));
      for (let i = 0; i < segs; i++) {
        const py = lastY - 60 - i * 80 + (i % 2 ? 40 : 0);
        ents.push(makePlatform(x + i * 180, Math.max(GROUND - 520, py), 120));
        if (rnd() < 0.4) ents.push(hz(x + i * 180 + 40, Math.max(GROUND - 520, py) - 24, 50));
      }
      x += segs * 180;
    }
    // checkpoints
    if (x > (cpCount + 1) * (opts.width / 4)) {
      ents.push(cp(x - 60, Math.max(GROUND - 540, lastY - 32)));
      cpCount++;
    }
  }
  // hidden shortcut
  ents.push({ x: opts.width * 0.5, y: GROUND - 480 - d * 20, w: 160, h: 24, kind: "shortcut", hidden: true });
  // goal
  ents.push(makePlatform(opts.width - 300, GROUND, 250));
  ents.push(goal(opts.width - 180, GROUND - 80));

  return {
    id: opts.id, name: opts.name, bg: opts.bg, far: bgFar, width: opts.width,
    spawn: { x: 80, y: GROUND - 80 }, par: opts.par,
    tint: opts.tint, skyTop: opts.skyTop, skyBottom: opts.skyBottom,
    skyline: opts.skyline, weather: opts.weather, music: opts.music,
    entities: ents,
  };
}

const level6 = genLevel({
  id: "neonjungle", name: "NEON JUNGLE", bg: bgJungle, par: 55, width: 9500,
  tint: "#1a5e2a", skyTop: "#02180a", skyBottom: "#04200a",
  skyline: "#0a3a18", weather: "rain", music: M.jungle, difficulty: 3,
});
const level7 = genLevel({
  id: "subway", name: "GHOST SUBWAY", bg: bgSubway, par: 58, width: 10000,
  tint: "#2a0a3a", skyTop: "#080414", skyBottom: "#04020a",
  skyline: "#180a24", weather: "none", music: M.subway, difficulty: 4,
});
const level8 = genLevel({
  id: "arctic", name: "AURORA SPIRES", bg: bgArctic, par: 62, width: 10500,
  tint: "#1a3a8e", skyTop: "#04081a", skyBottom: "#0a0a24",
  skyline: "#0a1a44", weather: "snow", music: M.arctic, difficulty: 4,
});
const level9 = genLevel({
  id: "inferno", name: "INFERNO RIFT", bg: bgInferno, par: 70, width: 11000,
  tint: "#7a1a0a", skyTop: "#1a0402", skyBottom: "#0a0202",
  skyline: "#3a0a08", weather: "embers", music: M.inferno, difficulty: 5,
});
const level10 = genLevel({
  id: "voidcore", name: "THE VOID", bg: bgVoid, par: 80, width: 12000,
  tint: "#3a0a5e", skyTop: "#04010a", skyBottom: "#000004",
  skyline: "#1a0428", weather: "glitch", music: M.glitch, difficulty: 5,
});

const LEVELS: Level[] = [level1, level2, level3, level4, level5, level6, level7, level8, level9, level10];

// ---------- Save ----------
interface SaveData {
  best: Record<string, number>;
  medals: Record<string, "gold" | "silver" | "bronze" | "none">;
  achievements: string[];
  playerName: string;
  lastLevel: number;
  unlocked: number; // highest unlocked level index
  avatarSeed: string;
}
const SAVE_KEY = "ghostline-save-v2";
function loadSave(): SaveData {
  const def: SaveData = { best: {}, medals: {}, achievements: [], playerName: "", lastLevel: 0, unlocked: 0, avatarSeed: "" };
  if (typeof window === "undefined") return def;
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) return { ...def, ...JSON.parse(raw) };
  } catch { /* noop */ }
  return def;
}
function saveSave(s: SaveData) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch { /* noop */ }
}

// ---------- Audio ----------
class Synth {
  ctx: AudioContext | null = null;
  master: GainNode | null = null;
  musicGain: GainNode | null = null;
  musicTimer: number | null = null;
  muted = false;
  init() {
    if (this.ctx) {
      // resume if browser suspended it
      if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
      return;
    }
    const AC = (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext);
    this.ctx = new AC();
    if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.4;
    this.master.connect(this.ctx.destination);
    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 0.22;
    this.musicGain.connect(this.master);
  }
  sfx(freq: number, dur = 0.1, type: OscillatorType = "square", vol = 0.25) {
    if (!this.ctx || !this.master || this.muted) return;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.value = vol;
    g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
    o.connect(g).connect(this.master);
    o.start();
    o.stop(this.ctx.currentTime + dur);
  }
  jump() { this.sfx(420, 0.12, "square"); }
  land() { this.sfx(160, 0.08, "sine", 0.18); }
  boost() { this.sfx(720, 0.16, "sawtooth", 0.3); this.sfx(1080, 0.12, "square", 0.18); }
  hit() { this.sfx(110, 0.3, "sawtooth", 0.4); }
  checkpoint() { this.sfx(660, 0.1, "triangle"); setTimeout(() => this.sfx(990, 0.12, "triangle"), 80); }
  goal() {
    [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.sfx(f, 0.18, "triangle", 0.3), i * 90));
  }
  startMusic(cfg: MusicConfig) {
    this.stopMusic();
    if (!this.ctx || !this.musicGain) return;
    if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
    const ctx = this.ctx;
    const out = this.musicGain;
    let step = 0;
    const tick = () => {
      if (!this.ctx) return;
      const t = ctx.currentTime;
      const bo = ctx.createOscillator();
      const bg = ctx.createGain();
      bo.type = "sawtooth";
      bo.frequency.value = cfg.bass[step % cfg.bass.length];
      bg.gain.setValueAtTime(0.18, t);
      bg.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      bo.connect(bg).connect(out);
      bo.start(t); bo.stop(t + 0.36);
      if (step % 2 === 0) {
        const lo = ctx.createOscillator();
        const lg = ctx.createGain();
        lo.type = cfg.leadType;
        lo.frequency.value = cfg.lead[(step / 2) % cfg.lead.length];
        lg.gain.setValueAtTime(0.06, t);
        lg.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
        lo.connect(lg).connect(out);
        lo.start(t); lo.stop(t + 0.26);
      }
      const noise = ctx.createBufferSource();
      const buf = ctx.createBuffer(1, 2048, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      noise.buffer = buf;
      const hg = ctx.createGain();
      hg.gain.setValueAtTime(0.04, t);
      hg.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      noise.connect(hg).connect(out);
      noise.start(t); noise.stop(t + 0.06);
      step++;
    };
    this.musicTimer = window.setInterval(tick, cfg.tempo);
  }
  stopMusic() {
    if (this.musicTimer) { clearInterval(this.musicTimer); this.musicTimer = null; }
  }
  setMuted(m: boolean) {
    this.muted = m;
    if (this.master) this.master.gain.value = m ? 0 : 0.4;
  }
}

// ---------- Avatar loading ----------
function avatarUrl(seed: string) {
  const s = encodeURIComponent(seed || "runner");
  // Free DiceBear avatars (Adventurer style) — no key needed
  return `https://api.dicebear.com/9.x/adventurer/svg?seed=${s}&backgroundType=solid&backgroundColor=transparent`;
}

// ---------- Game ----------
interface Particle { x: number; y: number; vx: number; vy: number; life: number; max: number; color: string; size: number; }

export function Game() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [levelIdx, setLevelIdx] = useState(0);
  const [running, setRunning] = useState(false);
  const [hud, setHud] = useState({ speed: 0, time: 0, best: 0 });
  const [finished, setFinished] = useState<null | { time: number; medal: string; best: boolean }>(null);
  const [view, setView] = useState<"name" | "menu" | "play">("name");
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const [name, setName] = useState("");
  const synthRef = useRef(new Synth());
  const saveRef = useRef<SaveData>(loadSave());

  const stateRef = useRef({
    px: 0, py: 0, vx: 0, vy: 0, onGround: false, sliding: false, wallDir: 0,
    canDouble: true, sprint: true, facing: 1,
    coyote: 0, jumpBuffer: 0,
    cam: 0, time: 0, startTs: 0, pauseAcc: 0, pauseStart: 0,
    checkpoint: { x: 0, y: 0 },
    particles: [] as Particle[],
    raindrops: [] as { x: number; y: number; v: number }[],
    keys: {} as Record<string, boolean>,
    touch: { left: false, right: false, jump: false, slide: false },
    finished: false,
    paused: false,
    revealedShortcuts: new Set<number>(),
    stageImg: null as HTMLImageElement | null,
    bgFarImg: null as HTMLImageElement | null,
    avatarImg: null as HTMLImageElement | null,
    runPhase: 0,
    flakes: [] as { x: number; y: number; vx: number; vy: number; size: number }[],
    embers: [] as { x: number; y: number; vx: number; vy: number; life: number }[],
    glitchT: 0,
  });

  // Init name view based on save
  useEffect(() => {
    if (saveRef.current.playerName) {
      setName(saveRef.current.playerName);
      setView("menu");
    }
  }, []);

  // Load avatar whenever name available
  useEffect(() => {
    const seed = saveRef.current.avatarSeed || name || "ghost";
    if (!seed) return;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = avatarUrl(seed);
    img.onload = () => { stateRef.current.avatarImg = img; };
  }, [name, view]);

  const startLevel = useCallback((idx: number) => {
    const lvl = LEVELS[idx];
    const s = stateRef.current;
    s.px = lvl.spawn.x; s.py = lvl.spawn.y;
    s.vx = 0; s.vy = 0;
    s.cam = 0; s.time = 0; s.startTs = performance.now(); s.pauseAcc = 0;
    s.checkpoint = { x: lvl.spawn.x, y: lvl.spawn.y };
    s.particles = []; s.finished = false; s.paused = false;
    s.revealedShortcuts = new Set();
    s.raindrops = (lvl.weather === "rain") ? Array.from({ length: 140 }, () => ({
      x: Math.random() * 1200, y: Math.random() * 700, v: 9 + Math.random() * 6,
    })) : [];
    s.flakes = (lvl.weather === "snow") ? Array.from({ length: 120 }, () => ({
      x: Math.random() * 1200, y: Math.random() * 700,
      vx: -20 + Math.random() * 10, vy: 30 + Math.random() * 30,
      size: 2 + Math.random() * 3,
    })) : [];
    s.embers = (lvl.weather === "embers") ? Array.from({ length: 80 }, () => ({
      x: Math.random() * 1200, y: 200 + Math.random() * 500,
      vx: -10 + Math.random() * 20, vy: -20 - Math.random() * 40,
      life: Math.random(),
    })) : [];
    // load stage bg
    s.stageImg = null;
    const img = new Image();
    img.src = lvl.bg;
    img.onload = () => { stateRef.current.stageImg = img; };
    setLevelIdx(idx);
    setFinished(null);
    setPaused(false);
    setView("play");
    setRunning(true);
    saveRef.current.lastLevel = idx;
    saveSave(saveRef.current);
    synthRef.current.init();
    synthRef.current.startMusic(lvl.music);
  }, []);

  const resetToCheckpoint = useCallback(() => {
    const s = stateRef.current;
    s.px = s.checkpoint.x; s.py = s.checkpoint.y;
    s.vx = 0; s.vy = 0;
    synthRef.current.hit();
  }, []);

  const togglePause = useCallback(() => {
    const s = stateRef.current;
    if (!running || s.finished) return;
    if (!s.paused) {
      s.paused = true;
      s.pauseStart = performance.now();
      setPaused(true);
      synthRef.current.stopMusic();
    } else {
      s.paused = false;
      s.pauseAcc += performance.now() - s.pauseStart;
      setPaused(false);
      synthRef.current.startMusic(LEVELS[levelIdx].music);
    }
  }, [running, levelIdx]);

  // input
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const s = stateRef.current;
      if (e.code === "Escape") { e.preventDefault(); togglePause(); return; }
      s.keys[e.code] = true;
      if (e.code === "KeyR") resetToCheckpoint();
      if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) e.preventDefault();
      if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") s.jumpBuffer = 0.12;
    };
    const up = (e: KeyboardEvent) => { stateRef.current.keys[e.code] = false; };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); };
  }, [resetToCheckpoint, togglePause]);

  // load far bg image (used across all stages)
  useEffect(() => {
    const b = new Image(); b.src = bgFar; b.onload = () => { stateRef.current.bgFarImg = b; };
  }, []);

  // game loop
  useEffect(() => {
    if (!running) return;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    let raf = 0;
    let last = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const loop = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      if (!stateRef.current.paused) {
        update(dt);
      }
      render();
      raf = requestAnimationFrame(loop);
    };

    function update(dt: number) {
      const s = stateRef.current;
      if (s.finished) return;
      const lvl = LEVELS[levelIdx];

      // Difficulty scaling: gravity & speed cap rise with stage
      const diff = 1 + levelIdx * 0.05;

      const k = s.keys;
      const t = s.touch;
      const left = k["ArrowLeft"] || k["KeyA"] || t.left;
      const right = k["ArrowRight"] || k["KeyD"] || t.right;
      const slideKey = k["ArrowDown"] || k["KeyS"] || k["ShiftLeft"] || t.slide;

      const ACCEL = 1400 * diff;
      const SPRINT_MAX = 720 * diff;
      const FRICTION = 1600;
      const GRAVITY = 2200 * diff;
      const JUMP_V = -780;
      const WALLJUMP_VX = 520;
      const WALLJUMP_VY = -720;

      const targetMax = s.sliding ? 900 * diff : SPRINT_MAX;
      if (left) { s.vx -= ACCEL * dt; s.facing = -1; }
      else if (right) { s.vx += ACCEL * dt; s.facing = 1; }
      else {
        const fric = (s.onGround ? FRICTION : FRICTION * 0.3) * dt;
        if (s.vx > fric) s.vx -= fric;
        else if (s.vx < -fric) s.vx += fric;
        else s.vx = 0;
      }
      s.vx = Math.max(-targetMax, Math.min(targetMax, s.vx));

      if (slideKey && s.onGround && Math.abs(s.vx) > 200) s.sliding = true;
      else if (!slideKey) s.sliding = false;

      s.jumpBuffer -= dt;
      s.coyote -= dt;
      const wantJump = s.jumpBuffer > 0;
      if (wantJump) {
        if (s.onGround || s.coyote > 0) {
          s.vy = JUMP_V; s.onGround = false; s.coyote = 0; s.jumpBuffer = 0;
          s.canDouble = true; synthRef.current.jump(); spawnDust(s, 8);
        } else if (s.wallDir !== 0) {
          s.vy = WALLJUMP_VY; s.vx = -s.wallDir * WALLJUMP_VX; s.jumpBuffer = 0;
          s.canDouble = true; synthRef.current.jump(); spawnDust(s, 10);
        } else if (s.canDouble) {
          s.vy = JUMP_V * 0.85; s.canDouble = false; s.jumpBuffer = 0;
          synthRef.current.jump(); spawnDust(s, 6);
        }
      }

      const grav = s.wallDir !== 0 && s.vy > 0 ? GRAVITY * 0.35 : GRAVITY;
      s.vy += grav * dt;
      if (s.vy > 1400) s.vy = 1400;

      s.px += s.vx * dt;
      s.wallDir = 0;
      const pw = 28, ph = s.sliding ? 28 : 56;
      for (const e of lvl.entities) {
        if (e.kind === "hazard" || e.kind === "boost" || e.kind === "checkpoint" || e.kind === "goal") continue;
        if (aabb(s.px - pw/2, s.py - ph, pw, ph, e.x, e.y, e.w, e.h)) {
          if (s.vx > 0) { s.px = e.x - pw/2; s.wallDir = 1; }
          else if (s.vx < 0) { s.px = e.x + e.w + pw/2; s.wallDir = -1; }
          s.vx = 0;
        }
      }

      s.py += s.vy * dt;
      const wasGround = s.onGround;
      s.onGround = false;
      for (const e of lvl.entities) {
        if (e.kind === "boost" || e.kind === "checkpoint" || e.kind === "goal") continue;
        if (e.kind === "hazard") {
          if (aabb(s.px - pw/2, s.py - ph, pw, ph, e.x, e.y, e.w, e.h)) {
            spawnSpark(s, 24, "#ff3060"); resetToCheckpoint(); return;
          }
          continue;
        }
        if (aabb(s.px - pw/2, s.py - ph, pw, ph, e.x, e.y, e.w, e.h)) {
          if (s.vy > 0) {
            s.py = e.y; s.onGround = true; s.coyote = 0.1; s.canDouble = true;
            const idx = lvl.entities.indexOf(e);
            if (e.kind === "shortcut" && !s.revealedShortcuts.has(idx)) {
              s.revealedShortcuts.add(idx);
              synthRef.current.checkpoint();
            }
          } else if (s.vy < 0) {
            s.py = e.y + e.h + ph;
          }
          s.vy = 0;
        }
      }
      if (!wasGround && s.onGround) { synthRef.current.land(); spawnDust(s, 6); }

      for (const e of lvl.entities) {
        if (e.kind === "boost" && aabb(s.px - pw/2, s.py - ph, pw, ph, e.x, e.y, e.w, e.h)) {
          s.vx = (e.vx ?? 1) * 980 * diff;
          s.vy = Math.min(s.vy, -200);
          synthRef.current.boost(); spawnSpark(s, 16, "#00f0ff");
        }
        if (e.kind === "checkpoint" && aabb(s.px - pw/2, s.py - ph, pw, ph, e.x, e.y, e.w, e.h)) {
          if (s.checkpoint.x !== e.x) {
            s.checkpoint = { x: e.x + 32, y: e.y - 10 };
            synthRef.current.checkpoint(); spawnSpark(s, 12, "#ffe066");
          }
        }
        if (e.kind === "goal" && aabb(s.px - pw/2, s.py - ph, pw, ph, e.x, e.y, e.w, e.h)) {
          finishLevel(); return;
        }
      }

      if (s.py > 900) resetToCheckpoint();

      const targetCam = Math.max(0, Math.min(lvl.width - canvas.clientWidth, s.px - canvas.clientWidth * 0.35));
      s.cam += (targetCam - s.cam) * Math.min(1, dt * 8);

      for (const p of s.particles) {
        p.x += p.vx * dt; p.y += p.vy * dt;
        p.vy += 600 * dt; p.life -= dt;
      }
      s.particles = s.particles.filter(p => p.life > 0);

      const cw = canvas.clientWidth;
      for (const r of s.raindrops) {
        r.y += r.v * 60 * dt; r.x -= 60 * dt;
        if (r.y > 700) { r.y = -20; r.x = Math.random() * (cw + 200); }
        if (r.x < -20) r.x = cw + 20;
      }
      for (const f of s.flakes) {
        f.y += f.vy * dt; f.x += f.vx * dt + Math.sin(f.y * 0.02) * 0.5;
        if (f.y > 700) { f.y = -10; f.x = Math.random() * (cw + 200); }
        if (f.x < -10) f.x = cw + 10;
      }
      for (const e of s.embers) {
        e.x += e.vx * dt; e.y += e.vy * dt; e.life -= dt * 0.4;
        if (e.life <= 0 || e.y < -10) {
          e.x = Math.random() * cw; e.y = 700; e.life = 1;
          e.vx = -10 + Math.random() * 20; e.vy = -20 - Math.random() * 40;
        }
      }
      s.glitchT += dt;

      // run animation phase
      s.runPhase += dt * (8 + Math.abs(s.vx) / 60);

      s.time = (performance.now() - s.startTs - s.pauseAcc) / 1000;
      const speed = Math.round(Math.abs(s.vx));
      const best = saveRef.current.best[lvl.id] ?? 0;
      setHud({ speed, time: s.time, best });
    }

    function finishLevel() {
      const s = stateRef.current;
      s.finished = true;
      const lvl = LEVELS[levelIdx];
      const time = s.time;
      const prev = saveRef.current.best[lvl.id];
      const isBest = !prev || time < prev;
      if (isBest) saveRef.current.best[lvl.id] = time;
      let medal: "gold" | "silver" | "bronze" = "bronze";
      if (time <= lvl.par * 0.85) medal = "gold";
      else if (time <= lvl.par) medal = "silver";
      saveRef.current.medals[lvl.id] = medal;
      const ach = new Set(saveRef.current.achievements);
      ach.add(`finish-${lvl.id}`);
      if (medal === "gold") ach.add(`gold-${lvl.id}`);
      if (s.revealedShortcuts.size > 0) ach.add(`shortcut-${lvl.id}`);
      saveRef.current.achievements = [...ach];
      saveRef.current.unlocked = Math.max(saveRef.current.unlocked, Math.min(LEVELS.length - 1, levelIdx + 1));
      saveSave(saveRef.current);
      synthRef.current.goal();
      synthRef.current.stopMusic();
      setFinished({ time, medal, best: isBest });
    }

    function render() {
      const s = stateRef.current;
      const lvl = LEVELS[levelIdx];
      const W = canvas.clientWidth, H = canvas.clientHeight;

      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, lvl.skyTop);
      grad.addColorStop(0.55, lvl.tint);
      grad.addColorStop(1, lvl.skyBottom);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // distant city silhouette (procedural, per-stage tint)
      drawSkyline(ctx, s.cam * 0.1, W, H, lvl.skyline, 0.55);
      drawSkyline(ctx, s.cam * 0.25, W, H, lvl.skyline, 0.75);

      const farImg = s.bgFarImg;
      if (farImg) drawParallax(farImg, s.cam * 0.15, H * 0.05, W, H * 0.55, 0.35);
      const cyImg = s.stageImg;
      if (cyImg) drawParallax(cyImg, s.cam * 0.35, H * 0.1, W, H * 0.7, 0.85);

      // weather
      if (lvl.weather === "rain") {
        ctx.strokeStyle = "rgba(180,200,255,0.35)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (const r of s.raindrops) {
          ctx.moveTo(r.x, r.y);
          ctx.lineTo(r.x - 4, r.y + 14);
        }
        ctx.stroke();
      } else if (lvl.weather === "snow") {
        ctx.fillStyle = "rgba(230,240,255,0.85)";
        for (const f of s.flakes) {
          ctx.fillRect(f.x, f.y, f.size, f.size);
        }
      } else if (lvl.weather === "embers") {
        for (const e of s.embers) {
          ctx.globalAlpha = e.life;
          ctx.fillStyle = "#ff8030";
          ctx.fillRect(e.x, e.y, 3, 3);
        }
        ctx.globalAlpha = 1;
      } else if (lvl.weather === "glitch") {
        // horizontal scan glitches
        const t = performance.now();
        for (let i = 0; i < 6; i++) {
          const y = ((t / 30 + i * 113) % H);
          ctx.fillStyle = i % 2 ? "rgba(255,43,214,0.08)" : "rgba(0,240,255,0.08)";
          ctx.fillRect(0, y, W, 2 + (i % 3));
        }
      }

      ctx.save();
      ctx.translate(-s.cam, 0);

      for (let i = 0; i < lvl.entities.length; i++) {
        const e = lvl.entities[i];
        if (e.kind === "shortcut" && !s.revealedShortcuts.has(i)) {
          ctx.fillStyle = "rgba(0,240,255,0.08)";
          ctx.fillRect(e.x, e.y, e.w, e.h);
          continue;
        }
        drawEntity(ctx, e);
      }

      drawPlayer(ctx, s);

      for (const p of s.particles) {
        ctx.globalAlpha = Math.max(0, p.life / p.max);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }
      ctx.globalAlpha = 1;

      ctx.restore();

      if (Math.abs(s.vx) > 600) {
        ctx.strokeStyle = "rgba(255,80,200,0.25)";
        ctx.lineWidth = 2;
        for (let i = 0; i < 12; i++) {
          const y = (i / 12) * H + ((performance.now() / 5 + i * 30) % 60);
          ctx.beginPath();
          ctx.moveTo(0, y); ctx.lineTo(60 + Math.random() * 30, y);
          ctx.stroke();
        }
      }

      function drawParallax(img: HTMLImageElement, off: number, y: number, w: number, h: number, alpha = 1) {
        ctx.globalAlpha = alpha;
        const iw = w * 1.2;
        const ox = -(off % iw);
        for (let x = ox - iw; x < w + iw; x += iw) {
          ctx.drawImage(img, x, y, iw, h);
        }
        ctx.globalAlpha = 1;
      }
    }

    function drawSkyline(ctx: CanvasRenderingContext2D, off: number, W: number, H: number, color: string, alpha: number) {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      const baseY = H * 0.65;
      const seg = 60;
      const o = off % seg;
      for (let x = -o; x < W + seg; x += seg) {
        // deterministic pseudo-random height by x
        const seed = Math.floor((x + off) / seg);
        const r = Math.abs(Math.sin(seed * 12.9898) * 43758.5453);
        const hh = (r - Math.floor(r)) * 160 + 60;
        ctx.fillRect(x, baseY - hh, seg - 4, hh);
        // windows
        ctx.fillStyle = "rgba(255,200,120,0.15)";
        for (let wy = baseY - hh + 8; wy < baseY - 8; wy += 14) {
          ctx.fillRect(x + 6, wy, 4, 4);
          ctx.fillRect(x + 16, wy, 4, 4);
          ctx.fillRect(x + 26, wy, 4, 4);
        }
        ctx.fillStyle = color;
      }
      ctx.globalAlpha = 1;
    }

    function drawEntity(ctx: CanvasRenderingContext2D, e: Entity) {
      switch (e.kind) {
        case "platform":
        case "shortcut": {
          const g = ctx.createLinearGradient(0, e.y, 0, e.y + e.h);
          g.addColorStop(0, "#3a3a48"); g.addColorStop(0.5, "#26262e"); g.addColorStop(1, "#15151a");
          ctx.fillStyle = g;
          ctx.fillRect(e.x, e.y, e.w, e.h);
          ctx.fillStyle = e.kind === "shortcut" ? "#00f0ff" : "#ff2bd6";
          ctx.shadowColor = ctx.fillStyle as string; ctx.shadowBlur = 12;
          ctx.fillRect(e.x, e.y, e.w, 2);
          ctx.shadowBlur = 0;
          ctx.strokeStyle = "rgba(255,255,255,0.05)";
          for (let x = e.x; x < e.x + e.w; x += 40) {
            ctx.beginPath(); ctx.moveTo(x, e.y); ctx.lineTo(x, e.y + e.h); ctx.stroke();
          }
          break;
        }
        case "wall": {
          const g = ctx.createLinearGradient(e.x, 0, e.x + e.w, 0);
          g.addColorStop(0, "#2a1a3a"); g.addColorStop(1, "#1a0f25");
          ctx.fillStyle = g; ctx.fillRect(e.x, e.y, e.w, e.h);
          ctx.fillStyle = "#ff2bd6";
          ctx.shadowColor = "#ff2bd6"; ctx.shadowBlur = 10;
          ctx.fillRect(e.x, e.y, 2, e.h); ctx.fillRect(e.x + e.w - 2, e.y, 2, e.h);
          ctx.shadowBlur = 0;
          break;
        }
        case "hazard": {
          ctx.fillStyle = "#1a1a22";
          ctx.fillRect(e.x, e.y + e.h - 6, e.w, 6);
          ctx.strokeStyle = "#7df9ff";
          ctx.shadowColor = "#7df9ff"; ctx.shadowBlur = 14;
          ctx.lineWidth = 2;
          ctx.beginPath();
          const t = performance.now() / 60;
          for (let x = e.x; x < e.x + e.w; x += 4) {
            const yy = e.y + e.h - 6 - 12 - Math.sin((x + t) * 0.5) * 6 - Math.random() * 4;
            if (x === e.x) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
          }
          ctx.stroke(); ctx.shadowBlur = 0;
          break;
        }
        case "boost": {
          const t = (performance.now() / 200) % 1;
          ctx.fillStyle = "#003244"; ctx.fillRect(e.x, e.y, e.w, e.h);
          ctx.fillStyle = "#00f0ff";
          ctx.shadowColor = "#00f0ff"; ctx.shadowBlur = 16;
          for (let i = 0; i < 3; i++) {
            const a = ((t + i / 3) % 1);
            ctx.globalAlpha = 1 - a;
            ctx.fillRect(e.x + 6 + a * (e.w - 18), e.y + 4, 10, e.h - 8);
          }
          ctx.globalAlpha = 1; ctx.shadowBlur = 0;
          break;
        }
        case "checkpoint": {
          ctx.fillStyle = "#2a2030";
          ctx.fillRect(e.x + e.w/2 - 3, e.y, 6, e.h);
          ctx.fillStyle = "#ffe066";
          ctx.shadowColor = "#ffe066"; ctx.shadowBlur = 14;
          ctx.beginPath();
          ctx.moveTo(e.x + e.w/2 + 3, e.y + 4);
          ctx.lineTo(e.x + e.w + 12, e.y + 12);
          ctx.lineTo(e.x + e.w/2 + 3, e.y + 22);
          ctx.fill(); ctx.shadowBlur = 0;
          break;
        }
        case "goal": {
          ctx.fillStyle = "#1a1a22";
          ctx.fillRect(e.x + e.w/2 - 3, e.y, 6, e.h);
          const g = ctx.createLinearGradient(e.x, e.y, e.x + e.w, e.y + 40);
          g.addColorStop(0, "#00f0ff"); g.addColorStop(1, "#ff2bd6");
          ctx.fillStyle = g;
          ctx.shadowColor = "#ff2bd6"; ctx.shadowBlur = 24;
          ctx.fillRect(e.x + e.w/2, e.y + 4, 40, 28);
          ctx.shadowBlur = 0;
          ctx.fillStyle = "#fff";
          ctx.font = "bold 14px Orbitron, sans-serif";
          ctx.fillText("END", e.x + e.w/2 + 6, e.y + 24);
          break;
        }
      }
    }

    function drawPlayer(ctx: CanvasRenderingContext2D, s: typeof stateRef.current) {
      const x = s.px, y = s.py;
      const h = s.sliding ? 30 : 60;
      const w = 30;
      // shadow / trail
      ctx.fillStyle = "rgba(0,240,255,0.18)";
      ctx.beginPath();
      ctx.ellipse(x, y - 2, 22 + Math.abs(s.vx) / 30, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      const bob = s.onGround && Math.abs(s.vx) > 50 ? Math.sin(s.runPhase) * 2 : 0;
      const tilt = s.onGround ? 0 : Math.max(-0.25, Math.min(0.25, s.vx / 3000));

      ctx.save();
      ctx.translate(x, y - h/2 + bob);
      ctx.rotate(tilt);
      if (s.facing < 0) ctx.scale(-1, 1);

      // neon body suit behind avatar
      const bg = ctx.createLinearGradient(-w/2, -h/2, w/2, h/2);
      bg.addColorStop(0, "#ff2bd6"); bg.addColorStop(1, "#7d2bff");
      ctx.fillStyle = bg;
      ctx.shadowColor = "#ff2bd6"; ctx.shadowBlur = 14;
      roundRect(ctx, -w/2, -h/2, w, h, 8);
      ctx.fill();
      ctx.shadowBlur = 0;

      // avatar head (DiceBear)
      if (s.avatarImg) {
        const headSize = s.sliding ? 28 : 36;
        const headY = -h/2 + (s.sliding ? 0 : -4);
        ctx.drawImage(s.avatarImg, -headSize/2, headY, headSize, headSize);
      } else {
        ctx.fillStyle = "#ffd9b3";
        ctx.beginPath(); ctx.arc(0, -h/2 + 4, 12, 0, Math.PI * 2); ctx.fill();
      }

      // running legs (animated)
      if (!s.sliding) {
        const t = s.runPhase;
        const leg = s.onGround ? Math.sin(t) * 8 : 4;
        ctx.fillStyle = "#0a0214";
        ctx.fillRect(-9, h/2 - 6, 6, 8 + leg);
        ctx.fillRect(3, h/2 - 6, 6, 8 - leg);
        // arms
        const arm = s.onGround ? Math.sin(t + Math.PI) * 6 : -4;
        ctx.fillStyle = "#ff2bd6";
        ctx.fillRect(-w/2 - 2, -4 + arm, 4, 14);
        ctx.fillRect(w/2 - 2, -4 - arm, 4, 14);
      }

      ctx.restore();
    }

    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, [running, levelIdx, resetToCheckpoint]);

  // mute toggle
  useEffect(() => { synthRef.current.setMuted(muted); }, [muted]);

  const fmt = (t: number) => t.toFixed(2);
  const lvl = LEVELS[levelIdx];
  const best = saveRef.current.best[lvl.id];

  const submitName = () => {
    const n = name.trim().slice(0, 16) || "Runner";
    saveRef.current.playerName = n;
    saveRef.current.avatarSeed = saveRef.current.avatarSeed || n + "-" + Math.floor(Math.random() * 9999);
    saveSave(saveRef.current);
    setName(n);
    setView("menu");
  };

  const rerollAvatar = () => {
    saveRef.current.avatarSeed = name + "-" + Math.floor(Math.random() * 99999);
    saveSave(saveRef.current);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = avatarUrl(saveRef.current.avatarSeed);
    img.onload = () => { stateRef.current.avatarImg = img; };
    // force re-render of name preview
    setName(n => n + " ");
    setTimeout(() => setName(n => n.trim()), 0);
  };

  const exitToMenu = () => {
    setView("menu"); setFinished(null); setRunning(false); setPaused(false);
    synthRef.current.stopMusic();
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-background select-none">
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* HUD */}
      {running && view === "play" && !paused && (
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-4 left-4 font-display">
            <div className="text-[color:var(--neon-cyan)] text-xs tracking-[0.3em]">SPEED</div>
            <div className="text-white text-4xl font-black drop-shadow-[0_0_10px_rgba(0,240,255,0.6)]">{hud.speed}</div>
            <div className="text-[color:var(--neon-cyan)] text-xs tracking-[0.3em] mt-2">TIME</div>
            <div className="text-white text-3xl font-black drop-shadow-[0_0_10px_rgba(0,240,255,0.6)]">{fmt(hud.time)}</div>
            <div className="text-[color:var(--neon-cyan)] text-xs tracking-[0.3em] mt-2">BEST</div>
            <div className="text-white/80 text-xl font-bold">{best ? fmt(best) : "--"}</div>
          </div>
          <div className="absolute top-4 right-4 text-right font-display">
            <div className="text-[color:var(--neon-pink)] text-2xl font-black tracking-widest drop-shadow-[0_0_10px_rgba(255,43,214,0.7)]">GHOSTLINE</div>
            <div className="text-white/70 text-xs tracking-[0.3em]">{lvl.name} · STAGE {levelIdx + 1}</div>
            <div className="text-white/60 text-[10px] tracking-[0.3em] mt-1">{saveRef.current.playerName}</div>
          </div>
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 text-white/60 text-xs tracking-widest hidden md:block">
            A/D MOVE · SPACE JUMP (×2) · S/SHIFT SLIDE · WALL JUMP · R RESET · ESC PAUSE
          </div>
        </div>
      )}

      {/* Mobile controls */}
      {running && view === "play" && !paused && (
        <div className="absolute inset-x-0 bottom-0 p-4 flex justify-between md:hidden pointer-events-none">
          <div className="flex gap-3 pointer-events-auto">
            <TouchBtn label="◀" onDown={() => (stateRef.current.touch.left = true)} onUp={() => (stateRef.current.touch.left = false)} />
            <TouchBtn label="▶" onDown={() => (stateRef.current.touch.right = true)} onUp={() => (stateRef.current.touch.right = false)} />
          </div>
          <div className="flex gap-3 pointer-events-auto">
            <TouchBtn label="≡" onDown={togglePause} onUp={() => {}} />
            <TouchBtn label="SLIDE" onDown={() => (stateRef.current.touch.slide = true)} onUp={() => (stateRef.current.touch.slide = false)} />
            <TouchBtn label="JUMP" onDown={() => { stateRef.current.touch.jump = true; stateRef.current.jumpBuffer = 0.12; }} onUp={() => (stateRef.current.touch.jump = false)} />
          </div>
        </div>
      )}

      {/* Name entry */}
      {view === "name" && (
        <div className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_30%_30%,rgba(255,43,214,0.25),transparent_60%),radial-gradient(circle_at_70%_70%,rgba(0,240,255,0.2),transparent_60%)] backdrop-blur-sm">
          <div className="text-center max-w-md px-6">
            <div className="text-[color:var(--neon-cyan)] text-xs tracking-[0.5em] mb-2">N1CKAR PRESENTS</div>
            <h1 className="font-display text-6xl md:text-7xl font-black tracking-tight">
              <span className="bg-gradient-to-r from-[color:var(--neon-pink)] via-[color:var(--neon-purple)] to-[color:var(--neon-cyan)] bg-clip-text text-transparent drop-shadow-[0_0_30px_rgba(255,43,214,0.5)]">
                GHOSTLINE
              </span>
            </h1>
            <p className="text-white/70 mt-3 tracking-widest text-sm">ENTER YOUR RUNNER NAME</p>
            <form onSubmit={(e) => { e.preventDefault(); submitName(); }} className="mt-6 flex flex-col items-center gap-4">
              <input
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={16}
                placeholder="GHOST"
                className="w-full bg-black/50 border border-[color:var(--neon-cyan)]/50 focus:border-[color:var(--neon-cyan)] outline-none px-4 py-3 text-white text-center text-2xl tracking-[0.3em] font-display"
              />
              <button type="submit" className="px-8 py-3 border border-[color:var(--neon-pink)] text-white hover:bg-[color:var(--neon-pink)]/20 tracking-[0.3em] font-display">
                ENTER THE GRID
              </button>
            </form>
            <div className="mt-6 text-[10px] text-white/40 tracking-[0.3em]">DEVELOPED BY N1CKAR</div>
          </div>
        </div>
      )}

      {/* Menu */}
      {view === "menu" && (
        <div className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_30%_30%,rgba(255,43,214,0.25),transparent_60%),radial-gradient(circle_at_70%_70%,rgba(0,240,255,0.2),transparent_60%)] backdrop-blur-sm overflow-y-auto py-8">
          <div className="text-center max-w-xl w-full px-6">
            <div className="text-[color:var(--neon-cyan)] text-xs tracking-[0.5em] mb-2">N1CKAR PRESENTS</div>
            <h1 className="font-display text-5xl md:text-7xl font-black tracking-tight">
              <span className="bg-gradient-to-r from-[color:var(--neon-pink)] via-[color:var(--neon-purple)] to-[color:var(--neon-cyan)] bg-clip-text text-transparent drop-shadow-[0_0_30px_rgba(255,43,214,0.5)]">
                GHOSTLINE
              </span>
            </h1>
            <p className="text-white/70 mt-2 tracking-widest text-sm">CYBER PARKOUR SPEEDRUN</p>

            {/* Player card */}
            <div className="mt-5 flex items-center justify-center gap-4 px-4 py-3 bg-black/40 border border-[color:var(--neon-cyan)]/30">
              <img
                src={avatarUrl(saveRef.current.avatarSeed || saveRef.current.playerName || "ghost")}
                alt="avatar"
                className="w-14 h-14 rounded-full bg-black/40 border border-[color:var(--neon-cyan)]/50"
              />
              <div className="text-left flex-1">
                <div className="text-[10px] text-[color:var(--neon-cyan)] tracking-[0.3em]">RUNNER</div>
                <div className="text-xl font-display text-white tracking-wider">{saveRef.current.playerName}</div>
              </div>
              <button onClick={rerollAvatar} className="text-[10px] text-white/70 hover:text-white border border-white/20 px-3 py-2 tracking-widest font-display">REROLL</button>
              <button onClick={() => setView("name")} className="text-[10px] text-white/70 hover:text-white border border-white/20 px-3 py-2 tracking-widest font-display">EDIT</button>
            </div>

            {/* Continue */}
            {saveRef.current.unlocked > 0 && (
              <button
                onClick={() => startLevel(saveRef.current.lastLevel)}
                className="mt-4 w-full px-6 py-4 border-2 border-[color:var(--neon-cyan)] bg-[color:var(--neon-cyan)]/10 hover:bg-[color:var(--neon-cyan)]/20 transition-all font-display tracking-[0.3em]"
              >
                <div className="text-xs text-[color:var(--neon-cyan)]">CONTINUE</div>
                <div className="text-2xl font-black text-white">{LEVELS[saveRef.current.lastLevel].name}</div>
              </button>
            )}

            <div className="mt-4 grid gap-2">
              {LEVELS.map((l, i) => {
                const b = saveRef.current.best[l.id];
                const m = saveRef.current.medals[l.id];
                const locked = i > saveRef.current.unlocked;
                return (
                  <button
                    key={l.id}
                    disabled={locked}
                    onClick={() => !locked && startLevel(i)}
                    className={`group relative px-5 py-3 border transition-all text-left font-display ${
                      locked
                        ? "border-white/10 bg-black/20 opacity-50 cursor-not-allowed"
                        : "border-[color:var(--neon-pink)]/40 hover:border-[color:var(--neon-pink)] bg-black/40 hover:bg-black/60"
                    }`}
                    style={!locked ? { boxShadow: "inset 0 0 30px rgba(255,43,214,0.1)" } : undefined}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-[10px] text-[color:var(--neon-cyan)] tracking-[0.3em]">STAGE {i + 1} {locked && "· LOCKED"}</div>
                        <div className="text-lg font-black text-white tracking-wider">{l.name}</div>
                        <div className="text-[10px] text-white/40 tracking-widest">PAR {l.par}s · DIFF {"●".repeat(i + 1)}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] text-white/50 tracking-widest">BEST</div>
                        <div className="text-lg font-bold text-white">{b ? `${b.toFixed(2)}s` : "--"}</div>
                        {m && <div className="text-[10px] mt-0.5" style={{ color: m === "gold" ? "#ffd24a" : m === "silver" ? "#d0d0e0" : "#c98a5a" }}>● {m.toUpperCase()}</div>}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex items-center justify-center gap-4 text-xs text-white/50 tracking-widest">
              <button onClick={() => setMuted(m => !m)} className="hover:text-white transition-colors">
                {muted ? "🔇 SOUND OFF" : "🔊 SOUND ON"}
              </button>
              <span>·</span>
              <span>ACHIEVEMENTS: {saveRef.current.achievements.length}</span>
            </div>
            <div className="mt-3 text-[10px] text-white/40 tracking-[0.3em]">DEVELOPED BY N1CKAR</div>
          </div>
        </div>
      )}

      {/* Pause menu */}
      {running && paused && view === "play" && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/70 backdrop-blur-md">
          <div className="text-center px-6 py-8 border border-[color:var(--neon-cyan)]/40 bg-black/60 min-w-[280px]">
            <div className="font-display text-4xl font-black text-white tracking-[0.3em]">PAUSED</div>
            <div className="text-white/60 text-xs tracking-widest mt-1">{LEVELS[levelIdx].name}</div>
            <div className="mt-6 flex flex-col gap-2">
              <button onClick={togglePause} className="px-5 py-3 border border-[color:var(--neon-cyan)] text-white hover:bg-[color:var(--neon-cyan)]/10 tracking-[0.3em] font-display">RESUME</button>
              <button onClick={() => { resetToCheckpoint(); togglePause(); }} className="px-5 py-3 border border-white/30 text-white/80 hover:bg-white/10 tracking-[0.3em] font-display">RESTART CHECKPOINT</button>
              <button onClick={() => { startLevel(levelIdx); }} className="px-5 py-3 border border-white/30 text-white/80 hover:bg-white/10 tracking-[0.3em] font-display">RESTART STAGE</button>
              <button onClick={() => setMuted(m => !m)} className="px-5 py-3 border border-white/20 text-white/70 hover:bg-white/10 tracking-[0.3em] font-display text-sm">{muted ? "SOUND OFF" : "SOUND ON"}</button>
              <button onClick={exitToMenu} className="px-5 py-3 border border-[color:var(--neon-pink)]/60 text-white hover:bg-[color:var(--neon-pink)]/10 tracking-[0.3em] font-display">EXIT TO MENU</button>
            </div>
            <div className="text-[10px] text-white/40 tracking-[0.3em] mt-4">ESC TO RESUME</div>
          </div>
        </div>
      )}

      {/* Finished overlay */}
      {finished && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="text-center px-6">
            <div className="text-[color:var(--neon-cyan)] tracking-[0.4em] text-sm">RUN COMPLETE</div>
            <div className="font-display text-7xl font-black text-white mt-2 drop-shadow-[0_0_20px_rgba(0,240,255,0.6)]">{finished.time.toFixed(2)}<span className="text-3xl">s</span></div>
            <div className="mt-3 text-2xl tracking-widest" style={{ color: finished.medal === "gold" ? "#ffd24a" : finished.medal === "silver" ? "#d0d0e0" : "#c98a5a" }}>
              ● {finished.medal.toUpperCase()} MEDAL
            </div>
            {finished.best && <div className="text-[color:var(--neon-pink)] mt-1 tracking-widest text-sm animate-pulse">★ NEW BEST ★</div>}
            <div className="mt-6 flex gap-3 justify-center flex-wrap">
              <button onClick={() => startLevel(levelIdx)} className="px-5 py-3 border border-[color:var(--neon-cyan)] text-white hover:bg-[color:var(--neon-cyan)]/10 tracking-widest font-display">RETRY</button>
              {levelIdx < LEVELS.length - 1 && (
                <button onClick={() => startLevel(levelIdx + 1)} className="px-5 py-3 border border-[color:var(--neon-pink)] text-white hover:bg-[color:var(--neon-pink)]/10 tracking-widest font-display">NEXT STAGE</button>
              )}
              <button onClick={exitToMenu} className="px-5 py-3 border border-white/30 text-white/80 hover:bg-white/10 tracking-widest font-display">MENU</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function TouchBtn({ label, onDown, onUp }: { label: string; onDown: () => void; onUp: () => void }) {
  return (
    <button
      onTouchStart={(e) => { e.preventDefault(); onDown(); }}
      onTouchEnd={(e) => { e.preventDefault(); onUp(); }}
      onMouseDown={onDown}
      onMouseUp={onUp}
      onMouseLeave={onUp}
      className="w-16 h-16 rounded-full bg-black/50 border border-[color:var(--neon-cyan)]/60 text-white font-display text-sm active:bg-[color:var(--neon-cyan)]/30"
    >
      {label}
    </button>
  );
}

// helpers
function aabb(ax: number, ay: number, aw: number, ah: number, bx: number, by: number, bw: number, bh: number) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}
function spawnDust(s: { px: number; py: number; particles: Particle[] }, n: number) {
  for (let i = 0; i < n; i++) {
    s.particles.push({
      x: s.px + (Math.random() - 0.5) * 20, y: s.py - 2,
      vx: (Math.random() - 0.5) * 120, vy: -Math.random() * 100,
      life: 0.4, max: 0.4, color: "#aaa6c4", size: 2 + Math.random() * 2,
    });
  }
}
function spawnSpark(s: { px: number; py: number; particles: Particle[] }, n: number, color: string) {
  for (let i = 0; i < n; i++) {
    s.particles.push({
      x: s.px, y: s.py - 20,
      vx: (Math.random() - 0.5) * 360, vy: (Math.random() - 0.7) * 300,
      life: 0.6, max: 0.6, color, size: 2 + Math.random() * 3,
    });
  }
}
function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
