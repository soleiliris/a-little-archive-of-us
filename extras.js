/* ===================== EDIT ME (extras.js) ===================== */
const START = "2026-09-19";   // the day you became official
const BDAY  = "";             // his NEXT birthday as YYYY-MM-DD, e.g. "2027-03-14". Leave "" until you set it.
// Letters unlock on their date (your phone/his phone's clock). Add one per monthsary.
const LETTERS = [
  { when: "2026-11-19", title: "for our 2nd monthsary", body: ["[write your letter here]"] },
  { when: "2026-12-19", title: "for our 3rd monthsary", body: ["[write your letter here]"] },
  { when: "2027-01-19", title: "for our 4th monthsary", body: ["[write your letter here]"] },
  { when: BDAY,         title: "for your birthday",     body: ["[write your letter here]"] },
];
// Swipe slides. Photos must already exist in your folder.
const SLIDE_TEXT = {
  days: "days of us, counted from 5 AM",
  strip: "three little frames of us",
  strip_photos: ["photo12.jpg", "photo5.jpg", "photo2.jpg"],
  polaroid: "photo4.jpg", polaroid_cap: "[caption for this month]",
  quote: "[one line about this month, in your words]"
};
// Monthly highlights you add yourself. media can be a photo or an .mp4 file in your folder.
const HIGHLIGHTS = [
  { month: "October 2026", title: "our first monthsary", text: "[what happened this month]", media: "photo5.jpg", by: "iris" }
];
/* =============================================================== */

const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fmt = d => d.toLocaleDateString("en", { month: "long", day: "numeric", year: "numeric" });
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h; return e; };
const ld = k => { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } };
const sv = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true } catch { return false } };

/* ---- sound (made in the browser, no audio files) ---- */
let ac, muted = ld("mute") === 1;
function tone(f, t = 0, d = .12, v = .05, type = "sine") {
  if (muted) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t;
    o.type = type; o.frequency.value = f; o.connect(g); g.connect(ac.destination);
    g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .01); g.gain.exponentialRampToValueAtTime(.0001, s + d);
    o.start(s); o.stop(s + d + .05);
  } catch (e) {}
}
const sfx = {
  tick: () => tone(660, 0, .06),
  slide: () => tone(440, 0, .08, .04),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .12, .6)),
  open: () => { tone(392, 0, .25); tone(587, .1, .4) },
  lock: () => tone(170, 0, .15, .06, "square")
};
const mb = el("button", "mute", muted ? "sound off" : "sound on"); mb.type = "button";
mb.onclick = () => { muted = !muted; sv("mute", muted ? 1 : 0); mb.textContent = muted ? "sound off" : "sound on"; sfx.tick() };
document.body.appendChild(mb);
document.addEventListener("click", e => {
  if (e.target.closest(".pad button")) sfx.tick();
  else if (e.target.closest(".btn")) sfx.slide();
});

/* ---- puzzle: sound + win celebration (wraps your existing functions) ---- */
const _tap = tap;
tap = function (i) { const m = moves; _tap(i); if (moves > m) sfx.slide(); };
const _win = win;
win = function () { _win(); celebrate(); };
$("skip").onclick = win;
function celebrate() {
  sfx.win();
  board.classList.add("shine");
  if (RM) return;
  const r = board.getBoundingClientRect();
  for (let i = 0; i < 28; i++) {
    const s = el("i", "spk"), a = Math.random() * 6.28, d = 80 + Math.random() * 150;
    s.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + scrollY + r.height / 2}px;--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d}px;--s:${6 + Math.random() * 9}px`;
    document.body.appendChild(s); setTimeout(() => s.remove(), 1400);
  }
}
const _start = startPuzzle;
startPuzzle = function () { board.classList.remove("shine"); _start(); };

/* ---- hero: "Nth monthsary" works out by itself ---- */
const ORD = ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth"];
const s0 = new Date(START + "T00:00:00"), now = new Date();
let mo = (now.getFullYear() - s0.getFullYear()) * 12 + now.getMonth() - s0.getMonth();
if (now.getDate() < s0.getDate()) mo--;
if (mo >= 1 && mo <= 12) {
  const hp = document.querySelectorAll(".hero p");
  hp[0].textContent = `Welcome back, Traveler. Happy ${ORD[mo]} monthsary, bab.`;
  hp[1].textContent = `${fmt(new Date(s0.getFullYear(), s0.getMonth() + mo, s0.getDate()))} · our ${ORD[mo]} month`;
  document.querySelector(".close h2").textContent = `happy ${ORD[mo]} monthsary, bab.`;
}

/* ---- swipe slides ---- */
const days = Math.floor((now - new Date(START + "T05:00:00")) / 864e5);
const T = SLIDE_TEXT, sl = el("section", "wrap", `<div class="head"><h2>our month in slides</h2><p>Swipe, baby →</p></div>
<div class="reel" tabindex="0" aria-label="swipeable slides">
 <div class="slide s1"><p class="big" id="dcount">0</p><em>${T.days}</em></div>
 <div class="slide s2"><div class="strip">${T.strip_photos.map(p => `<img src="${p}" alt="" loading="lazy">`).join("")}</div><p><em>${T.strip}</em></p></div>
 <div class="slide s3"><div class="pol"><img src="${T.polaroid}" alt="" loading="lazy"><span>${T.polaroid_cap}</span></div></div>
 <div class="slide s4"><q>${T.quote}</q></div>
</div>`);
sl.id = "slides"; $("song").before(sl);
const dc = $("dcount"); let counted = false;
new IntersectionObserver((en, ob) => {
  if (!en[0].isIntersecting || counted) return; counted = true; ob.disconnect();
  if (RM) { dc.textContent = days; return; }
  const t0 = performance.now();
  (function f(t) { const p = Math.min(1, (t - t0) / 1400); dc.textContent = Math.round(days * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); })(t0);
}).observe(dc);

/* ---- locked letters (add ?preview to the web address to unlock all while testing) ---- */
const PREVIEW = /preview/.test(location.search);
const lt = el("section", "wrap", `<div class="head"><h2>letters for you</h2><p>These only open on our monthsaries and your birthday. No peeking, bab.</p></div>`);
lt.id = "letters";
LETTERS.forEach(L => {
  const d = L.when ? new Date(L.when + "T00:00:00") : null, ok = PREVIEW || (d && now >= d);
  const c = el("div", "lcard" + (ok ? "" : " locked")), b = el("button", "btn ghost", ok ? "open" : "sealed");
  b.type = "button";
  c.appendChild(el("h3", "", L.title));
  c.appendChild(el("p", "small", ok ? (d ? fmt(d) : "") : d ? `opens ${fmt(d)} · in ${Math.ceil((d - now) / 864e5)} days` : "date not set yet"));
  c.appendChild(b);
  let body;
  b.onclick = () => {
    if (!ok) { sfx.lock(); c.animate([{ transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "none" }], 250); return; }
    if (body) { body.remove(); body = null; b.textContent = "open"; return; }
    sfx.open(); body = el("div", "lbody"); L.body.forEach(t => body.appendChild(el("p", "")).textContent = t);
    c.appendChild(body); b.textContent = "close";
  };
  lt.appendChild(c);
});
$("letter").before(lt);

/* ---- monthly highlights ---- */
const hl = el("section", "wrap", `<div class="head"><h2>monthly highlights</h2><p>One story from each month, from both of us.</p></div><div id="hllist"></div>
<form class="hlform" id="hlform"><h3>add yours</h3><input name="by" placeholder="your name" required><input name="month" placeholder="month, e.g. December 2026" required><input name="title" placeholder="title" required><textarea name="text" rows="3" placeholder="what happened"></textarea><input type="file" name="f" accept="image/*"><button class="btn" type="submit">add highlight</button>
<p class="small" id="hlmsg">Saved on this phone only. To show it on both of our screens, send it to me and I'll add it to the site.</p></form>`);
hl.id = "highlights"; $("story").before(hl);
let mine = ld("hl") || [];
function drawHL() {
  const box = $("hllist"); box.innerHTML = "";
  [...HIGHLIGHTS, ...mine].forEach(h => {
    const c = el("article", "hlcard"), vid = /\.(mp4|webm|mov)$/i.test(h.media || "");
    if (h.media) { const m = el(vid ? "video" : "img"); m.src = h.media; if (vid) { m.controls = true; m.playsInline = true; m.preload = "metadata" } else { m.alt = h.title; m.loading = "lazy" } c.appendChild(m); }
    c.appendChild(el("p", "small")).textContent = `${h.month} · ${h.by}`;
    c.appendChild(el("h3")).textContent = h.title;
    c.appendChild(el("p")).textContent = h.text || "";
    box.appendChild(c);
  });
}
$("hlform").onsubmit = e => {
  e.preventDefault(); const f = e.target, v = Object.fromEntries(new FormData(f)), file = f.f.files[0];
  const done = media => { mine.push({ by: v.by, month: v.month, title: v.title, text: v.text, media });
    $("hlmsg").textContent = sv("hl", mine) ? "Added. Saved on this phone." : "Added, but this browser couldn't save it."; sfx.open(); f.reset(); drawHL(); };
  if (!file) return done("");
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => { const s = Math.min(1, 900 / Math.max(img.width, img.height)), cv = el("canvas"); cv.width = img.width * s; cv.height = img.height * s;
    cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url); done(cv.toDataURL("image/jpeg", .72)); };
  img.src = url;
};
drawHL();

/* ---- gentle reveal on scroll ---- */
if (!RM) {
  const io = new IntersectionObserver(en => en.forEach(x => { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target) } }), { threshold: .12 });
  document.querySelectorAll("#site .wrap, #site .close").forEach(n => { n.classList.add("rv"); io.observe(n) });
}
