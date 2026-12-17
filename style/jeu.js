{
const $ = (s) => document.querySelector(s);
const h = (tag, cl, txt) => { const n = document.createElement(tag); if (cl) n.className = cl; if (txt != null) n.textContent = txt; return n; };
const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ------------------------------------------------ ce qu'on choisit */
const STYLES = [
  ["pixel", "Pixel noir", "Sept gris et un rouge. Le plus simple à animer tout seul, et ça tourne partout."],
  ["decoupe", "Affiche découpée", "Noir, blanc, trame et rouge, à la Persona 5. Très fort en grand, les petits détails se perdent."],
  ["gravure", "Gravure", "Des traits à la plume, à la Metaphor. Superbe à l'arrêt, dur à faire bouger."],
  ["deco", "Art déco peint", "Des dégradés doux, comme une affiche de 1930. Le plus classe, le plus long à peindre."],
  ["toon", "Dessin animé 1930", "Yeux en quartier et pellicule usée. Très drôle, donc le meurtre devient plus léger."],
  ["unbit", "Deux couleurs", "Comme un vieux Macintosh. Personne d'autre ne l'a, mais ça fatigue les yeux à la longue."],
];
const GROUPES = [
  { k: "style", vue: "decor", nom: "Le décor", mot: "Toujours la même ruelle, dessinée de six façons.", o: STYLES, reco: "pixel" },
  { k: "perso", vue: "persos", nom: "Les personnages", mot: "Le même style que le décor, ou un autre : le mélange peut être très bien.", reco: "pixel", o: [
    ["pixel", "Pixel noir", "Trois images de 120 pixels suffisent pour parler et cligner des yeux."],
    ["decoupe", "Affiche découpée", "Contour blanc d'autocollant. Les visages sautent à l'écran."],
    ["gravure", "Gravure", "Des visages de vieux billets de banque."],
    ["deco", "Art déco peint", "Le plus humain des six, on lit bien les émotions."],
    ["toon", "Dessin animé 1930", "Le plus expressif, et le seul qui marche en rebondissant."],
    ["unbit", "Deux couleurs", "Du grain partout, les regards restent forts."]] },
  { k: "dial", vue: "dialogue", nom: "La boîte de dialogue", mot: "Réponds à Clara dans la scène pour les essayer.", reco: "eclats", o: [
    ["eclats", "Éclats", "Des bouts d'affiche qui claquent, à la Persona. Le rouge change de côté avec celui qui parle."],
    ["fumee", "Fumée", "Les mots se forment dans la fumée. La cigarette brûle : c'est le temps qu'il te reste pour répondre."],
    ["machine", "Machine à écrire", "L'interrogatoire se tape tout seul, tu entoures ta question en rouge."],
    ["rpg", "Pixel RPG", "La boîte classique. La plus lisible, la moins surprenante."],
    ["carton", "Film muet", "On voit la bouche bouger, puis le carton. Lent, mais très cinéma."]] },
  { k: "carte", vue: "carte", nom: "La carte", mot: "Touche les lieux dans la scène.", reco: "club", o: [
    ["club", "Maquette du club", "Tout le club vu d'en haut, les pièces s'allument. Elle suit le style du décor."],
    ["plan", "Plan au crayon rouge", "Le plan d'architecte, avec ton trajet dessus. Le plus rapide à faire."],
    ["coupe", "Maison de poupée", "Le club coupé en deux, l'inspecteur se promène de pièce en pièce."],
    ["ville", "La ville la nuit", "Pour plusieurs affaires : on roule d'un lieu à l'autre. Les lieux sont des exemples."]] },
  { k: "menu", vue: "menu", nom: "Le menu", mot: "Passe la souris ou le doigt sur les lignes.", reco: "cigarette", o: [
    ["cigarette", "La cigarette", "La braise est le curseur : elle descend jusqu'à la ligne choisie et la cendre suit."],
    ["affiche", "Grande affiche", "Tout de travers, en énorme, avec l'inspecteur. Le plus proche de Persona 5."],
    ["allumettes", "Pochette d'allumettes", "Chaque choix craque une allumette. Garde le feu sans le tabac, si le jeu vise les 12 ans."],
    ["bureau", "Le bureau", "Pas de liste : on touche les objets. Le dossier, le téléphone, le café."]] },
  { k: "annee", vue: "decor", nom: "L'année", mot: "Le 34 du titre était aussi l'année de l'affaire.", reco: "1934", o: [
    ["1934", "Rester en 1934", "39 devient juste le numéro du dossier. Rien à réécrire : le disque qu'on grave soi-même est la nouveauté de l'année."],
    ["1939", "Passer en 1939", "L'année colle au titre et la guerre commence en Europe. Il faut retoucher l'affaire et tous les documents."]] },
];
const VUES = [["decor", "Décor"], ["persos", "Persos"], ["dialogue", "Dialogue"], ["carte", "Carte"], ["menu", "Menu"]];
const IMG = (n) => `img/${n}.webp`;

/* ---------------------------------------------------------- l'etat */
const CLE = "case39-style";
const S = Object.fromEntries(GROUPES.map((g) => [g.k, g.reco])), fait = {};
let rem = "", vue = "decor";
const lire = (d) => {
  if (!d || typeof d !== "object") return;
  for (const g of GROUPES) {
    if (g.o.some((o) => o[0] === d.S?.[g.k])) S[g.k] = d.S[g.k];
    if (d.fait?.[g.k]) fait[g.k] = true;
  }
  if (typeof d.rem === "string") rem = d.rem;
};
try { lire(JSON.parse(localStorage.getItem(CLE))); } catch { /* pas de memoire, tant pis */ }
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify({ S, fait, rem })); } catch { /* idem */ } };

/* ------------------------------------------- le menage entre deux vues */
let fin = [], visible = true;
const apres = (ms, f) => { const id = setTimeout(f, ms); fin.push(() => clearTimeout(id)); };
const tous = (ms, f) => { const id = setInterval(() => { if (visible && !document.hidden) f(); }, ms); fin.push(() => clearInterval(id)); };
const attendre = (ms) => new Promise((ok) => apres(calme ? Math.min(ms, 30) : ms, ok));

const scene = $("#scene"), V = $("#vue"), fond = $("#fond");
const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
io.observe(scene);

/* ------------------------------------------------------ la pluie */
const PLUIE = {
  pixel: { ech: 384, n: 110, l: 8, v: 300, e: 1, c: "#d3cbb9", a: .5 }, unbit: { ech: 768, n: 150, l: 13, v: 620, e: 1.4, c: "#ece5d0", a: .8 },
  decoupe: { n: 46, l: 74, v: 1700, e: 3.2, c: "#fff", a: .9 }, gravure: { n: 90, l: 46, v: 1000, e: 1.3, c: "#1b1512", a: .62 },
  deco: { n: 170, l: 34, v: 900, e: 1.1, c: "#fff6e4", a: .25 }, toon: { n: 46, l: 15, v: 520, e: 5, c: "#f6ecd7", a: .75 },
};
const cp = $("#pluie"), cf = $("#fumee"), gp = cp.getContext("2d"), gf = cf.getContext("2d");
let gouttes = [], bouffees = [], source = null, W = 0, H = 0, avant = 0, reste = 0;
const bouffee = h("canvas");
bouffee.width = bouffee.height = 64;
{
  const g = bouffee.getContext("2d"), d = g.createRadialGradient(32, 32, 2, 32, 32, 32);
  d.addColorStop(0, "rgba(236,229,214,.55)"); d.addColorStop(.5, "rgba(220,212,198,.2)"); d.addColorStop(1, "rgba(220,212,198,0)");
  g.fillStyle = d; g.fillRect(0, 0, 64, 64);
}
const tailler = () => {
  const r = scene.getBoundingClientRect();
  if (!r.width) return;
  const p = PLUIE[S.style], k = p.ech ? p.ech / r.width : Math.min(devicePixelRatio || 1, 2), gros = p.ech ? 230 / r.width : .6;
  W = cp.width = Math.round(r.width * k); H = cp.height = Math.round(r.height * k);
  cf.width = Math.round(r.width * gros); cf.height = Math.round(r.height * gros);
  gouttes = Array.from({ length: p.n }, () => ({ x: Math.random() * 1.3, y: Math.random(), z: .6 + Math.random() * .8 }));
  p.k = p.ech ? 1 : k * Math.max(.5, r.width / 900);
};
const ro = new ResizeObserver(tailler);
ro.observe(scene);
const tour = (t) => {
  requestAnimationFrame(tour);
  const dt = Math.min((t - avant) / 1000, .05);
  avant = t;
  if (!visible || document.hidden || !W) return;
  const p = PLUIE[S.style];
  gp.clearRect(0, 0, W, H);
  if (!scene.dataset.fond || scene.dataset.fond === "loin") {
    gp.strokeStyle = gp.fillStyle = p.c; gp.globalAlpha = p.a; gp.lineCap = p.ech ? "butt" : "round";
    for (const o of gouttes) {
      o.y += p.v * p.k * o.z * dt / H; o.x -= p.v * p.k * o.z * .2 * dt / W;
      if (o.y > 1.05) { o.y = -.1 - Math.random() * .1; o.x = Math.random() * 1.3; }
      const x = o.x * W, y = o.y * H, l = p.l * p.k * o.z;
      if (p.ech) for (let i = 0; i < l; i++) gp.fillRect(Math.round(x + i * .2), Math.round(y - i), 1, 1);
      else { gp.lineWidth = p.e * p.k * (S.style === "toon" ? 1 : o.z); gp.beginPath(); gp.moveTo(x, y); gp.lineTo(x + l * .2, y - l); gp.stroke(); }
    }
  }
  gf.clearRect(0, 0, cf.width, cf.height);
  const s = source?.();
  if (s) {
    reste += dt * (s.n ?? 16);
    while (reste > 1) { reste--; bouffees.push({ x: s.x, y: s.y, t: 0, v: .7 + Math.random() * .7, p: Math.random() * 6.3 }); }
  }
  bouffees = bouffees.filter((b) => (b.t += dt) < 3.6);
  for (const b of bouffees) {
    const a = b.t / 3.6, r = (.018 + a * .17) * cf.width;
    const x = (b.x + Math.sin(b.p + b.t * 1.7) * .02 * b.t + .012 * b.t) * cf.width, y = (b.y - b.t * .17 * b.v) * cf.height;
    gf.globalAlpha = Math.sin(Math.PI * Math.min(1, a * 1.15 + .06)) * .5;
    gf.drawImage(bouffee, x - r, y - r, r * 2, r * 2);
  }
};
if (!calme) requestAnimationFrame(tour);
/** Ou se trouve un element dans la scene, de 0 a 1. */
const ou = (n) => { const a = scene.getBoundingClientRect(), b = n.getBoundingClientRect(); return { x: (b.x + b.width / 2 - a.x) / a.width, y: (b.y + b.height / 2 - a.y) / a.height }; };

/* ---------------------------------------------------- les portraits */
const portrait = (qui) => {
  const n = h("div", `por ${qui}`);
  n.dataset.e = "a";
  for (const e of "abc") { const i = h("img"); i.src = IMG(`p-${S.perso}-${qui}-${e}`); i.alt = ""; n.append(i); }
  let parle = false, m = 0;
  if (!calme) {
    tous(95, () => { if (parle) n.dataset.e = (m = (m + 1) % 5) % 2 ? "c" : "a"; });
    const cligne = () => apres(1900 + Math.random() * 2600, () => {
      if (!parle) { n.dataset.e = "b"; apres(130, () => { if (!parle) n.dataset.e = "a"; }); }
      cligne();
    });
    cligne();
  }
  return { n, parler: (v) => { parle = v && !calme; if (!v) n.dataset.e = "a"; } };
};
const decouper = (txt) => {
  const n = h("span", "decoupees");
  [...txt].forEach((c, i) => { const s = h("span", c === " " ? "vide" : "", c === " " ? "" : c); s.style.setProperty("--r", `${[-4, 3, -2, 5, -3, 2][i % 6]}deg`); n.append(s); });
  return n;
};

/* ------------------------------------------------------ le dialogue */
const REPS = [
  ["Where were you at eleven?", "At the bar. Ask Sam. He remembers everything I drink."],
  ["Tell me about Arthur.", "He played with his eyes closed. I should have done the same."],
  ["Say nothing.", "Good. You're the first man tonight who listens."],
];
const dialogue = () => {
  const k = S.dial;
  scene.dataset.fond = "loin"; V.classList.add("dial", k); $("#rejouer").hidden = false;
  const P = { clara: portrait("clara"), insp: portrait("insp") };
  const boite = h("div", "boite"), nom = h("strong", "nom"), txt = h("p", "txt"), reps = h("div", "reps"), sr = h("p", "sr");
  sr.setAttribute("aria-live", "polite"); txt.setAttribute("aria-hidden", "true");
  boite.append(nom, txt, h("i", "suite")); V.append(P.clara.n, P.insp.n, boite, reps, sr);
  let saute = false, feu = 0, clope = null;
  boite.addEventListener("click", () => { saute = true; });
  if (k === "fumee") {
    clope = h("div", "clope"); clope.append(h("i")); V.append(clope);
    source = () => { const r = ou(clope), b = +clope.style.getPropertyValue("--b") || 0, l = clope.getBoundingClientRect().width / scene.getBoundingClientRect().width; return { x: r.x + l / 2 - b * .78 * l, y: r.y, n: 22 }; };
  }
  const dire = async (qui, t) => {
    V.dataset.qui = qui; V.classList.remove("fini", "lu", "part"); saute = false;
    const n = qui === "clara" ? "Clara Bell" : "Inspector";
    nom.replaceChildren(k === "eclats" ? decouper(n.toUpperCase()) : n);
    sr.textContent = `${n}: ${t}`; txt.textContent = "";
    P[qui].parler(true);
    if (k === "eclats" && !calme) { boite.style.animation = "none"; void boite.offsetWidth; boite.style.animation = ""; }
    if (calme) { txt.textContent = t; V.classList.add("lu"); }
    else if (k === "carton") {
      await attendre(1300); txt.textContent = t; V.classList.add("lu");
      for (let i = 0; i < 14 + t.length / 2.4 && !saute; i++) await attendre(80);
    } else if (k === "fumee") {
      const mots = t.split(" ");
      mots.forEach((m, i) => { const s = h("span", "", `${m} `); s.style.animationDelay = `${i * .11}s`; txt.append(s); });
      for (let i = 0; i < 12 + mots.length * 1.6 && !saute; i++) await attendre(90);
      if (saute) txt.textContent = t;
    } else for (let i = 1; i <= t.length; i++) {
      txt.textContent = t.slice(0, i);
      if (saute) { txt.textContent = t; break; }
      await attendre(",.?!".includes(t[i - 1]) ? 190 : k === "machine" ? 42 : 27);
    }
    P[qui].parler(false); V.classList.add("fini"); saute = false;
    if (calme) await new Promise((ok) => apres(1800, ok));
    else for (let i = 0; i < 11 && !saute; i++) await attendre(100);
    if (k === "fumee" && !calme) { V.classList.add("part"); await attendre(480); }
  };
  const demander = () => {
    V.classList.remove("fini", "lu"); boite.style.display = "none"; V.dataset.qui = "clara";
    let pris = false;
    const prendre = async (i) => {
      if (pris) return;
      pris = true; feu = 0; reps.replaceChildren(); boite.style.display = "";
      if (i < 2) await dire("insp", REPS[i][0]);
      await dire("clara", REPS[i][1]);
      demander();
    };
    reps.replaceChildren(...REPS.map((r, i) => { const b = h("button", "", r[0]); b.type = "button"; b.style.setProperty("--i", i); b.addEventListener("click", () => prendre(i)); return b; }));
    if (clope && !calme) {
      feu = 1; let b = 0; clope.style.setProperty("--b", 0);
      const id = setInterval(() => {
        if (!feu) { clearInterval(id); return; }
        if (!visible || document.hidden) return;
        b += .1 / 14; clope.style.setProperty("--b", Math.min(1, b));
        if (b >= 1) { clearInterval(id); prendre(2); }
      }, 100);
      fin.push(() => clearInterval(id));
    }
  };
  void dire("clara", "Everybody wears a mask in here, Inspector. Yours is the hat.").then(demander);
};

/* -------------------------------------------------------- les cartes */
const PIECES = [
  ["main", "Main room", "The stage, the bar, a hundred and twenty witnesses."], ["dressing", "Dressing room", "Arthur's. One chair, one mirror, nothing broken."],
  ["booth", "Control booth", "Locked, for now."], ["office", "Victor's office", "He counts his money here. Twice."], ["alley", "Back alley", "Rain, one streetlamp, one iron door."],
];
const ZONES = {"main":{"vol":[[33.3,15.7],[64.3,43.7],[64.3,57.2],[45.2,78.8],[14.3,50.8],[14.3,37.3]],"c":[39.3,52.6]},"dressing":{"vol":[[43.8,4.2],[56.1,15.4],[56.1,28.5],[45.7,40.4],[33.3,29.2],[33.3,16.0]],"c":[44.7,27.5]},"booth":{"vol":[[56.1,15.4],[63.7,22.2],[63.7,35.4],[53.3,47.2],[45.7,40.4],[45.7,27.2]],"c":[54.7,36.5]},"office":{"vol":[[63.7,22.2],[74.7,32.2],[74.7,45.3],[64.3,57.2],[53.3,47.2],[53.3,34.1]],"c":[64.0,44.9]},"alley":{"vol":[[75.4,26.4],[85.7,35.8],[85.7,55.3],[56.2,88.7],[45.9,79.4],[45.9,59.9]],"c":[65.8,66]},"bureau":{"board":[48.2,50.5],"notes":[74.8,54.9],"map":[20.2,58.2],"phone":[21.1,23.1],"smoke":[86,37.5],"coffee":[70.1,25.6]}};
/** La fiche du lieu, et la visite toute seule tant que personne ne touche. */
const visite = (liste, aller, ms = 2300) => {
  const f = h("div", "fiche"), st = h("strong"), l = h("span");
  f.append(st, l); V.append(f);
  let i = -1, main = false;
  const va = (j, soi) => {
    if (soi) main = true;
    if (j === i) return;
    st.textContent = liste[j][1]; l.textContent = liste[j][2];
    f.classList.remove("neuf"); void f.offsetWidth; f.classList.add("neuf");
    aller(j, i); i = j;
  };
  va(0);
  if (!calme) tous(ms, () => { if (!main) va((i + 1) % liste.length); });
  return va;
};
const dessin = (html) => {
  const d = h("div");
  d.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">${html}</svg>`;
  const s = d.firstChild; V.append(s); return s;
};
const toucher = (svg, noms, va) => noms.forEach((n, j) => {
  const g = svg.querySelector(`[data-l="${n[0]}"]`);
  g.setAttribute("role", "button"); g.setAttribute("tabindex", "0"); g.setAttribute("aria-label", n[1]);
  for (const e of ["pointerenter", "click", "focus"]) g.addEventListener(e, () => va(j, true));
});
const tracer = (p, ms) => {
  if (calme) return;
  const l = p.getTotalLength();
  p.animate([{ strokeDasharray: `${l} ${l}`, strokeDashoffset: l }, { strokeDasharray: `${l} ${l}`, strokeDashoffset: 0 }], { duration: ms, easing: "ease-in-out" });
};
const FIG = `<path d="M-24 0L-19 -62Q-17 -82 0 -84Q17 -82 19 -62L24 0Z" fill="#0b0a0c"/><circle cy="-95" r="13" fill="#0b0a0c"/><path d="M-27 -100Q0 -90 27 -100Q24 -108 14 -107Q13 -126 0 -122Q-13 -126 -14 -107Q-24 -108 -27 -100Z" fill="#0b0a0c"/><circle cx="17" cy="-90" r="4" fill="#e0142a"/>`;

const CARTES = {
  club() {
    scene.dataset.fond = "non";
    scene.style.background = { gravure: "#1f1915", unbit: "#1d1a15", deco: "#1e1c22", toon: "#2a2523" }[S.style] ?? "#0b0a0e";
    const p = h("div", "plateau"), b0 = h("img");
    b0.src = IMG(`c-${S.style}-club0`); b0.alt = ""; p.append(b0);
    const lits = PIECES.map(([k]) => { const i = h("img", "lit"); i.src = IMG(`c-${S.style}-club1`); i.alt = ""; i.style.clipPath = `polygon(${ZONES[k].vol.map(([x, y]) => `${x}% ${y}%`).join(",")})`; p.append(i); return i; });
    let va = null;
    const b = PIECES.map(([k, n], j) => {
      const q = h("button"); q.type = "button"; q.setAttribute("aria-label", n); q.style.left = `${ZONES[k].c[0]}%`; q.style.top = `${ZONES[k].c[1]}%`;
      for (const e of ["pointerenter", "click", "focus"]) q.addEventListener(e, () => va(j, true));
      p.append(q); return q;
    });
    V.append(p);
    va = visite(PIECES, (j) => { lits.forEach((x, i) => x.classList.toggle("on", i === j)); b.forEach((x, i) => x.classList.toggle("on", i === j)); });
  },
  plan() {
    scene.dataset.fond = "non";
    const T = { dressing: [330, 110, 330, 220], booth: [660, 110, 230, 220], office: [890, 110, 260, 220], main: [330, 400, 820, 370], alley: [1150, 110, 170, 660] };
    const C = { dressing: [495, 225], booth: [775, 225], office: [1020, 225], main: [770, 590], alley: [1235, 470] };
    const E = { dressing: [592, 365], booth: [772, 365], office: [1022, 365], main: [745, 365], alley: [1150, 368] };
    const mots = { dressing: ["Dressing", "room"], booth: ["Control", "booth"], office: ["Victor's", "office"], main: ["Main room"], alley: ["Alley"] };
    const salle = ([k]) => {
      const [x, y, w, hh] = T[k], al = k === "alley";
      const t = mots[k].map((m, i) => `<text x="${C[k][0]}" y="${C[k][1] + 10 + (i - (mots[k].length - 1) / 2) * 40}" text-anchor="middle" font-family="Special Elite,monospace" font-size="33" fill="#241d18">${m}</text>`).join("");
      return `<g data-l="${k}"><rect class="halo" x="${x}" y="${y}" width="${w}" height="${hh}" fill="#f4ebd6" fill-opacity="${al ? 0 : .85}" stroke="#241d18" stroke-width="${al ? 5 : 14}" ${al ? 'stroke-dasharray="18 14"' : ""}/>${t}</g>`;
    };
    const svg = dessin(`<defs><filter id="crayon"><feTurbulence baseFrequency=".035" numOctaves="3" seed="4"/><feDisplacementMap in="SourceGraphic" scale="7"/></filter></defs>
      <rect width="1600" height="900" fill="#e9dec5"/><g stroke="#d3c6a8" stroke-width="1.5">${Array.from({ length: 40 }, (_, i) => `<path d="M${i * 40} 0V900"/>`).join("")}${Array.from({ length: 23 }, (_, i) => `<path d="M0 ${i * 40}H1600"/>`).join("")}</g>
      <g transform="translate(0 -46)">${PIECES.map(salle).join("")}
      <g fill="none" stroke="#241d18" stroke-width="4" pointer-events="none"><path d="M330 330V400M1150 330V400" stroke-width="14"/><path d="M360 430H560V740H360Z" stroke-dasharray="7 7"/><path d="M640 720H1010V745H640Z"/>${[[690, 480], [880, 480], [1000, 560], [650, 650]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="26"/>`).join("")}<circle cx="1235" cy="640" r="13"/><path d="M380 130H470V152H380ZM1096 126H1138V206H1096Z"/></g>
      <path d="M560 322h64v16h-64zM740 322h64v16h-64zM990 322h64v16h-64zM700 392h90v16h-90zM1142 345h16v46h-16z" fill="#f4ebd6" pointer-events="none"/>
      <g font-family="Special Elite,monospace" font-size="24" fill="#6b5f50" pointer-events="none"><text x="420" y="600">Stage</text><text x="800" y="708">Bar</text></g>
      <g filter="url(#crayon)" fill="none" stroke="#d0142a" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" pointer-events="none"><path class="trajet" opacity=".85"/><path class="rond" stroke-width="10"/></g>
      <text x="1310" y="852" text-anchor="end" font-family="Reenie Beanie,cursive" font-size="58" fill="#d0142a" pointer-events="none">who was where at eleven?</text></g>`);
    const rond = svg.querySelector(".rond"), trajet = svg.querySelector(".trajet");
    const va = visite(PIECES, (j, d) => {
      const k = PIECES[j][0], [x, y] = C[k], a = { main: 150, alley: 78 }[k] ?? 108, b = k === "main" ? 58 : 66;
      rond.setAttribute("d", `M${x - a * .7} ${y - b * .8}C${x + a * .6} ${y - b * 1.5} ${x + a * 1.2} ${y - b * .3} ${x + a} ${y + b * .4}C${x + a * .6} ${y + b * 1.4} ${x - a} ${y + b * 1.3} ${x - a * 1.05} ${y + b * .1}C${x - a} ${y - b} ${x - a * .2} ${y - b * 1.35} ${x + a * .5} ${y - b}`);
      if (d >= 0) { const q = PIECES[d][0]; trajet.setAttribute("d", `M${[C[q], E[q], E[k], C[k]].map((p) => p.join(" ")).join("L")}`); tracer(trajet, 700); }
      tracer(rond, 620);
    });
    toucher(svg, PIECES, va);
  },
  coupe() {
    scene.dataset.fond = "non";
    const T = { dressing: [330, 200, 310, 220], booth: [654, 200, 210, 220], office: [878, 200, 292, 220], main: [330, 434, 840, 300], alley: [1184, 150, 250, 584] };
    const meuble = {
      dressing: '<path d="M380 420V340H500V420M400 340V262H480V340" fill="none" stroke="#0b0a0c" stroke-width="10"/><g fill="#fff5df"><circle cx="400" cy="262" r="7"/><circle cx="440" cy="256" r="7"/><circle cx="480" cy="262" r="7"/></g><path d="M540 420V372H590V420M590 372V330" fill="none" stroke="#0b0a0c" stroke-width="9"/>',
      booth: '<path d="M690 420V350H830V420Z" fill="#0b0a0c"/><ellipse cx="760" cy="344" rx="52" ry="9" fill="#0b0a0c"/><path d="M806 342L782 326" stroke="#0b0a0c" stroke-width="7"/><circle cx="760" cy="341" r="6" fill="#e0142a"/><path d="M700 260h44v44h-44z" fill="#0b0a0c"/>',
      office: '<path d="M930 420V360H1090V420Z" fill="#0b0a0c"/><path d="M1000 360V330M976 330H1024L1010 308H990Z" stroke="#0b0a0c" stroke-width="6" fill="#0b0a0c"/><path d="M1110 420V250H1150V420Z" fill="#0b0a0c"/>',
      main: '<path d="M330 734V690H620V734Z" fill="#0b0a0c"/><path d="M330 434H420Q400 560 430 690H330Z" fill="#b01024"/><path d="M460 690V640Q470 612 560 618L590 640V690H576V652H474V690Z" fill="#0b0a0c"/><path d="M900 734V650H1130V734Z" fill="#0b0a0c"/><path d="M920 650v-34h12v34zM950 650v-44h12v44zM980 650v-30h12v30zM1080 650v-40h12v40z" fill="#0b0a0c"/><path d="M700 734V690M668 688H732M800 734V690M768 688H832" stroke="#0b0a0c" stroke-width="9"/><path d="M696 684h8v-14h-8zM796 684h8v-14h-8z" fill="#fff5df"/>',
      alley: '<path d="M1330 734V330Q1330 296 1290 296" fill="none" stroke="#0b0a0c" stroke-width="11"/><path d="M1262 312H1318L1304 290H1276Z" fill="#0b0a0c"/><path d="M1196 734V600H1212V734Z" fill="#0b0a0c"/><path d="M1370 734V672H1420V734Z" fill="#0b0a0c"/>',
    };
    const salle = ([k]) => {
      const [x, y, w, hh] = T[k], al = k === "alley";
      const lum = al ? '<path class="lum" d="M1270 312H1310L1390 734H1190Z" fill="url(#faisc)"/>' : `<rect class="lum" x="${x}" y="${y}" width="${w}" height="${hh}" fill="url(#lum)"/>`;
      return `<g data-l="${k}"><rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="${al ? "transparent" : "#2f2a2d"}"/>${lum}${meuble[k]}<rect class="halo" x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${hh - 8}" fill="none"/></g>`;
    };
    const svg = dessin(`<defs><linearGradient id="lum" y2="1" x2="0"><stop stop-color="#fff0cf"/><stop offset="1" stop-color="#b9a988"/></linearGradient><linearGradient id="faisc" y2="1" x2="0"><stop stop-color="#fff0cf" stop-opacity=".75"/><stop offset="1" stop-color="#fff0cf" stop-opacity=".12"/></linearGradient></defs>
      <style>.lum{opacity:0;transition:opacity .4s}.on .lum{opacity:1}.corps{transition:transform .8s cubic-bezier(.4,0,.3,1)}</style>
      <rect width="1600" height="900" fill="#1b181e"/><circle cx="250" cy="150" r="54" fill="#f0e7d3"/><g fill="#29252c">${[[60, 330, 150], [180, 250, 120], [1440, 280, 170], [0, 420, 90], [1380, 120, 90]].map(([x, y, w]) => `<path d="M${x} ${y}h${w}V900h-${w}z"/>`).join("")}</g>
      <path d="M310 180H1190V760H310Z" fill="#0b0a0c"/><path d="M290 168H1210V186H290ZM380 168V96H470V168ZM372 96H478L425 60Z" fill="#4a4340"/><path d="M0 734H1600V900H0Z" fill="#0b0a0c"/>
      ${PIECES.map(salle).join("")}
      <g pointer-events="none"><path d="M1196 360h44v226h-44z" fill="#0b0a0c" stroke="#e0142a" stroke-width="4"/>${[..."VELVET"].map((c, i) => `<text x="1218" y="${396 + i * 35}" text-anchor="middle" font-family="Limelight,serif" font-size="32" fill="#ff3247">${c}</text>`).join("")}</g>
      <g class="corps" pointer-events="none">${FIG}</g>`);
    const X = { dressing: [520, 420], booth: [676, 420], office: [905, 420], main: [860, 734], alley: [1290, 734] };
    const corps = svg.querySelector(".corps"), gs = PIECES.map((p) => svg.querySelector(`[data-l="${p[0]}"]`));
    const va = visite(PIECES, (j) => { gs.forEach((g, i) => g.classList.toggle("on", i === j)); const [x, y] = X[PIECES[j][0]]; corps.style.transform = `translate(${x}px,${y}px)`; });
    toucher(svg, PIECES, va);
  },
  ville() {
    scene.dataset.fond = "non";
    const L = [["velvet", "The Velvet", "Jazz until two. A body since eleven."], ["precinct", "9th Precinct", "Cold coffee, warm typewriter."], ["flat", "Clara's flat", "Two names on the letters."], ["morgue", "City morgue", "The only quiet place in town."], ["docks", "The docks", "Everything comes in here. Some of it goes out."]];
    const C = { velvet: [800, 420], precinct: [480, 270], flat: [1120, 270], morgue: [480, 570], docks: [1120, 670] };
    let g = 39;
    const r = () => (g = (g * 16807) % 2147483647) / 2147483647;
    const xs = [-10, 160, 320, 480, 640, 800, 960, 1120, 1280, 1440, 1610], ys = [-20, 120, 270, 420, 570, 670, 820, 920];
    const gris = (v, o = 1) => `rgba(${v},${v - 4},${v + 3},${o})`;
    let blocs = "";
    for (let j = 0; j < ys.length - 1; j++) for (let i = 0; i < xs.length - 1; i++) {
      const x = xs[i] + 12, y = ys[j] + 12, w = xs[i + 1] - xs[i] - 24, hh = ys[j + 1] - ys[j] - 24;
      if (i === 5 && j === 1) {
        blocs += `<path d="M${x} ${y}h${w}v${hh}h${-w}z" fill="#25242a"/>${Array.from({ length: 15 }, () => { const u = x + 14 + r() * (w - 28), v = y + 14 + r() * (hh - 28); return `<circle cx="${u + 3}" cy="${v + 5}" r="12" fill="#0e0c10"/><circle cx="${u}" cy="${v}" r="11" fill="#4b4850"/>`; }).join("")}`;
        continue;
      }
      blocs += `<path d="M${x - 4} ${y - 4}h${w + 8}v${hh + 8}h${-w - 8}z" fill="#2b272b"/>`;
      for (let a = x; a < x + w - 18;) {
        const l = Math.min(38 + r() * 56, x + w - a) - 3, v = 74 + r() * 44 | 0, e = 22 + r() * Math.min(46, hh * .45), s = r() * 14;
        blocs += `<path d="M${a} ${y + s}h${l}v${hh - s - e}h${-l}z" fill="${gris(v)}"/><path d="M${a + 4} ${y + s + 4}h${l - 8}v${hh - s - e - 8}h${8 - l}z" fill="none" stroke="${gris(v - 26)}" stroke-width="2.5"/>`;
        blocs += r() < .5 ? `<circle cx="${a + l * .5}" cy="${y + s + (hh - s - e) * .45}" r="8" fill="${gris(v - 34)}"/><circle cx="${a + l * .5 - 2}" cy="${y + s + (hh - s - e) * .45 - 3}" r="6" fill="${gris(v + 26)}"/>` : `<path d="M${a + l * .3} ${y + s + 14}h15v12h-15z" fill="${gris(v - 34)}"/>`;
        blocs += `<path d="M${a} ${y + hh - e}h${l}v${e}h${-l}z" fill="${gris(38)}"/>`;
        for (let m = y + hh - e + 6; m < y + hh - 9; m += 13) for (let q = a + 6; q < a + l - 8; q += 11) blocs += `<path d="M${q} ${m}h5v7h-5z" fill="#f4dfae" opacity="${r() < .4 ? .95 : .12}"/>`;
        a += l + 3;
      }
    }
    const svg = dessin(`<rect width="1600" height="900" fill="#0e0c10"/><g transform="rotate(-7 800 450) translate(-96 -54) scale(1.12)"><g stroke="#17141a" stroke-width="26">${xs.slice(1, -1).map((x) => `<path d="M${x} 0V900"/>`).join("")}${ys.slice(1, -1).map((y) => `<path d="M0 ${y}H1600"/>`).join("")}</g>${blocs}
      <path d="M1290 900Q1260 760 1380 640T1640 420V900Z" fill="#201e27"/><path d="M1340 860q60-30 120 0M1410 760q50-26 100 0M1480 660q44-22 90 0" stroke="#8a8494" stroke-width="5" fill="none"/><path d="M1120 748H1350V776H1120Z" fill="#6b6157"/>
      <path class="route" fill="none" stroke="#e0142a" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>
      <g class="auto"><path d="M18 -14L150 -54V54L18 14Z" fill="#fff0cf" opacity=".3"/><rect x="-26" y="-13" width="52" height="26" rx="8" fill="#f0e7d3" stroke="#0b0a0c" stroke-width="5"/><path d="M-8 -9H8V9H-8Z" fill="#0b0a0c"/></g>
      ${L.map(([k, n]) => { const [x, y] = C[k], w = n.length * 17 + 40, c = k === "velvet" ? "#e0142a" : "#0b0a0c"; return `<g data-l="${k}" transform="rotate(7 ${x} ${y})"><path d="M${x} ${y - 14}L${x - 15} ${y - 44}H${x + 15}Z" fill="${c}"/><rect class="halo" x="${x - w / 2}" y="${y - 96}" width="${w}" height="56" fill="${c}" stroke="#f0e7d3" stroke-width="3"/><text x="${x}" y="${y - 55}" text-anchor="middle" font-family="League Gothic,Impact" font-size="40" letter-spacing="1" fill="#fff5e2">${n}</text></g>`; }).join("")}</g>`);
    const auto = svg.querySelector(".auto"), route = svg.querySelector(".route");
    const va = visite(L, (j, d) => {
      const [x, y] = C[L[j][0]], [a, b] = d < 0 ? [x, y] : C[L[d][0]];
      route.setAttribute("d", `M${a} ${b}H${x}V${y}`);
      const t = (u, v, o) => `translate(${u}px,${v}px) rotate(${o}deg)`;
      const d1 = Math.abs(x - a), d2 = Math.abs(y - b), l = d1 + d2, o1 = x < a ? 180 : 0, o2 = !d2 ? o1 : y < b ? (o1 ? 270 : -90) : 90, m = d1 / (l || 1);
      auto.style.transform = t(x, y, o2);
      if (calme || d < 0) return;
      const o = { duration: 500 + l * 1.5, easing: "ease-in-out" };
      auto.animate([{ transform: t(a, b, o1) }, { transform: t(x, b, o1), offset: Math.max(.01, m - .02) }, { transform: t(x, b, o2), offset: Math.min(.99, m + .02) }, { transform: t(x, y, o2) }], o);
      tracer(route, o.duration);
    }, 2900);
    toucher(svg, L, va);
  },
};

/* --------------------------------------------------------- les menus */
const LIGNES = [["Continue", "The rain hasn't stopped either."], ["Case board", "Pull a thread, see who falls."], ["Map", "Five rooms, one body."], ["Notebook", "What they said. What they meant."], ["Smoke break", "Saves the game. Not the lungs."], ["Leave", "The dead can wait."]];
/** Une liste de boutons : survol, clavier, et un tour tout seul au debut. */
const liste = (boutons, aller, depart = 0) => {
  let i = -1, main = false;
  const va = (j, soi) => {
    if (soi) main = true;
    if (j === i) return;
    i = j; boutons.forEach((b, q) => (b.closest("li") ?? b).classList.toggle("on", q === j)); aller(j);
  };
  boutons.forEach((b, j) => {
    b.type = "button";
    for (const e of ["pointerenter", "click", "focus"]) b.addEventListener(e, () => va(j, true));
    b.addEventListener("keydown", (e) => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (d) { e.preventDefault(); boutons[(j + d + boutons.length) % boutons.length].focus(); }
    });
  });
  va(depart);
  if (!calme) tous(1700, () => { if (!main) va((i + 1) % boutons.length); });
};
const pied = () => { const d = h("p", "dit"); V.append(d); return d; };
const MENUS = {
  cigarette() {
    scene.dataset.fond = "loin"; V.classList.add("men", "mcig");
    const inc = h("div", "incl"), t = h("div", "tige"), br = h("div", "braise"), ul = h("ul"), d = pied();
    t.append(h("div", "cendre"), br); inc.append(t, ul);
    const b = LIGNES.map((l, i) => { const li = h("li"), q = h("button", "", l[0]); li.style.top = `${14 + i * 14.2}%`; li.append(q); ul.append(li); return q; });
    V.append(portrait("insp").n, inc);
    source = () => ({ ...ou(br), n: 26 });
    liste(b, (j) => { t.style.setProperty("--y", `${((14 + j * 14.2) * 1.12 - 3) / 1.06}%`); d.textContent = LIGNES[j][1]; });
  },
  affiche() {
    scene.dataset.fond = "non"; V.classList.add("men", "maff");
    const ul = h("ul"), d = pied();
    const b = LIGNES.map((l, i) => {
      const li = h("li"), q = h("button");
      q.setAttribute("aria-label", l[0]); q.style.setProperty("--t", `${[12, 9.4, 13.5, 9.8, 8.6, 10.6][i]}cqh`);
      [...l[0].toUpperCase()].forEach((c, k) => { const s = h("span", "", c === " " ? "\u00a0" : c); s.style.setProperty("--r", `${[-5, 3, -2, 6, 0, -4][(k + i) % 6]}deg`); s.style.setProperty("--e", [1, 1.12, .92, 1.05, .96][(k * 2 + i) % 5]); q.append(s); });
      li.append(q); ul.append(li); return q;
    });
    V.append(portrait("insp").n, ul);
    liste(b, (j) => { d.textContent = LIGNES[j][1]; });
  },
  allumettes() {
    scene.dataset.fond = "non"; V.classList.add("men", "mall");
    const c = h("div", "carnet"), r = h("div", "rabat"), st = h("strong"), p = h("span"), ul = h("ul");
    r.append(st, p); c.append(r, ul);
    const b = LIGNES.map((l) => { const li = h("li"), q = h("button"); q.append(h("span", "", l[0])); li.append(h("div", "bois"), q); ul.append(li); return q; });
    V.append(portrait("insp").n, c);
    const bois = [...ul.querySelectorAll(".bois")];
    let a = 0;
    source = () => { const o = ou(bois[a]), hh = bois[a].getBoundingClientRect().height / scene.getBoundingClientRect().height; return { x: o.x, y: o.y - hh / 2 - .13, n: 7 }; };
    liste(b, (j) => { a = j; st.textContent = LIGNES[j][0]; p.textContent = LIGNES[j][1]; });
  },
  bureau() {
    scene.dataset.fond = "non"; V.classList.add("men", "mbur");
    scene.style.background = { gravure: "#1f1915", unbit: "#1d1a15", deco: "#141217", toon: "#2a2523" }[S.style] ?? "#0b0a0e";
    const O = [["phone", 0, "Someone is still on the line."], ["board", 1], ["map", 2], ["notes", 3], ["smoke", 4], ["coffee", 5, "It's cold anyway."]];
    const p = h("div", "plateau"), im = h("img"), v = h("div", "voile"), f = h("div", "fiche"), st = h("strong"), l = h("span");
    im.src = IMG(`c-${S.style}-bureau`); im.alt = ""; f.append(st, l); p.append(im, v);
    const b = O.map(([k, i]) => {
      const q = h("button"), [x, y] = ZONES.bureau[k];
      q.setAttribute("aria-label", LIGNES[i][0]); q.style.left = `${x}%`; q.style.top = `${y}%`;
      if (k === "board") { q.style.width = "27%"; q.style.height = "30%"; }
      if (k === "map") q.style.width = "22%";
      q.append(h("i")); p.append(q); return q;
    });
    V.append(p, f);
    liste(b, (j) => {
      const [k, i, m] = O[j], [x, y] = ZONES.bureau[k];
      v.style.setProperty("--x", `${x}%`); v.style.setProperty("--yy", `${y}%`); st.textContent = LIGNES[i][0]; l.textContent = m ?? LIGNES[i][1];
    }, 1);
    source = () => { const q = p.getBoundingClientRect(), s = scene.getBoundingClientRect(); return { x: (q.x + q.width * .868 - s.x) / s.width, y: (q.y + q.height * .262 - s.y) / s.height, n: 9 }; };
  },
};

/* ---------------------------------------------------------- les vues */
const voir = {
  decor() {
    scene.removeAttribute("data-fond");
    if (S.style === "toon") { const m = h("img", "marcheur"); m.src = "img/marche.svg"; m.alt = ""; V.append(m); }
    const l = h("div", "logo");
    l.append(S.style === "decoupe" ? decouper("CASE 39") : h("span", "", "Case 39"), h("small", "", S.annee === "1934" ? "Saturday, November 17, 1934" : "Saturday, November 18, 1939"));
    V.append(l);
  },
  persos() {
    scene.dataset.fond = "loin"; V.classList.add("duel");
    const a = portrait("insp"), b = portrait("clara");
    const nom = (n, m) => { const p = h("p"); p.append(h("strong", "", n), m); return p; };
    V.append(a.n, b.n, nom("The Inspector", "Never takes the hat off"), nom("Clara Bell", "Sings at the Velvet"));
    let t = 0;
    tous(1500, () => { t++; a.parler(t % 4 === 1); b.parler(t % 4 === 3); });
  },
  dialogue,
  carte() { CARTES[S.carte](); },
  menu() { MENUS[S.menu](); },
};
const montrer = () => {
  fin.forEach((f) => f()); fin = []; source = null; bouffees = [];
  V.className = "vue"; V.replaceChildren(); V.removeAttribute("data-qui"); $("#rejouer").hidden = true; scene.style.background = "";
  scene.dataset.style = S.style; scene.dataset.perso = S.perso;
  const f = IMG(`s-${S.style}`);
  if (!fond.src.endsWith(f)) fond.src = f;
  tailler(); voir[vue]();
  for (const b of $("#vues").children) b.setAttribute("aria-pressed", b.dataset.v === vue);
  dit();
};
$("#rejouer").addEventListener("click", montrer);
$("#vues").append(...VUES.map(([k, n]) => { const b = h("button", "", n); b.type = "button"; b.dataset.v = k; b.addEventListener("click", () => { vue = k; montrer(); }); return b; }));

/* ------------------------------------------------------ les options */
const dit = () => {
  const n = (k) => nomDe(GROUPES.find((g) => g.k === k)), m = $("#melange"), b = (x) => h("b", "", x);
  m.replaceChildren("Là, tu vois : décor ", b(n("style")), ", persos ", b(n("perso")), ...({ dialogue: [", dialogue ", b(n("dial"))], carte: [", carte ", b(n("carte"))], menu: [", menu ", b(n("menu"))] }[vue] ?? []), ".");
};
const nomDe = (g) => g.o.find((o) => o[0] === S[g.k])[1];
const compter = () => {
  const n = GROUPES.filter((g) => fait[g.k]).length;
  $("#mini").style.setProperty("--f", n / GROUPES.length);
  $("#compte").textContent = n === GROUPES.length ? "Tout est choisi" : `${n} choix sur ${GROUPES.length}`;
  $("#liste").replaceChildren(...GROUPES.map((g) => { const d = h("div"); d.append(h("dt", "", g.nom), h("dd", fait[g.k] ? "" : "non", fait[g.k] ? nomDe(g) : "pas encore choisi")); return d; }));
};
const majs = [];
$("#choix").append(...GROUPES.map((g) => {
  const s = h("section", "groupe"), t = h("h2", "", g.nom), os = h("div", "options");
  t.id = `g-${g.k}`; s.setAttribute("aria-labelledby", t.id);
  const maj = () => [...os.children].forEach((b) => b.setAttribute("aria-pressed", !!fait[g.k] && S[g.k] === b.dataset.o));
  for (const [k, n, m] of g.o) {
    const b = h("button", "option"), v = h("span", "vig");
    b.type = "button"; b.dataset.o = k;
    if (g.k === "annee") v.append(h("b", "", k));
    else { const i = h("img"); i.width = 480; i.height = 270; i.alt = ""; i.loading = "lazy"; i.src = IMG(`v-${g.k}-${k}`); v.append(i); }
    b.append(v, h("strong", "", n));
    if (k === g.reco) b.append(h("em", "", "Mon conseil"));
    b.append(h("span", "mot", m));
    b.addEventListener("click", () => { S[g.k] = k; fait[g.k] = true; vue = g.vue; maj(); compter(); garder(); montrer(); });
    os.append(b);
  }
  majs.push(maj);
  maj(); s.append(t, h("p", "", g.mot), os);
  return s;
}));

for (const b of document.querySelectorAll(".conseils")) b.addEventListener("click", () => {
  for (const g of GROUPES) { S[g.k] = g.reco; fait[g.k] = true; }
  majs.forEach((f) => f()); compter(); garder(); montrer();
});

const R = $("#remarque");
R.value = rem;
R.addEventListener("input", () => { rem = R.value; garder(); });
$("#copier").addEventListener("click", () => {
  const t = ["Case 39, mes choix :", ...GROUPES.map((g) => `- ${g.nom} : ${fait[g.k] ? nomDe(g) : "pas encore choisi"}`), ...(rem.trim() ? [`Remarque : ${rem.trim()}`] : [])].join("\n");
  const c = $("#copie"), rate = () => { R.value = t; R.focus(); R.select(); c.textContent = "Ton navigateur refuse la copie : le texte est sélectionné au-dessus, copie-le à la main."; };
  try { navigator.clipboard.writeText(t).then(() => { c.textContent = "Copié. Colle ça dans notre conversation."; }, rate); } catch { rate(); }
});
compter(); montrer();
}
