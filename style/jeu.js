{
const $ = (s, n = document) => n.querySelector(s);
const h = (tag, cl, txt) => { const n = document.createElement(tag); if (cl) n.className = cl; if (txt != null) n.textContent = txt; return n; };
const bouton = (cl, txt, f) => { const b = h("button", cl, txt); b.type = "button"; b.addEventListener("click", f); return b; };
const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
const IMG = (n) => `img/${n}.webp`;

/* ------------------------------------------------ les personnages */
const PERSOS = {
  i: { nom: "L'inspecteur", en: "Inspector", role: "C'est toi", rouge: "La braise de sa cigarette", d: "Tient un mensonge", fond: "g",
    txt: "Lunettes rondes, mal rasé, il a dormi dans son manteau. La cigarette ne quitte pas sa lèvre, même quand il parle. Quand il tient un mensonge, ses deux verres s'allument." },
  a: { nom: "Arthur Vance", en: "Arthur Vance", role: "38 ans, saxophoniste. La victime", rouge: "Un foulard, même en été", d: "Joue", fond: "g",
    txt: "La vedette du Velours Noir. Veste blanche, moustache fine, et déjà fatigué d'être beau. On ne le croise que sur les photos et dans les souvenirs des autres." },
  c: { nom: "Clara Bell", en: "Clara Bell", role: "31 ans, chanteuse", rouge: "Ses perles, qu'elle ne quitte jamais", d: "Esquive", fond: "r",
    txt: "Elle brille encore, mais la ville l'a usée : paupières lourdes, cernes sous le maquillage, une mèche défaite. Elle ne sourit plus vraiment. Quand une question la gêne, elle regarde ailleurs." },
  v: { nom: "Victor Moretti", en: "Victor Moretti", role: "54 ans, patron du club", rouge: "Un cigare, toujours le même", d: "Rit", fond: "r",
    txt: "Col de fourrure, épingle à cravate, dent en or. La ville use tout le monde sauf lui, alors il sourit. Méfie-toi surtout quand il rit." },
  m: { nom: "Miles K.", en: "Miles K.", role: "35 ans, pianiste et accordeur", rouge: "Un crayon derrière l'oreille", d: "Écoute", fond: "r",
    txt: "Une veste trop grande, un diapason dans la poche, une voix douce. Sur la photo du club il est à gauche, un peu flou." },
  s: { nom: "Sam", en: "Sam", role: "61 ans, barman", rouge: "Un nœud papillon, noué à la main", d: "S'inquiète", fond: "r",
    txt: "Il était là avant le bar. Il essuie le même verre toute la nuit et il a vu passer tout le monde. Quand il lève les yeux du verre, c'est que la question compte." },
};
const TOUS = "iacvms", CLE = "case39-equipe", note = { r: "" };
for (const q of TOUS) note[q] = "";
const lire = (d) => { for (const q in note) if (typeof d?.note?.[q] === "string") note[q] = d.note[q]; };
try { lire(JSON.parse(localStorage.getItem(CLE))); } catch { /* pas de memoire, tant pis */ }
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify({ note })); } catch { /* idem */ } };

/* ------------------------------------------- le menage entre deux vues */
const scene = $("#scene"), bureau = $("#bureau"), jeu = $("#jeu"), V = $("#vue"), menu = $("#menu"), hud = $("#hud"), lampe = $("#lampe"), dit = $("#dit");
let fin = [], visible = true;
const apres = (ms, f) => { const id = setTimeout(f, ms); fin.push(() => clearTimeout(id)); };
const fige = () => scene.hasAttribute("data-photo");
const tous = (ms, f) => { const id = setInterval(() => { if (visible && !document.hidden && !fige()) f(); }, ms); fin.push(() => clearInterval(id)); };
/** Attend un moment de jeu : le temps s'arrete pendant la pause. */
const attendre = (ms) => new Promise((ok) => {
  let t = calme ? Math.min(ms, 30) : ms;
  const pas = () => {
    if (fige()) { apres(120, pas); return; }
    if (t <= 0) { ok(); return; }
    const d = Math.min(t, 60); t -= d; apres(d, pas);
  };
  pas();
});
new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(scene);

/* ------------------------------------------------------ la camera
   Le jeu est une photo posee sur le bureau. En partie, la camera est collee dessus ;
   en pause elle recule. Un seul mouvement, donc rien ne saute. */
const PHOTO = { x: .425, y: .845, k: .235, a: -6 };
const CAMS = {
  jeu: { x: PHOTO.x, y: PHOTO.y, s: 1 / PHOTO.k, a: -PHOTO.a }, bureau: { x: .5, y: .5, s: 1, a: 0 },
  titre: { x: .482, y: .45, s: 3.1, a: 3.2 }, clope: { x: .8, y: .4, s: 2.5, a: 7 },
};
let cam = { ...CAMS.titre }, suite = 0;
const poser = () => {
  const W = scene.clientWidth, H = scene.clientHeight;
  const t = `translate(${W / 2}px,${H / 2}px) scale(${cam.s}) rotate(${cam.a}deg) translate(${-cam.x * W}px,${-cam.y * H}px)`;
  const dedans = Math.abs(cam.s - CAMS.jeu.s) < 1e-4;
  bureau.style.transform = t;
  bureau.style.visibility = dedans ? "hidden" : "";
  jeu.style.transform = dedans ? "none" : `${t} translate(${PHOTO.x * W}px,${PHOTO.y * H}px) rotate(${PHOTO.a}deg) scale(${PHOTO.k}) translate(${-W / 2}px,${-H / 2}px)`;
};
const doux = (t) => (t < .5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);
/** Deplace la camera. Le point vise suit 1/zoom, pour rester sur sa ligne. */
const filmer = (nom, ms = 1150) => {
  const A = { ...cam }, B = CAMS[nom], n = ++suite;
  if (calme || !ms) { cam = { ...B }; poser(); return Promise.resolve(true); }
  return new Promise((ok) => {
    let t0 = 0;
    const pas = (t) => {
      if (n !== suite) { ok(false); return; }
      t0 ||= t;
      const p = Math.min(1, (t - t0) / ms), e = doux(p), s = Math.exp(Math.log(A.s) * (1 - e) + Math.log(B.s) * e);
      const g = Math.abs(1 / B.s - 1 / A.s) > 1e-3 ? (1 / s - 1 / A.s) / (1 / B.s - 1 / A.s) : e;
      cam = p === 1 ? { ...B } : { s, a: A.a + (B.a - A.a) * e, x: A.x + (B.x - A.x) * g, y: A.y + (B.y - A.y) * g };
      poser();
      if (p < 1) requestAnimationFrame(pas); else ok(true);
    };
    requestAnimationFrame(pas);
  });
};
const eclairer = (cl) => { lampe.className = "lampe"; void lampe.offsetWidth; lampe.classList.add(cl); };

/* -------------------------------------------------- pluie et fumee */
const cp = $("#pluie"), cf = $("#fumee"), gp = cp.getContext("2d"), gf = cf.getContext("2d");
cp.width = 384; cp.height = 216; cf.width = 256; cf.height = 144;
const gouttes = Array.from({ length: 115 }, () => ({ x: Math.random() * 480, y: Math.random() * 216, z: .6 + Math.random() * .8 }));
const bouffee = h("canvas");
bouffee.width = bouffee.height = 64;
{
  const g = bouffee.getContext("2d"), d = g.createRadialGradient(32, 32, 2, 32, 32, 32);
  d.addColorStop(0, "rgba(236,229,214,.55)"); d.addColorStop(.5, "rgba(220,212,198,.2)"); d.addColorStop(1, "rgba(220,212,198,0)");
  g.fillStyle = d; g.fillRect(0, 0, 64, 64);
}
let bouffees = [], source = null, avant = 0, reste = 0;
const tour = (t) => {
  requestAnimationFrame(tour);
  const dt = Math.min((t - avant) / 1000, .05);
  avant = t;
  if (!visible || document.hidden) return;
  if (!fige() && !V.classList.contains("carte")) {
    gp.clearRect(0, 0, 384, 216); gp.fillStyle = "#d3cbb9"; gp.globalAlpha = .5;
    for (const o of gouttes) {
      o.y += 300 * o.z * dt; o.x -= 60 * o.z * dt;
      if (o.y > 226) { o.y = -12; o.x = Math.random() * 480; }
      for (let i = 0; i < 8 * o.z; i++) gp.fillRect(Math.round(o.x + i * .2), Math.round(o.y - i), 1, 1);
    }
  }
  gf.clearRect(0, 0, 256, 144);
  const s = source?.();
  if (s) {
    reste += dt * (s.n ?? 14);
    while (reste > 1) { reste--; bouffees.push({ x: s.x, y: s.y, t: 0, v: .7 + Math.random() * .7, p: Math.random() * 6.3 }); }
  }
  bouffees = bouffees.filter((b) => (b.t += dt) < 3.4);
  for (const b of bouffees) {
    const a = b.t / 3.4, r = (.012 + a * .12) * 256;
    gf.globalAlpha = Math.sin(Math.PI * Math.min(1, a * 1.15 + .06)) * .5;
    gf.drawImage(bouffee, (b.x + Math.sin(b.p + b.t * 1.7) * .014 * b.t + .01 * b.t) * 256 - r, (b.y - b.t * .16 * b.v) * 144 - r, r * 2, r * 2);
  }
};
if (!calme) requestAnimationFrame(tour);
/** Ou se trouve un point d'un element dans la scene, de 0 a 1. */
const ou = (n, x = .5, y = .5) => { const a = scene.getBoundingClientRect(), b = n.getBoundingClientRect(); return { x: (b.x + b.width * x - a.x) / a.width, y: (b.y + b.height * y - a.y) / a.height }; };

/* ---------------------------------------------------- les portraits */
const BRAISE = { i: [.797, .633], c: [.029, .536], v: [.104, .54] };
const portrait = (q) => {
  const n = h("div", `por ${q === "i" ? "insp" : "autre"}`);
  n.dataset.e = "a"; n.dataset.q = q;
  for (const e of "abcd") { const i = h("img"); i.src = IMG(`p-${q}-${e}`); i.alt = ""; n.append(i); }
  let parle = false, pose = "a", m = 0;
  if (!calme) {
    tous(95, () => { if (parle) n.dataset.e = pose === "d" ? "d" : (m = (m + 1) % 5) % 2 ? "c" : "a"; });
    const cligne = () => apres(1900 + Math.random() * 2600, () => {
      if (!parle && !fige()) { n.dataset.e = "b"; apres(130, () => { if (!parle) n.dataset.e = pose; }); }
      cligne();
    });
    cligne();
  }
  return { n, parler: (v) => { parle = v && !calme; if (!v) n.dataset.e = pose; }, poser: (e) => { pose = e; if (!parle) n.dataset.e = e; } };
};
const decouper = (txt) => {
  const n = h("span", "decoupees");
  n.setAttribute("role", "img"); n.setAttribute("aria-label", txt);
  [...txt].forEach((c, i) => { const s = h("span", c === " " ? "vide" : "", c === " " ? "" : c); s.style.setProperty("--r", `${[-4, 3, -2, 5, -3, 2][i % 6]}deg`); n.append(s); });
  return n;
};

/* ------------------------------------------------------ la ruelle */
const insp = $("#sp-insp"), corps = $("i", insp);
let arrive = 0;
/** Celui qui attend sous le lampadaire. */
const enFace = (q) => { $("#sp-clara").style.backgroundImage = `url(img/debout-${q}.png)`; };
const placer = (x) => { insp.style.setProperty("--t", "0s"); insp.style.setProperty("--x", `${x}%`); void insp.offsetLeft; };
const marcher = (x, puis) => {
  const la = insp.offsetLeft / jeu.clientWidth * 100, t = calme ? 0 : Math.abs(x - la) / 13;
  clearTimeout(arrive);
  insp.classList.toggle("gauche", x < la); insp.classList.toggle("marche", t > .05);
  insp.style.setProperty("--t", `${t}s`); insp.style.setProperty("--x", `${x}%`);
  arrive = setTimeout(() => { insp.classList.remove("marche", "gauche"); puis?.(); }, t * 1000);
};
/** Il s'arrete la ou il est : avant la pause, ou en changeant d'ecran. */
const stop = () => { clearTimeout(arrive); placer(insp.offsetLeft / jeu.clientWidth * 100); insp.classList.remove("marche", "gauche"); };
$(".rue").addEventListener("click", (e) => {
  if (ici !== "rue") return;
  const r = jeu.getBoundingClientRect(); marcher(Math.max(8, Math.min(92, (e.clientX - r.x) / r.width * 100)));
});
const bPause = () => bouton("b-pause pixel", "Pause", () => aller("pause"));
const rue = () => {
  enFace("c");
  const p = bouton("parler", "", () => marcher(43, () => { avec = "c"; aller("dialogue"); }));
  p.append(h("span", "pixel", "Talk")); p.setAttribute("aria-label", "Talk to Clara");
  hud.append(p, bPause(), h("p", "date pixel", "Sat. Nov. 17, 1934 · 11:52 PM"));
  source = () => (insp.classList.contains("marche") ? null : { ...ou(insp, .78, .23), n: 4 });
};

/* ------------------------------------------------------ le dialogue */
/* Pour chacun : sa premiere phrase, puis les questions. true : l'inspecteur tient quelque chose. "d" : l'autre change de visage. */
const REPS = {
  c: ["Everybody wears a mask in here, Inspector. Yours has lenses.", [
    ["Where were you at eleven?", "At the bar. Ask Sam. He remembers everything I drink."],
    ["Tell me about Arthur.", "He played with his eyes closed. I should have done the same."],
    ["You're missing a pearl.", "…Am I. How careless of me.", true]]],
  v: ["Make it quick, Inspector. In here even the silence belongs to me.", [
    ["You owe people money.", "Investments! They take a while to grow.", "d"],
    ["Who has a master key?", "Me. In my pocket. It stays there."],
    ["What about Arthur's contract?", "Read it three times. It doesn't change."]]],
  m: ["Evening, Inspector. Mind the piano, please. I just tuned it.", [
    ["What do you do here?", "I tune the piano. I fix the speaker. Anything that makes noise."],
    ["How long with Arthur?", "Six years. My name is on the poster too. Smaller."],
    ["K. for what?", "Nobody ever asked.", "d"]]],
  s: ["What'll it be, Inspector? We're all out of truth.", [
    ["Where were you?", "Behind my bar. Ask the register, it talks better than I do."],
    ["Did Arthur have enemies?", "He had admirers. Sometimes that's the same thing.", "d"],
    ["Who holds the keys?", "The ledger's in the boss's office."]]],
};
let avec = "c";
const dialogue = () => {
  const L = avec; enFace(L);
  V.className = "dial";
  const P = { [L]: portrait(L), i: portrait("i") };
  const boite = h("div", "boite"), nom = h("strong", "nom"), txt = h("p", "txt"), reps = h("div", "reps");
  txt.setAttribute("aria-hidden", "true"); boite.append(nom, txt); V.append(P[L].n, P.i.n, boite, reps);
  hud.append(bouton("ret-rue pixel", "Back", () => aller("rue")), bPause());
  source = () => { const q = V.dataset.qui === "insp" ? "i" : L; return BRAISE[q] ? { ...ou(P[q].n, ...BRAISE[q]), n: 11 } : null; };
  let saute = false;
  boite.addEventListener("click", () => { saute = true; });
  const dire = async (q, t) => {
    const n = PERSOS[q].en;
    V.dataset.qui = q === "i" ? "insp" : "autre"; saute = false;
    nom.replaceChildren(decouper(n.toUpperCase())); dit.textContent = `${n}: ${t}`; txt.textContent = "";
    P[q].parler(true);
    if (calme) txt.textContent = t;
    else {
      boite.style.animation = "none"; void boite.offsetWidth; boite.style.animation = "";
      for (let i = 1; i <= t.length; i++) {
        txt.textContent = t.slice(0, i);
        if (saute) { txt.textContent = t; break; }
        await attendre(",.?!…".includes(t[i - 1]) ? 190 : 27);
      }
    }
    P[q].parler(false); saute = false;
    if (calme) await new Promise((ok) => apres(1800, ok));
    else for (let i = 0; i < 12 && !saute; i++) await attendre(100);
  };
  const coupe = async () => {
    if (calme) return;
    const c = h("div", "coupe"), i = h("img"); i.src = IMG("p-i-d"); i.alt = ""; c.append(i); V.append(c);
    await attendre(1250); c.remove();
  };
  const demander = () => {
    let pris = false;
    boite.style.display = "none"; V.dataset.qui = "autre";
    reps.replaceChildren(...REPS[L][1].map(([q, r, piege], i) => {
      const b = bouton("", q, async () => {
        if (pris) return;
        pris = true; reps.replaceChildren(); P[L].poser("a"); P.i.poser(piege === true ? "d" : "a");
        if (piege === true) await coupe();
        boite.style.display = ""; await dire("i", q);
        if (piege) P[L].poser("d");
        await dire(L, r); demander();
      });
      b.style.setProperty("--i", i); return b;
    }));
  };
  void dire(L, REPS[L][0]).then(demander);
};

/* -------------------------------------------------------- la carte */
const PIECES = [
  ["main", "Main room", "The stage, the bar, a hundred and twenty witnesses."], ["dressing", "Dressing room", "Arthur's. One chair, one mirror, nothing broken."],
  ["booth", "Control booth", "Locked, for now."], ["office", "Victor's office", "He counts his money here. Twice."], ["alley", "Back alley", "Rain, one streetlamp, one iron door."],
];
const ZONES = {
  main: { vol: [[33.3, 15.7], [64.3, 43.7], [64.3, 57.2], [45.2, 78.8], [14.3, 50.8], [14.3, 37.3]], c: [39.3, 52.6] },
  dressing: { vol: [[43.8, 4.2], [56.1, 15.4], [56.1, 28.5], [45.7, 40.4], [33.3, 29.2], [33.3, 16]], c: [44.7, 27.5] },
  booth: { vol: [[56.1, 15.4], [63.7, 22.2], [63.7, 35.4], [53.3, 47.2], [45.7, 40.4], [45.7, 27.2]], c: [54.7, 36.5] },
  office: { vol: [[63.7, 22.2], [74.7, 32.2], [74.7, 45.3], [64.3, 57.2], [53.3, 47.2], [53.3, 34.1]], c: [64, 44.9] },
  alley: { vol: [[75.4, 26.4], [85.7, 35.8], [85.7, 55.3], [56.2, 88.7], [45.9, 79.4], [45.9, 59.9]], c: [65.8, 66] },
};
const carte = () => {
  V.className = "carte";
  const p = h("div", "plateau"), b0 = h("img"), f = h("div", "fiche"), st = h("strong"), l = h("span");
  b0.src = IMG("club0"); b0.alt = ""; p.append(b0); f.append(st, l);
  const lits = PIECES.map(([k]) => { const i = h("img", "lit"); i.src = IMG("club1"); i.alt = ""; i.style.clipPath = `polygon(${ZONES[k].vol.map(([x, y]) => `${x}% ${y}%`).join(",")})`; p.append(i); return i; });
  let j = -1, main = false;
  const va = (i, soi) => {
    if (soi) main = true;
    if (i === j) return;
    j = i; st.textContent = PIECES[i][1]; l.textContent = PIECES[i][2];
    for (const t of [lits, bs]) t.forEach((x, k) => x.classList.toggle("on", k === i));
  };
  const bs = PIECES.map(([k, n], i) => {
    const q = bouton("", "", () => (k === "alley" ? aller("rue") : va(i, true)));
    q.setAttribute("aria-label", n); q.style.left = `${ZONES[k].c[0]}%`; q.style.top = `${ZONES[k].c[1]}%`;
    for (const e of ["pointerenter", "focus"]) q.addEventListener(e, () => va(i, true));
    p.append(q); return q;
  });
  V.append(p, f); hud.append(bouton("ret-rue pixel", "Back", () => aller("rue")), bPause());
  va(0);
  if (!calme) tous(2300, () => { if (!main) va((j + 1) % PIECES.length); });
};

/* ---------------------------------------------- le bureau : accueil et pause */
const OBJ = { // centre, taille, place de l'etiquette dans l'objet, tout en %
  photo: [42.5, 84.5, 27, 27, 50, 92], phone: [21, 21.5, 20, 30, 50, 88], board: [48.5, 51.5, 27, 31, 50, 84], map: [20.2, 60, 24, 32, 50, 92],
  notes: [75, 56, 15, 31, 46, 88], smoke: [86.5, 37, 14, 18, 54, 100], coffee: [70, 25, 13, 20, 40, 2],
};
const ACC = [
  ["photo", "Continue", "The rain hasn't stopped either.", "rue"], ["phone", "New case", "It only rings at night."], ["board", "Case files", "Thirty-nine so far. One still open."],
  ["smoke", "Settings", "Light one up.", "reglages"], ["notes", "Credits", "Who did it."], ["coffee", "Quit", "The dead can wait."],
];
const PAUSE = [
  ["photo", "Resume", "Back into the rain.", "retour"], ["board", "Case board", "Pull a thread, see who falls."], ["map", "Map", "Five rooms, one body.", "carte"],
  ["notes", "Notebook", "What they said. What they meant."], ["phone", "Ask for help", "Someone at the precinct owes you one."], ["smoke", "Settings", "Light one up.", "reglages"],
  ["coffee", "Save and quit", "It's cold anyway.", "accueil"],
];
const objets = (liste, titre) => {
  const phrase = h("p", "phrase"), voile = $("#voile");
  if (titre) { const t = h("div", "tete"); t.append(decouper(titre)); menu.append(t); }
  menu.append(phrase);
  let j = -1;
  const va = (i) => {
    if (i === j) return;
    j = i;
    const o = OBJ[liste[i][0]];
    bs.forEach((b, n) => b.classList.toggle("on", n === i));
    phrase.textContent = liste[i][2]; phrase.classList.remove("neuf"); void phrase.offsetWidth; phrase.classList.add("neuf");
    voile.style.setProperty("--x", `${o[0]}%`); voile.style.setProperty("--y", `${o[1]}%`);
  };
  const bs = liste.map(([k, n, , but], i) => {
    const [x, y, l, H, ex, ey] = OBJ[k], b = bouton("obj", "", () => { va(i); if (but) aller(but); });
    Object.assign(b.style, { left: `${x}%`, top: `${y}%`, width: `${l}%`, height: `${H}%` });
    b.style.setProperty("--ex", `${ex}%`); b.style.setProperty("--ey", `${ey}%`); b.style.setProperty("--i", i); b.style.setProperty("--r", `${[-3, 2, -2, 3, -1.5, 2.5, -3][i]}deg`);
    b.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M18 14C48 -4 90 4 97 38S82 99 46 98S-1 72 4 40S34 0 74 7"/></svg>';
    b.append(h("span", "etq", n));
    for (const e of ["pointerenter", "focus"]) b.addEventListener(e, () => va(i));
    b.addEventListener("keydown", (e) => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (d) { e.preventDefault(); bs[(i + d + bs.length) % bs.length].focus(); }
    });
    menu.append(b); return b;
  });
  va(0);
  source = () => ({ ...ou($("#cendrier")), n: 9 });
};

/* ------------------------------------------- les reglages : quatre cigarettes */
const REGL = { Music: .7, Voices: .9, Rain: .55, "Text speed": .6 };
const reglages = (retour) => {
  const r = h("div", "regl");
  let bout = null;
  r.append(h("h3", "", "Settings"));
  Object.entries(REGL).forEach(([n, v], i) => {
    const l = h("label", "cig"), t = h("div", "tige"), c = h("input"), b = h("i", "bout");
    l.style.setProperty("--v", v); l.style.setProperty("--i", i); t.append(h("i", "reste"), b);
    Object.assign(c, { type: "range", min: 0, max: 100, value: v * 100 }); c.setAttribute("aria-label", n);
    c.addEventListener("input", () => { REGL[n] = c.value / 100; l.style.setProperty("--v", REGL[n]); bout = b; });
    l.append(h("span", "", n), t, c); r.append(l); bout ??= b;
  });
  r.append(bouton("ret", "Stub it out", () => aller(retour))); menu.append(r);
  source = () => ({ ...ou(bout), n: 14 });
};

/* ---------------------------------------------------------- les ecrans */
const LEGENDES = {
  accueil: "L'écran d'accueil. Passe sur les objets du bureau : « Continue » te fait plonger dans la photo. Dossiers, carnet et téléphone n'ont pas encore leur écran.",
  rue: "La ruelle. Clique au sol pour faire marcher l'inspecteur, « Talk » pour parler à Clara, « Pause » en haut à droite ou la touche Échap.",
  dialogue: "Le dialogue en éclats. Avec Clara, essaie « You're missing a pearl. » pour voir ce qui se passe quand il tient quelque chose. Les trois autres suspects répondent aussi : bouton « Lui parler », plus bas.",
  carte: "La maquette du club. Clique sur la ruelle pour y retourner.",
  pause: "La pause. Le jeu se fige, la caméra recule, et ta partie devient une photo sur le bureau. « Resume » replonge dedans.",
  reglages: "Les réglages. Chaque cigarette est un curseur : plus elle est longue, plus c'est fort.",
};
const VUES = [["accueil", "Accueil"], ["rue", "Ruelle"], ["dialogue", "Dialogue"], ["carte", "Carte"], ["pause", "Pause"], ["reglages", "Réglages"]];
const ENJEU = { rue, dialogue, carte };
let ici = "", dernier = "rue", depuis = "accueil", garde = null, occupe = 0;
const vider = () => { fin.forEach((f) => f()); fin = []; source = null; garde = null; hud.replaceChildren(); V.replaceChildren(); V.className = ""; V.removeAttribute("data-qui"); };
const patienter = (ms) => new Promise((ok) => setTimeout(ok, ms));
const aller = async (but) => {
  const reprend = but === "retour";
  if (reprend) but = dernier;
  if (but === ici) return;
  const n = ++occupe, de = ici, surBureau = !ENJEU[de];
  ici = but; menu.replaceChildren(); dit.textContent = "";
  for (const b of $("#vues").children) b.setAttribute("aria-pressed", b.dataset.v === but);
  $("#legende").textContent = LEGENDES[but];

  if (ENJEU[but]) {
    const src = reprend && garde;
    source = null; hud.hidden = true; scene.dataset.ou = "jeu"; dernier = but;
    if (!src) { vider(); stop(); if (but !== "dialogue") enFace("c"); if (but !== "rue") ENJEU[but](); else if (de === "accueil") placer(12); }
    const apresCoup = src || source;
    source = null;
    if (surBureau) { eclairer("eteint"); await filmer("jeu", 1050); if (n !== occupe) return; }
    scene.removeAttribute("data-photo"); garde = null; source = apresCoup; hud.hidden = false;
    if (but === "rue") { hud.replaceChildren(); rue(); if (de === "accueil") marcher(30); }
    return;
  }
  // vers le bureau
  if (!surBureau) {
    garde = source ?? (() => null); source = null; hud.hidden = true; stop();
    if (!calme) { const e = $("#eclair"); e.classList.remove("va"); void e.offsetWidth; e.classList.add("va"); eclairer("allume"); }
  }
  scene.dataset.photo = "";
  if (but === "reglages") {
    depuis = de === "accueil" || !de ? "accueil" : "pause"; scene.dataset.ou = "reglages";
    await filmer("clope", 900); if (n === occupe) reglages(depuis);
  } else if (but === "pause") {
    scene.dataset.ou = "pause"; await filmer("bureau", de === "reglages" ? 800 : 1250); if (n === occupe) objets(PAUSE, "PAUSED");
  } else {
    if (de !== "reglages") {
      scene.dataset.ou = "titre";
      if (!calme) {
        await filmer("titre", de ? 1000 : 0); if (n !== occupe) return;
        if (!de) eclairer("allume");
        await patienter(de ? 350 : 1300); if (n !== occupe) return;
      }
      vider(); stop(); placer(12); dernier = "rue";
    }
    scene.dataset.ou = "accueil"; await filmer("bureau", de === "reglages" ? 800 : 1300); if (n === occupe) objets(ACC, "");
  }
};
$("#vues").append(...VUES.map(([k, n]) => { const b = bouton("", n, () => { if (k === "dialogue") avec = "c"; aller(k); }); b.dataset.v = k; return b; }));
addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || !visible) return;
  if (ENJEU[ici]) aller("pause"); else if (ici === "pause") aller("retour"); else if (ici === "reglages") aller(depuis);
});
new ResizeObserver(poser).observe(scene);

/* ------------------------------------------- la parade et la fiche */
const parade = $("#parade"), F = $("#fiche"), dans = (cl) => $(cl, F);
{
  const G = dans(".por"), ims = [..."abcd"].map(() => { const n = h("img"); n.alt = ""; return n; });
  const hum = dans(".humeurs"), mot = dans("textarea"), face = dans(".face"), parler = dans(".lui-parler");
  let qui = "", e = "a", m = 0;
  G.append(...ims);
  const humeur = (x) => { e = x; G.dataset.e = x === "c" && !calme ? "a" : x; [...hum.children].forEach((b) => b.setAttribute("aria-pressed", b.dataset.e === x)); };
  hum.append(...[["a", "Calme"], ["c", "Parle"], ["b", "Ferme les yeux"], ["d", ""]].map(([k, n]) => { const b = bouton("", n, () => humeur(k)); b.dataset.e = k; return b; }));
  if (!calme) setInterval(() => { if (e === "c" && !document.hidden) G.dataset.e = (m = (m + 1) % 5) % 2 ? "c" : "a"; }, 95);
  const montrer = (q) => {
    const p = PERSOS[q]; qui = q;
    for (const b of parade.querySelectorAll("button")) b.setAttribute("aria-pressed", b.dataset.q === q);
    F.dataset.fond = p.fond;
    ims.forEach((n, k) => { n.src = IMG(`p-${q}-${"abcd"[k]}`); }); ims[0].alt = p.nom;
    dans("h3").textContent = p.nom; dans(".role").textContent = p.role; dans(".rouge").textContent = p.rouge; dans(".txt-f").textContent = p.txt;
    hum.lastChild.textContent = p.d; humeur("a");
    face.src = `img/debout-${q}.png`; face.alt = `${p.nom} en pixels`; $(".toi", F).hidden = q === "i";
    parler.hidden = !REPS[q]; mot.value = note[q];
  };
  parade.append(...[...TOUS].map((q) => {
    const b = bouton("", "", () => montrer(q)), i = h("img"); i.src = IMG(`corps-${q}`); i.alt = "";
    b.dataset.q = q; b.append(i, h("strong", "", PERSOS[q].nom)); return b;
  }));
  mot.addEventListener("input", () => { note[qui] = mot.value; garder(); });
  parler.addEventListener("click", () => {
    avec = qui; if (ici === "dialogue") ici = "rue";
    scene.scrollIntoView({ behavior: calme ? "auto" : "smooth", block: "start" }); void aller("dialogue");
  });
  montrer("c");
}

/* ---------------------------------------------------------- l'avis */
const R = $("#remarque");
R.value = note.r;
R.addEventListener("input", () => { note.r = R.value; garder(); });
$("#copier").addEventListener("click", () => {
  const t = ["Case 39, mon avis sur les personnages :"];
  for (const q of TOUS) t.push(`- ${PERSOS[q].nom} : ${note[q].trim() || "je garde"}`);
  if (note.r.trim()) t.push(`Le reste : ${note.r.trim()}`);
  const c = $("#copie"), txt = t.join("\n");
  const rate = () => { R.value = txt; R.focus(); R.select(); c.textContent = "Ton navigateur refuse la copie : le texte est sélectionné au-dessus, copie-le à la main."; };
  try { navigator.clipboard.writeText(txt).then(() => { c.textContent = "Copié. Colle ça dans notre conversation."; }, rate); } catch { rate(); }
});

placer(12); poser(); aller("accueil");
}
