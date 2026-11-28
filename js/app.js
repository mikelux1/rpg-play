// TIANMING: THREE STARS OF FROST — Web Entry Point
import { WebAudioController } from "./audio.js?v=9.0";
import { WebGameSession } from "./engine.js?v=9.1";
import { WebUIRenderer, WeatherRenderer, OP_KEYFRAMES } from "./ui.js?v=9.1";

async function boot() {
  const res = await fetch("./data/saga.json?v=9.1");
  if (!res.ok) throw new Error(`Failed to load saga.json (${res.status})`);
  const data = await res.json();

  const weather = new WeatherRenderer(document.getElementById("weather-canvas"));
  let ui = null;

  const audio = new WebAudioController(data.voiceFiles || [], () => {
    if (ui) ui.render();
  });

  const session = new WebGameSession(
    data,
    audio,
    () => { if (ui) ui.render(); },
    (toast) => { if (ui) ui.showToast(toast); }
  );

  ui = new WebUIRenderer(session, weather);

  // URL hash preview shortcut for instant QA (e.g., #hub, #en, #zh)
  const hash = window.location.hash;
  if (hash === "#hub") {
    session.state.hasWatchedOpening = true;
    session.screen = { type: "hub" };
  } else if (hash === "#zh") {
    session.state.language = "zh";
    session.state.hasWatchedOpening = true;
    session.screen = { type: "hub" };
  } else if (hash === "#en") {
    session.state.language = "en";
    session.state.hasWatchedOpening = true;
    session.screen = { type: "hub" };
  }

  // Ensure Chinese typography class is applied immediately on boot!
  document.body.classList.toggle("lang-zh", session.lang === "zh");

  session.syncMusic();
  ui.render();

  // Smooth OP storyboard auto-advance synchronized with op_three_stars.m4a
  setInterval(() => {
    if (session.screen.type !== "opening" || session.opState.manual) return;
    const elapsed = (audio.currentTrackName === "op_three_stars" && !audio.musicEl.paused && audio.musicEl.currentTime > 0.2)
      ? audio.musicEl.currentTime
      : (performance.now() - session.opState.startedAt) / 1000;
    const idx = OP_KEYFRAMES.findIndex(k => elapsed >= k.startSec && elapsed < k.endSec);
    const nextIdx = idx === -1 ? OP_KEYFRAMES.length - 1 : idx;
    if (nextIdx !== session.opState.index) {
      session.opState.index = nextIdx;
      ui.render();
    }
  }, 350);
}

boot().catch(err => {
  const root = document.getElementById("screen-root");
  if (root) {
    root.innerHTML = `<div class="boot-screen"><div class="boot-seal">天命</div><div style="color:#DF5A42;font-size:14px;">Failed to load game data: ${err.message}</div></div>`;
  }
  console.error(err);
});
