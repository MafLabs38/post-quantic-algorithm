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

  "c1.title": "Mêmes coordonnées, deux bases",
  "c1.bodyHtml":
    "Un point du réseau, c'est une recette&nbsp;: « tant de fois le premier vecteur, tant de fois le second ». Ces deux nombres sont ses <em>coordonnées</em>. <span class='bob'>Bob</span> garde pour lui une <strong>bonne base</strong>&nbsp;: deux vecteurs courts, presque perpendiculaires. Avec elle, les points (2, 2), (4, 2), (4, 4) et (2, 4) forment un carré. Il publie une <strong>mauvaise base</strong>, obtenue en mélangeant ses vecteurs&nbsp;: avec elle, <strong>les mêmes coordonnées tombent ailleurs</strong>, et le carré devient un losange de plus en plus écrasé.",
  "c1.hint":
    "Faites glisser le curseur : chaque étape remplace un vecteur par sa somme avec l'autre. La vue se recadre pour suivre le quadrillage.",
  "c1.scramble": "Brouillage",
  "c1.toPublic": "Brouiller jusqu'au bout ▶",
  "c1.toPrivate": "◀ Revenir à la bonne base",
  "c1.showAll": "Montrer tous les points du réseau",
  "c1.hideAll": "Cacher les autres points",
  "c1.surprise":
    "Surprise : en prenant toutes les coordonnées possibles, même énormes, la mauvaise base atteint exactement les mêmes points que la bonne (en gris). C'est le même réseau, décrit avec une autre recette : c'est pour ça que Bob peut la publier sans rien changer à son secret.",
  "c1.newKeys": "Nouvelle clé",
  "c1.private": "bonne base (privée)",
  "c1.public": "mauvaise base (publique)",
  "c1.step": "brouillage : étape {n}/{total}",
  "c1.stats": "angle {angle}° · longueurs {l1} et {l2} · aire d'une case {area}",

  "c2.title": "Le même bruit, deux bases",
  "c2.bodyHtml":
    "Le message est un point du réseau&nbsp;: ici l'origine, <code>(0, 0)</code>, le seul point qui a les mêmes coordonnées dans toutes les bases. Pour le chiffrer, on le décale un peu au hasard&nbsp;: c'est le <span class='noise'>bruit</span> (le nuage jaune montre 150 tirages possibles). Pour déchiffrer, on lit les coordonnées du point jaune dans sa base et on les arrondit (l'arrondi de Babai)&nbsp;: ça marche tant qu'il reste <strong>dans la case autour du message</strong>. Faites glisser le curseur de la base de Bob à celle d'Ève&nbsp;: <strong>les points ne bougent pas, le bruit non plus, mais ils changent de nom et la case s'écrase</strong>.",
  "c2.hint": "Faites glisser le point jaune : vous êtes le bruit.",
  "c2.noise": "Bruit",
  "c2.reroll": "Nouveau bruit",
  "c2.bobEnd": "Base de Bob",
  "c2.eveEnd": "Base d'Ève",
  "c2.toEve": "▶ Passer de Bob à Ève",
  "c2.toBob": "◀ Revenir à Bob",
  "c2.withBob": "Avec la base de Bob",
  "c2.withEve": "Avec la base d'Ève",
  "c2.withStep": "Base à mi-chemin (étape {n}/{total})",
  "c2.verdict":
    "{who} : {n} tirages sur 150 restent dans la case du message ; le point jaune s'arrondit en {r} {ok}",
  "c2.inCell": "{n}/150 dans la case",
  "c2.message": "message (0, 0)",
  "c2.cipher": "chiffré",
  "c2.chartTitle": "Taux de réussite selon le bruit (400 essais par point)",
  "c2.chartBob": "Bob (bonne base)",
  "c2.chartEve": "Ève (mauvaise base)",
  "c2.takeaway":
    "Même message, même bruit, mêmes points. Seule la base change : le point que Bob appelle (1, 0) porte un autre nom chez Ève, et sa case, une lame, laisse échapper le bruit.",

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

  "c1.title": "Same coordinates, two bases",
  "c1.bodyHtml":
    "A lattice point is a recipe: “so many times the first vector, so many times the second”. Those two numbers are its <em>coordinates</em>. <span class='bob'>Bob</span> keeps a <strong>good basis</strong> to himself: two short, nearly perpendicular vectors. With it, the points (2, 2), (4, 2), (4, 4) and (2, 4) make a square. He publishes a <strong>bad basis</strong>, made by mixing his vectors: with it, <strong>the same coordinates land elsewhere</strong>, and the square becomes a flatter and flatter diamond.",
  "c1.hint":
    "Drag the slider: each step replaces one vector by its sum with the other. The view reframes to follow the grid.",
  "c1.scramble": "Scrambling",
  "c1.toPublic": "Scramble all the way ▶",
  "c1.toPrivate": "◀ Back to the good basis",
  "c1.showAll": "Show every point of the lattice",
  "c1.hideAll": "Hide the other points",
  "c1.surprise":
    "Surprise: taking every possible coordinate, even huge ones, the bad basis reaches exactly the same points as the good one (in grey). It is the same lattice, described with another recipe: that is why Bob can publish it without giving his secret away.",
  "c1.newKeys": "New key",
  "c1.private": "good basis (private)",
  "c1.public": "bad basis (public)",
  "c1.step": "scrambling: step {n}/{total}",
  "c1.stats": "angle {angle}° · lengths {l1} and {l2} · area of a cell {area}",

  "c2.title": "Same noise, two bases",
  "c2.bodyHtml":
    "The message is a lattice point: here the origin, <code>(0, 0)</code>, the only point with the same coordinates in every basis. To encrypt it, we nudge it at random: that is the <span class='noise'>noise</span> (the yellow cloud shows 150 possible draws). To decrypt, you read the coordinates of the yellow point in your basis and round them (Babai's rounding): it works as long as it stays <strong>in the cell around the message</strong>. Drag the slider from Bob's basis to Eve's: <strong>the points do not move, nor does the noise, but they change names and the cell gets squashed</strong>.",
  "c2.hint": "Drag the yellow point: you are the noise.",
  "c2.noise": "Noise",
  "c2.reroll": "New noise",
  "c2.bobEnd": "Bob's basis",
  "c2.eveEnd": "Eve's basis",
  "c2.toEve": "▶ Go from Bob to Eve",
  "c2.toBob": "◀ Back to Bob",
  "c2.withBob": "With Bob's basis",
  "c2.withEve": "With Eve's basis",
  "c2.withStep": "Halfway basis (step {n}/{total})",
  "c2.verdict": "{who}: {n} draws out of 150 stay in the message's cell; the yellow point rounds to {r} {ok}",
  "c2.inCell": "{n}/150 in the cell",
  "c2.message": "message (0, 0)",
  "c2.cipher": "ciphertext",
  "c2.chartTitle": "Success rate against noise (400 trials per point)",
  "c2.chartBob": "Bob (good basis)",
  "c2.chartEve": "Eve (bad basis)",
  "c2.takeaway":
    "Same message, same noise, same points. Only the basis changes: the point Bob calls (1, 0) has another name for Eve, and her cell, a thin blade, lets the noise escape.",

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
