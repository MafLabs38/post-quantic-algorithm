// The words of the page, in French and English. Entries ending in "Html" hold a little markup and are written
// with innerHTML: they are constants of this file, never user input.

const fr = {
  "meta.title": "Le point introuvable — la crypto post-quantique en 2D",
  "lang.switch": "EN",
  "lang.label": "Read in English",
  "hero.kicker": "Cryptographie post-quantique, version bac à sable",
  "hero.title": "Le point introuvable",
  "hero.ledeHtml":
    "Un ordinateur quantique assez gros casserait RSA et les courbes elliptiques (merci Peter Shor). Le NIST a donc standardisé en 2024 <strong>ML‑KEM</strong> (FIPS 203) et <strong>ML‑DSA</strong> (FIPS 204), qui reposent sur un autre problème&nbsp;: retrouver un point caché dans un <em>réseau</em> de points. Voici l'idée, en 2D, avec les doigts.",
  "hero.cta": "C'est parti ↓",

  "c1.title": "Un réseau, deux points de vue",
  "c1.bodyHtml":
    "Un <em>réseau</em>, c'est une grille infinie de points&nbsp;: tout ce qu'on atteint en additionnant deux vecteurs autant de fois qu'on veut. Mais la même grille se décrit avec des vecteurs très différents. <span class='bob'>Bob</span> garde pour lui une <strong>bonne base</strong>&nbsp;: deux vecteurs courts, presque perpendiculaires. Il publie une <strong>mauvaise base</strong>&nbsp;: deux vecteurs longs, presque parallèles. Mêmes points, autre perspective.",
  "c1.hint":
    "Chaque étape remplace un vecteur par sa somme avec l'autre : les points ne bougent pas d'un pixel, et l'aire de la cellule reste la même. Mais regarder la grille avec l'une ou l'autre base, ça change tout : c'est le chapitre suivant.",
  "c1.toPublic": "Brouiller la base ▶",
  "c1.toPrivate": "◀ Revenir à la bonne base",
  "c1.newKeys": "Nouvelle clé",
  "c1.private": "bonne base (privée)",
  "c1.public": "mauvaise base (publique)",
  "c1.step": "étape {n}/{total}",
  "c1.stats": "angle {angle}° · longueurs {l1} et {l2} · aire {area}",

  "c2.title": "Le même message, vu par Bob et vu par Ève",
  "c2.bodyHtml":
    "Chacun regarde la grille <strong>dans son propre repère</strong>&nbsp;: ses deux vecteurs deviennent ses axes, et chaque point du réseau prend des coordonnées entières. Résultat&nbsp;: dans son repère, chacun voit une grille bien carrée. Toute la différence est dans ce que devient le <span class='noise'>bruit</span>. Le message (en blanc) est un point du réseau&nbsp;; le chiffré (en jaune) est ce point un peu décalé. Pour déchiffrer, on arrondit le point jaune à la case la plus proche (l'arrondi de Babai). Chez Bob, le bruit reste un petit nuage rond&nbsp;; chez Ève, le changement de repère l'étire en une aiguille qui traverse des dizaines de cases.",
  "c2.hint":
    "Touchez une case pour y poser le message, faites glisser le point jaune dans l'un ou l'autre repère : vous êtes le bruit. Les petits points jaunes sont 150 autres tirages du même bruit.",
  "c2.noise": "Bruit",
  "c2.reroll": "Nouveau bruit",
  "c2.replay": "▶ Revoir le changement de repère",
  "c2.world": "le monde, tel qu'il est",
  "c2.bobFrame": "Repère de Bob (bonne base)",
  "c2.eveFrame": "Repère d'Ève (mauvaise base)",
  "c2.bobLine": "Bob : message en {m}, il arrondit à {r}",
  "c2.eveLine": "Ève : message en {m}, elle arrondit à {r}",
  "c2.spread": "le bruit s'étale sur ≈ {n} cases",
  "c2.message": "message",
  "c2.cipher": "chiffré",
  "c2.chartTitle": "Taux de réussite selon le bruit (400 essais par point)",
  "c2.chartBob": "Bob (bonne base)",
  "c2.chartEve": "Ève (mauvaise base)",
  "c2.takeaway":
    "Mêmes points, même message, même bruit. Mais dans le repère d'Ève, le bruit est démesuré : l'arrondi tombe n'importe où.",

  "c3.title": "À vous de jouer : vous êtes Ève",
  "c3.bodyHtml":
    "Ève n'a que la mauvaise base. Son seul espoir&nbsp;: la redresser. Elle a le droit d'ajouter ou de retirer un vecteur à l'autre (le réseau ne change pas). <strong>Raccourcissez les deux vecteurs jusqu'à ce qu'ils fassent au moins 60°.</strong>",
  "c3.moves": "Coups : {n}",
  "c3.stats": "angle {angle}° · longueurs {l1} et {l2}",
  "c3.win": "Bonne base retrouvée en {n} coups ! Ève peut lire tous les messages de Bob.",
  "c3.auto": "Laisser Gauss faire",
  "c3.undo": "Annuler",
  "c3.reset": "Recommencer",
  "c3.gaussNote":
    "En 2D, l'algorithme de réduction de Lagrange et Gauss (fin du XVIIIᵉ siècle !) y arrive en une poignée d'étapes.",
  "c3.realTitle": "Alors pourquoi c'est sûr ?",
  "c3.realBodyHtml":
    "Parce que les vraies clés ne vivent pas dans un plan. Dans ML‑KEM, le réseau a <strong>des centaines de dimensions</strong>, et les meilleurs algorithmes connus (LLL, BKZ…) n'y trouvent plus de bonne base en un temps raisonnable. Ordres de grandeur, d'après les estimations « core-SVP » de la spécification Kyber, avec <strong>un milliard de machines</strong> faisant chacune un milliard d'opérations par seconde&nbsp;:",
  "c3.card2d": "Ce jeu, en 2D",
  "c3.card2dOps": "quelques opérations",
  "c3.card2dTime": "instantané",
  "c3.ops": "≈ 2{exp} opérations",
  "c3.years": "≈ 10{exp} ans",
  "c3.universe": "≈ l'âge de l'Univers",
  "c3.universeTimes": "10{exp} fois l'âge de l'Univers",
  "c3.quantumHtml":
    "Et un ordinateur quantique&nbsp;? Il grappille un peu (≈ 2<sup>107</sup>, 2<sup>166</sup>, 2<sup>232</sup>), mais on ne connaît pas d'équivalent de l'algorithme de Shor pour les réseaux.",

  "c4.title": "Le vrai moteur de ML‑KEM : l'horloge du bruit",
  "c4.bodyHtml":
    "ML‑KEM ne publie pas une mauvaise base à la lettre&nbsp;: il publie des équations bruitées, <code>b = A·s + e (mod q)</code>, où <code>s</code> est le secret et <code>e</code> un petit bruit. C'est le problème <strong>LWE</strong> (Learning With Errors, Oded Regev, 2005), lui aussi un problème de point proche dans un réseau. On compte modulo <code>q = 3329</code>, comme sur une horloge à 3329 heures. Pour envoyer un bit, on additionne quelques équations publiques au hasard et on ajoute 0 (bit 0) ou une demi-horloge (bit 1).",
  "c4.eve": "Ce que voit Ève",
  "c4.eveSub": "v : réparti partout, aucun indice",
  "c4.bob": "Ce que voit Bob",
  "c4.bobSub": "v − ⟨u, s⟩ : le secret retire le masque, reste le bruit",
  "c4.placeholder": "Votre message",
  "c4.defaultMessage": "Salut les collègues !",
  "c4.send": "Chiffrer et envoyer",
  "c4.noise": "Bruit",
  "c4.bobReads": "Bob lit",
  "c4.eveReads": "Ève devine",
  "c4.last": "dernier bit : v = {v}, v − ⟨u, s⟩ = {w} → {bit}",
  "c4.noteHtml":
    "Montez le bruit&nbsp;: au-delà d'un quart d'horloge, Bob se trompe aussi. ML‑KEM-768 règle ses paramètres pour que ça arrive moins d'une fois sur 2<sup>164</sup>.",

  "out.title": "Ce que la 2D ne dit pas",
  "out.gghHtml":
    "Les chapitres 1 à 3 suivent l'intuition du cryptosystème <strong>GGH</strong> (Goldreich, Goldwasser, Halevi, 1997)&nbsp;: bonne base privée, mauvaise base publique. ML‑KEM n'utilise pas cette trappe-là, il repose sur <strong>Module‑LWE</strong> (chapitre 4)&nbsp;; le problème difficile est de la même famille.",
  "out.kemHtml":
    "<strong>ML‑KEM</strong> sert à se mettre d'accord sur une clé secrète, <strong>ML‑DSA</strong> à signer. Tous deux travaillent sur des polynômes de degré 256 (des « modules »), ce qui donne des réseaux de grande dimension.",
  "out.toyHtml":
    "Ici, tout est jouet&nbsp;: dimension 2, petits paramètres, aucune sécurité. N'y chiffrez pas vos secrets 😄",
  "out.footerHtml": "Fait pour s'amuser. Code source sur <a href='{repo}' rel='noopener'>GitHub</a>.",
};

type Key = keyof typeof fr;

const en: Record<Key, string> = {
  "meta.title": "The unfindable point — post-quantum crypto in 2D",
  "lang.switch": "FR",
  "lang.label": "Lire en français",
  "hero.kicker": "Post-quantum cryptography, sandbox edition",
  "hero.title": "The unfindable point",
  "hero.ledeHtml":
    "A large enough quantum computer would break RSA and elliptic curves (thanks, Peter Shor). So in 2024 NIST standardised <strong>ML‑KEM</strong> (FIPS 203) and <strong>ML‑DSA</strong> (FIPS 204), which rest on a different problem: finding a point hidden in a <em>lattice</em>. Here is the idea, in 2D, with your fingers.",
  "hero.cta": "Let's go ↓",

  "c1.title": "One lattice, two points of view",
  "c1.bodyHtml":
    "A <em>lattice</em> is an infinite grid of points: everything you reach by adding two vectors as many times as you like. But the same grid can be described by very different vectors. <span class='bob'>Bob</span> keeps a <strong>good basis</strong> to himself: two short, nearly perpendicular vectors. He publishes a <strong>bad basis</strong>: two long, nearly parallel vectors. Same points, other perspective.",
  "c1.hint":
    "Each step replaces one vector by its sum with the other: the points do not move by a pixel, and the area of the cell stays the same. But looking at the grid through one basis or the other changes everything: that is the next chapter.",
  "c1.toPublic": "Scramble the basis ▶",
  "c1.toPrivate": "◀ Back to the good basis",
  "c1.newKeys": "New key",
  "c1.private": "good basis (private)",
  "c1.public": "bad basis (public)",
  "c1.step": "step {n}/{total}",
  "c1.stats": "angle {angle}° · lengths {l1} and {l2} · area {area}",

  "c2.title": "The same message, seen by Bob and by Eve",
  "c2.bodyHtml":
    "Each one looks at the grid <strong>in their own frame</strong>: their two vectors become their axes, and every lattice point gets integer coordinates. So, in their own frame, both see a perfectly square grid. The whole difference is what happens to the <span class='noise'>noise</span>. The message (white) is a lattice point; the ciphertext (yellow) is that point nudged a little. To decrypt, you round the yellow point to the nearest cell (Babai's rounding). For Bob the noise stays a small round cloud; for Eve the change of frame stretches it into a needle crossing dozens of cells.",
  "c2.hint":
    "Tap a cell to put the message there, drag the yellow point in either frame: you are the noise. The small yellow dots are 150 other draws of the same noise.",
  "c2.noise": "Noise",
  "c2.reroll": "New noise",
  "c2.replay": "▶ Replay the change of frame",
  "c2.world": "the world, as it is",
  "c2.bobFrame": "Bob's frame (good basis)",
  "c2.eveFrame": "Eve's frame (bad basis)",
  "c2.bobLine": "Bob: message at {m}, he rounds to {r}",
  "c2.eveLine": "Eve: message at {m}, she rounds to {r}",
  "c2.spread": "the noise spreads over ≈ {n} cells",
  "c2.message": "message",
  "c2.cipher": "ciphertext",
  "c2.chartTitle": "Success rate against noise (400 trials per point)",
  "c2.chartBob": "Bob (good basis)",
  "c2.chartEve": "Eve (bad basis)",
  "c2.takeaway":
    "Same points, same message, same noise. But in Eve's frame the noise is huge: the rounding lands anywhere.",

  "c3.title": "Your turn: you are Eve",
  "c3.bodyHtml":
    "Eve only has the bad basis. Her only hope: straighten it. She may add one vector to the other or subtract it (the lattice does not change). <strong>Shorten both vectors until they are at least 60° apart.</strong>",
  "c3.moves": "Moves: {n}",
  "c3.stats": "angle {angle}° · lengths {l1} and {l2}",
  "c3.win": "Good basis found in {n} moves! Eve can now read all of Bob's messages.",
  "c3.auto": "Let Gauss do it",
  "c3.undo": "Undo",
  "c3.reset": "Start over",
  "c3.gaussNote":
    "In 2D, the Lagrange–Gauss reduction (late 18th century!) gets there in a handful of steps.",
  "c3.realTitle": "So why is it secure?",
  "c3.realBodyHtml":
    "Because real keys do not live in a plane. In ML‑KEM the lattice has <strong>hundreds of dimensions</strong>, and the best known algorithms (LLL, BKZ…) no longer find a good basis in reasonable time. Orders of magnitude, from the “core-SVP” estimates of the Kyber specification, with <strong>a billion machines</strong> each doing a billion operations per second:",
  "c3.card2d": "This game, in 2D",
  "c3.card2dOps": "a few operations",
  "c3.card2dTime": "instant",
  "c3.ops": "≈ 2{exp} operations",
  "c3.years": "≈ 10{exp} years",
  "c3.universe": "≈ the age of the Universe",
  "c3.universeTimes": "10{exp} times the age of the Universe",
  "c3.quantumHtml":
    "And a quantum computer? It shaves a little off (≈ 2<sup>107</sup>, 2<sup>166</sup>, 2<sup>232</sup>), but no counterpart of Shor's algorithm is known for lattices.",

  "c4.title": "ML‑KEM's real engine: the noise clock",
  "c4.bodyHtml":
    "ML‑KEM does not literally publish a bad basis: it publishes noisy equations, <code>b = A·s + e (mod q)</code>, where <code>s</code> is the secret and <code>e</code> a small noise. This is the <strong>LWE</strong> problem (Learning With Errors, Oded Regev, 2005), also a closest-point problem in a lattice. We count modulo <code>q = 3329</code>, like on a clock with 3329 hours. To send a bit, we add up a few public equations at random and add 0 (bit 0) or half a clock (bit 1).",
  "c4.eve": "What Eve sees",
  "c4.eveSub": "v: spread everywhere, no clue",
  "c4.bob": "What Bob sees",
  "c4.bobSub": "v − ⟨u, s⟩: the secret removes the mask, the noise remains",
  "c4.placeholder": "Your message",
  "c4.defaultMessage": "Hello old friends!",
  "c4.send": "Encrypt and send",
  "c4.noise": "Noise",
  "c4.bobReads": "Bob reads",
  "c4.eveReads": "Eve guesses",
  "c4.last": "last bit: v = {v}, v − ⟨u, s⟩ = {w} → {bit}",
  "c4.noteHtml":
    "Turn the noise up: past a quarter of the clock, Bob gets it wrong too. ML‑KEM-768 sets its parameters so that this happens less than once in 2<sup>164</sup>.",

  "out.title": "What 2D does not tell you",
  "out.gghHtml":
    "Chapters 1 to 3 follow the intuition of the <strong>GGH</strong> cryptosystem (Goldreich, Goldwasser, Halevi, 1997): good private basis, bad public basis. ML‑KEM does not use that trapdoor; it rests on <strong>Module‑LWE</strong> (chapter 4), a hard problem of the same family.",
  "out.kemHtml":
    "<strong>ML‑KEM</strong> is for agreeing on a secret key, <strong>ML‑DSA</strong> for signing. Both work on polynomials of degree 256 (“modules”), which makes lattices of high dimension.",
  "out.toyHtml":
    "Everything here is a toy: dimension 2, small parameters, no security. Do not encrypt your secrets with it 😄",
  "out.footerHtml": "Made for fun. Source code on <a href='{repo}' rel='noopener'>GitHub</a>.",
};

export type Lang = "fr" | "en";

const dictionaries: Record<Lang, Record<Key, string>> = { fr, en };
const STORAGE_KEY = "pqa-lang";

function initialLang(): Lang {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === "fr" || saved === "en") return saved;
  return navigator.language.toLowerCase().startsWith("fr") ? "fr" : "en";
}

let lang: Lang = initialLang();
const listeners = new Set<() => void>();

export const currentLang = (): Lang => lang;

/** A number with the decimal separator of the language. */
export const formatNumber = (x: number, digits = 1): string =>
  x.toLocaleString(lang === "fr" ? "fr-FR" : "en-GB", {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
  });

/** The text of `key`, with each {name} replaced by params[name]. */
export function t(key: Key, params: Record<string, string | number> = {}): string {
  return dictionaries[lang][key].replace(/\{(\w+)\}/g, (_, name: string) =>
    String(params[name] ?? `{${name}}`),
  );
}

export function onLangChange(listener: () => void): void {
  listeners.add(listener);
}

export const REPO_URL = "https://github.com/MafLabs38/post-quantic-algorithm";

/** Writes the texts into the elements marked data-i18n (text) and data-i18n-html (static markup). */
export function applyTexts(): void {
  document.documentElement.lang = lang;
  document.title = t("meta.title");
  for (const el of document.querySelectorAll<HTMLElement>("[data-i18n]")) {
    el.textContent = t(el.dataset.i18n as Key);
  }
  for (const el of document.querySelectorAll<HTMLElement>("[data-i18n-html]")) {
    el.innerHTML = t(el.dataset.i18nHtml as Key, { repo: REPO_URL });
  }
  for (const el of document.querySelectorAll<HTMLInputElement>("[data-i18n-placeholder]")) {
    el.placeholder = t(el.dataset.i18nPlaceholder as Key);
  }
}

export function setLang(next: Lang): void {
  lang = next;
  localStorage.setItem(STORAGE_KEY, next);
  applyTexts();
  for (const listener of listeners) listener();
}

export type TextKey = Key;
