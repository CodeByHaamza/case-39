{
const $ = (s, n = document) => n.querySelector(s);
const h = (tag, cl, txt) => { const n = document.createElement(tag); if (cl) n.className = cl; if (txt != null) n.textContent = txt; return n; };
const bouton = (cl, txt, f) => { const b = h("button", cl, txt); b.type = "button"; b.addEventListener("click", f); return b; };
const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
const IMG = (n) => `img/${n}.webp`;

/* ------------------------------------------------ les versions */
const PERSOS = {
  i: {
    nom: "L'inspecteur", reco: "m", d: "Tient un mensonge", v: {
      m: ["Les mèches", "Lunettes rondes, mal rasé, il a dormi dans son manteau. Le plus proche de ta référence. Quand il tient un mensonge, ses deux verres s'allument.", "Yours has lenses."],
      p: ["La cicatrice", "Cheveux plaqués, pas de lunettes, une balafre sur la joue. Plus dur, il a vécu. Quand il tient un mensonge, un point rouge s'allume dans ses yeux.", "Yours has a scar."],
      h: ["Le chapeau", "Les mêmes lunettes, sous un feutre. Le plus film noir des trois, mais on lit moins ses émotions.", "Yours is the hat."],
    },
  },
  c: {
    nom: "Clara Bell", reco: "", d: "Esquive", v: {
      "": ["", "Refaite d'après ton exemple : visage en cœur, anglaises blondes, deux cerises à l'oreille. Même encre que l'inspecteur : contour noir, aplats, trame, et le rouge gardé pour les lèvres, la boucle et la braise."],
    },
  },
};
const CLE = "case39-persos", S = { i: "m", c: "" }, note = { i: "", c: "", r: "" }, choisi = {};
const lire = (d) => {
  if (!d || typeof d !== "object") return;
  for (const q of "ic") { if (PERSOS[q].v[d.S?.[q]]) S[q] = d.S[q]; if (d.choisi?.[q]) choisi[q] = true; }
  for (const q of "icr") if (typeof d.note?.[q] === "string") note[q] = d.note[q];
};
try { lire(JSON.parse(localStorage.getItem(CLE))); } catch { /* pas de memoire, tant pis */ }
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify({ S, note, choisi })); } catch { /* idem */ } };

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
const BRAISE = { i: [.783, .628], c: [.029, .536] };
const portrait = (q) => {
  const n = h("div", `por ${q === "i" ? "insp" : "clara"}`);
  n.dataset.e = "a";
  for (const e of "abcd") { const i = h("img"); i.src = IMG(`p-${q}${S[q]}-${e}`); i.alt = ""; n.append(i); }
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
const insp = $("#sp-insp"), corps = $("i", insp), clara = $("#sp-clara");
let arrive = 0;
const habiller = () => {
  corps.style.setProperty("--debout", `url(img/debout-i${S.i}.png)`); corps.style.setProperty("--marche", `url(img/marche-i${S.i}.png)`);
  clara.style.backgroundImage = `url(img/debout-c${S.c}.png)`;
};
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
  const p = bouton("parler", "", () => marcher(43, () => aller("dialogue")));
  p.append(h("span", "pixel", "Talk")); p.setAttribute("aria-label", "Talk to Clara");
  hud.append(p, bPause(), h("p", "date pixel", "Sat. Nov. 17, 1934 · 11:52 PM"));
  source = () => (insp.classList.contains("marche") ? null : { ...ou(insp, .78, .23), n: 4 });
};

/* ------------------------------------------------------ le dialogue */
const REPS = [
  ["Where were you at eleven?", "At the bar. Ask Sam. He remembers everything I drink."],
  ["Tell me about Arthur.", "He played with his eyes closed. I should have done the same."],
  ["You're missing a pearl.", "…Am I. How careless of me.", true],
];
const dialogue = () => {
  V.className = "dial";
  const P = { c: portrait("c"), i: portrait("i") };
  const boite = h("div", "boite"), nom = h("strong", "nom"), txt = h("p", "txt"), reps = h("div", "reps");
  txt.setAttribute("aria-hidden", "true"); boite.append(nom, txt); V.append(P.c.n, P.i.n, boite, reps);
  hud.append(bouton("ret-rue pixel", "Back", () => aller("rue")), bPause());
  source = () => { const q = V.dataset.qui === "insp" ? "i" : "c", [x, y] = BRAISE[q]; return { ...ou(P[q].n, x, y), n: 11 }; };
  let saute = false;
  boite.addEventListener("click", () => { saute = true; });
  const dire = async (q, t) => {
    const n = q === "c" ? "Clara Bell" : "Inspector";
    V.dataset.qui = q === "i" ? "insp" : "clara"; saute = false;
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
    const c = h("div", "coupe"), i = h("img"); i.src = IMG(`p-i${S.i}-d`); i.alt = ""; c.append(i); V.append(c);
    await attendre(1250); c.remove();
  };
  const demander = () => {
    let pris = false;
    boite.style.display = "none"; V.dataset.qui = "clara";
    reps.replaceChildren(...REPS.map(([q, r, piege], i) => {
      const b = bouton("", q, async () => {
        if (pris) return;
        pris = true; reps.replaceChildren(); P.c.poser("a"); P.i.poser(piege ? "d" : "a");
        if (piege) await coupe();
        boite.style.display = ""; await dire("i", q);
        if (piege) P.c.poser("d");
        await dire("c", r); demander();
      });
      b.style.setProperty("--i", i); return b;
    }));
  };
  void dire("c", `Everybody wears a mask in here, Inspector. ${PERSOS.i.v[S.i][2]}`).then(demander);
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
  dialogue: "Le dialogue en éclats. Essaie « You're missing a pearl. » pour voir ce qui se passe quand il tient quelque chose.",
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
    if (!src) { vider(); stop(); if (but !== "rue") ENJEU[but](); else if (de === "accueil") placer(12); }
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
$("#vues").append(...VUES.map(([k, n]) => { const b = bouton("", n, () => aller(k)); b.dataset.v = k; return b; }));
addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || !visible) return;
  if (ENJEU[ici]) aller("pause"); else if (ici === "pause") aller("retour"); else if (ici === "reglages") aller(depuis);
});
new ResizeObserver(poser).observe(scene);

/* ------------------------------------------------------ les fiches */
const HUM = [["a", "Calme"], ["c", "Parle"], ["b", "Ferme les yeux"], ["d", ""]];
for (const q of "ic") {
  const P = PERSOS[q], f = h("article", `fp ${q}`), tab = h("div", "tableau"), qui = h("div", "qui"), desc = h("p"), hum = h("div", "humeurs"), vs = h("div", "versions"), pied = h("div", "pied");
  const grand = h("div", "por"), im = [..."abcd"].map(() => { const i = h("img"); i.alt = ""; return i; });
  const co = h("img", "corps"), mi = h("div", "mini"), t = h("h3", "", P.nom);
  grand.append(...im); tab.append(grand); pied.append(co, mi);
  t.id = `f-${q}`; f.setAttribute("aria-labelledby", t.id);
  let e = "a", m = 0;
  const humeur = (x) => { e = x; grand.dataset.e = x === "c" && !calme ? "a" : x; [...hum.children].forEach((b) => b.setAttribute("aria-pressed", b.dataset.e === x)); };
  hum.append(...HUM.map(([k, n]) => { const b = bouton("", n || P.d, () => humeur(k)); b.dataset.e = k; return b; }));
  hum.setAttribute("role", "group"); hum.setAttribute("aria-label", "Ses humeurs");
  if (!calme) setInterval(() => { if (e === "c" && !document.hidden) grand.dataset.e = (m = (m + 1) % 5) % 2 ? "c" : "a"; }, 95);
  const maj = () => {
    const v = S[q], [n, d] = P.v[v];
    im.forEach((i, k) => { i.src = IMG(`p-${q}${v}-${"abcd"[k]}`); });
    im[0].alt = n ? `${P.nom}, version « ${n} »` : P.nom; co.src = IMG(`corps-${q}${v}`); co.alt = `${P.nom} en pied`;
    mi.style.backgroundImage = `url(img/${q === "i" ? "marche" : "debout"}-${q}${v}.png)`;
    desc.textContent = d; [...vs.children].forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === v));
  };
  vs.setAttribute("role", "group"); vs.setAttribute("aria-label", `Les versions : ${P.nom}`); vs.style.setProperty("--n", Object.keys(P.v).length);
  vs.append(...Object.entries(P.v).map(([k, [n]]) => {
    const b = bouton("", "", () => {
      S[q] = k; choisi[q] = true; maj(); habiller(); garder();
      if (ici === "dialogue") { ici = "rue"; aller("dialogue"); }
    });
    const c = h("span", "vig"), i = h("img"); i.src = IMG(`p-${q}${k}-a`); i.alt = ""; c.append(i);
    b.dataset.v = k; b.append(c, h("strong", "", n));
    if (k === P.reco) b.append(h("em", "", "Mon conseil"));
    return b;
  }));
  const l = h("label", "quoi", q === "i" ? "À changer chez lui" : "À changer chez elle"), ta = h("textarea");
  ta.rows = 2; ta.maxLength = 600; ta.value = note[q]; ta.placeholder = q === "i" ? "Plus jeune, la cigarette en moins…" : "La bouche plus sérieuse, les gants plus courts…";
  ta.addEventListener("input", () => { note[q] = ta.value; garder(); });
  l.append(ta); qui.append(t, ...(Object.keys(P.v).length > 1 ? [vs] : []), desc, hum, pied, l); f.append(tab, qui); $("#fiches").append(f);
  maj(); humeur("a");
}

/* ---------------------------------------------------------- l'avis */
const R = $("#remarque");
R.value = note.r;
R.addEventListener("input", () => { note.r = R.value; garder(); });
$("#copier").addEventListener("click", () => {
  const t = ["Case 39, mes personnages :"];
  for (const q of "ic") {
    if (q === "i") t.push(`- L'inspecteur : ${PERSOS.i.v[S.i][0]}${choisi.i ? "" : " (ton conseil, je n'ai pas changé)"}`);
    else t.push(`- Clara Bell : ${note.c.trim() ? "presque" : "je garde"}`);
    if (note[q].trim()) t.push(`  À changer : ${note[q].trim()}`);
  }
  if (note.r.trim()) t.push(`Remarque : ${note.r.trim()}`);
  const c = $("#copie"), txt = t.join("\n");
  const rate = () => { R.value = txt; R.focus(); R.select(); c.textContent = "Ton navigateur refuse la copie : le texte est sélectionné au-dessus, copie-le à la main."; };
  try { navigator.clipboard.writeText(txt).then(() => { c.textContent = "Copié. Colle ça dans notre conversation."; }, rate); } catch { rate(); }
});

habiller(); placer(12); poser(); aller("accueil");
}
