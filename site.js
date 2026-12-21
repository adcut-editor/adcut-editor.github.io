/* Set DOWNLOAD to the address of the installer once it is online. Until then the download buttons lead to the price section. */
const DOWNLOAD = "https://github.com/adcut-editor/adcut-editor.github.io/releases/latest/download/AdCut-Setup-1.0.0.exe";
/* The raw take from the demo project: each line AdCut heard, the pauses between, and what its auto edit kept. */
const TAKE = { parts: [
  {"d": 1.8, "t": "This bottle keeps, uh"},
  {"d": 1.57},
  {"d": 2.36, "t": "This bottle keeps your water cold all day.", "keep": 1},
  {"d": 2.4},
  {"d": 0.94, "t": "You can open it"},
  {"d": 1.36},
  {"d": 1.87, "t": "You can open the lid with one hand.", "keep": 1},
  {"d": 2.23},
  {"d": 1.94, "t": "It fits in your car's cup holder.", "keep": 1},
  {"d": 2.6},
  {"d": 1.53, "t": "It comes in four colors."},
  {"d": 1.9},
  {"d": 3.07, "t": "It comes in four colors, so pick your favorite.", "keep": 1},
  {"d": 1.53}
] };

const $ = s => document.querySelector(s), secs = t => `${t.toFixed(1)} seconds`;
if (DOWNLOAD) document.querySelectorAll("[data-download]").forEach(a => a.href = DOWNLOAD);

const strip = $("#strip"), cutter = $("#cutter"), btn = $("#cutBtn"), raw = TAKE.parts.reduce((a, p) => a + p.d, 0), kept = TAKE.parts.filter(p => p.keep).reduce((a, p) => a + p.d, 0);
cutter.style.setProperty("--raw", raw);
const off = TAKE.parts.filter(p => !p.keep);
TAKE.parts.forEach(p => {
  const li = document.createElement("li"), t = document.createElement("p");
  li.className = p.keep ? "good" : p.t ? "bad off" : "gap off";
  li.style.cssText = `--d:${p.d};--h:${p.t ? 58 : Math.round(8 + p.d * 14)};--w:${p.keep ? 0 : .45 + off.indexOf(p) * .12}s`;
  if (p.t) { t.textContent = p.t; li.append(t); } else li.setAttribute("aria-label", `Pause, ${secs(p.d)}`);
  strip.append(li);
});
let timer, isCut = false;
const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
const show = t => $("#cutTime").textContent = secs(t);
show(raw);
strip.style.setProperty("--end", 0);
btn.onclick = () => {
  isCut = !isCut; clearInterval(timer);
  strip.classList.add("live"); strip.classList.toggle("marked", isCut); strip.classList.toggle("cut", isCut);
  strip.style.setProperty("--last", isCut ? ".45s" : "0s"); strip.style.setProperty("--end", isCut ? kept : 0);
  $("#cutTitle").textContent = isCut ? "The best takes" : "A raw take"; btn.textContent = isCut ? "Show the raw take" : "Auto edit this take";
  const from = isCut ? raw : kept, to = isCut ? kept : raw, t0 = performance.now(), wait = isCut ? 450 : 0, len = isCut ? off.length * 120 + 400 : 500;
  if (still) return show(to);
  timer = setInterval(() => { const k = Math.min(1, Math.max(0, (performance.now() - t0 - wait) / len)); show(from + (to - from) * k); if (k === 1) clearInterval(timer); }, 40);
};

const a = $("#raw"), b = $("#ad"), both = $("#both");
for (const v of [a, b]) {
  const len = () => document.querySelector(`[data-len=${v.id}]`).textContent = secs(v.duration);
  v.readyState ? len() : v.addEventListener("loadedmetadata", len);
  v.addEventListener("ended", label); v.addEventListener("pause", label); v.addEventListener("play", label);
}
function label() { both.textContent = a.paused && b.paused ? "Play both" : "Pause"; }
both.onclick = () => {
  if (!a.paused || !b.paused) { a.pause(); b.pause(); return; }
  if (b.ended || a.ended) a.currentTime = b.currentTime = 0;
  a.play(); b.play();
};

const SHOTS = { edit: "The AdCut editor with the finished bottle ad on the timeline", color: "The color workspace with wheels, curve and scopes", audio: "The audio workspace with the mixer and voice tools", library: "The library of animations, stickers and templates" };
const tabs = [...document.querySelectorAll("[role=tab]")], img = $("#shot img");
const pick = t => { tabs.forEach(x => { const on = x === t; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; }); const n = t.id.slice(2); img.src = `media/app-${n}.jpg`; img.alt = SHOTS[n]; $("#shot").setAttribute("aria-labelledby", t.id); };
tabs.forEach((t, i) => { t.onclick = () => pick(t); t.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); pick(n); } }; });

const made = document.getElementById("made"), madeBtn = document.getElementById("madeBtn");
const madeLabel = () => madeBtn.textContent = made.paused ? "Play with sound" : made.muted ? "Turn sound on" : "Pause";
madeBtn.addEventListener("click", () => {
  if (!made.paused && made.muted) { made.muted = false; return madeLabel(); }
  if (!made.paused) return made.pause();
  if (made.ended) made.currentTime = 0;
  made.muted = false;
  made.play().catch(() => { made.muted = true; made.play().catch(() => {}); });  // the browser may refuse sound; then it plays quietly
});
made.addEventListener("click", () => madeBtn.click()); made.style.cursor = "pointer";
for (const e of ["play", "pause", "volumechange"]) made.addEventListener(e, madeLabel);
