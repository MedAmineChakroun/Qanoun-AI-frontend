// Génère src/styles/dark.css : la version sombre de chaque couleur écrite en dur (bg-white,
// text-gray-600…) dans les composants. `node tools/make-dark-css.mjs` régénère le fichier ;
// `node --test tools/dark.test.mjs` vérifie qu'aucune couleur du code n'est oubliée.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
export const OUTPUT = path.join(ROOT, 'src/styles/dark.css');

// Palette sombre neutre (accordée aux variables shadcn de index.css : fond ≈ #0a0a0a).
const PAGE = '#0a0a0a';
const CARD = '#171717';
const INK = '#f5f5f5';

const bg = (c) => `background-color:${c}`;
const text = (c) => `color:${c}`;
const border = (c) => `border-color:${c}`;
const flip = `background-color:${INK};color:${PAGE}`; // bouton plein : fond clair, texte sombre

/** Classe de base -> déclarations en mode sombre. */
const BASE = {
  // fonds
  'bg-[#F1F1F1]': bg(PAGE),
  'bg-white': bg(CARD),
  'bg-gray-50': bg('#1c1c1c'),
  'bg-gray-100': bg('#262626'),
  'bg-zinc-200': bg('#141414'),
  'bg-zinc-400': bg('#404040'),
  'bg-gray-900': flip,
  'bg-black': flip,
  'bg-cyan-100': bg('#155e75'),
  'bg-cyan-800': bg('#155e75'),
  'bg-blue-50': bg('#172554'),
  'bg-blue-100': bg('#1e3a8a'),
  'bg-amber-50': bg('#2b2106'),
  'bg-amber-100': bg('#3b2a06'),
  'bg-green-100': bg('#052e16'),
  'bg-red-50': bg('#2a1010'),
  'bg-red-100': bg('#3b1212'),
  // textes
  'text-gray-900': text(INK),
  'text-gray-800': text('#e5e5e5'),
  'text-gray-700': text('#d4d4d4'),
  'text-zinc-700': text('#d4d4d4'),
  'text-gray-600': text('#b3b3b3'),
  'text-neutral-600': text('#b3b3b3'),
  'text-gray-500': text('#a3a3a3'),
  'text-zinc-500': text('#a3a3a3'),
  'text-gray-400': text('#737373'),
  'text-zinc-400': text('#737373'),
  'text-gray-200': text('#404040'), // sur un fond gray-900 devenu clair
  'text-black': text(INK),
  'text-blue-700': text('#93c5fd'),
  'text-blue-800': text('#bfdbfe'),
  'text-blue-900': text('#dbeafe'),
  'text-amber-800': text('#fcd34d'),
  'text-amber-900': text('#fde68a'),
  'text-green-700': text('#4ade80'),
  'text-green-800': text('#86efac'),
  'text-red-600': text('#f87171'),
  'text-red-700': text('#fca5a5'),
  'text-red-800': text('#fca5a5'),
  // bordures
  'border-gray-200': border('#2e2e2e'),
  'border-gray-300': border('#404040'),
  'border-gray-600': border('#737373'),
  'border-gray-900': border(INK),
  'border-black': border(INK),
  'border-blue-200': border('#1e40af'),
  'border-amber-200': border('#78350f'),
  'border-green-200': border('#166534'),
  'border-red-200': border('#7f1d1d'),
  'ring-zinc-300': '--tw-ring-color:#404040',
};

/** Variantes avec préfixe (hover:, focus-visible:) : déclarations propres. */
const VARIANTS = {
  'hover:bg-gray-50': bg('#1f1f1f'),
  'hover:bg-gray-100': bg('#262626'),
  'hover:bg-zinc-100': bg('#262626'),
  'hover:bg-zinc-200': bg('#262626'),
  'hover:bg-zinc-300': bg('#333333'),
  'hover:bg-gray-700': bg('#d4d4d4'),
  'hover:border-gray-400': border('#737373'),
  'hover:border-gray-900': border(INK),
  'hover:text-gray-700': text('#e5e5e5'),
  'hover:text-gray-900': text('#ffffff'),
  'hover:text-zinc-500': text('#d4d4d4'),
  'hover:text-zinc-900': text('#ffffff'),
  'focus-visible:ring-gray-400': '--tw-ring-color:#737373',
};
const PSEUDO = { 'hover:': ':hover', 'focus-visible:': ':focus-visible' };

/** Rien à faire pour ces classes : transparentes, déjà adaptées, ou icônes/accents lisibles sur fond sombre. */
const IGNORED = new Set([
  'bg-transparent', 'border-transparent', 'fill-current', 'text-white', 'bg-blue-500', 'border-red-500',
  'text-blue-300', 'text-cyan-300', 'text-orange-300', 'text-purple-400', 'text-red-300', 'text-violet-500',
  'text-yellow-400',
  'divide-gray-200', // règle dédiée dans buildDarkCss()
]);

const UTILITY =
  /(?<![\w-])((?:[a-z-]+(?:\[[^\]\s]*\])?:)*)(bg|text|border|ring|divide|from|to|via|fill|stroke|placeholder|outline|shadow|accent|caret)-(?:\[(#[0-9a-fA-F]{3,8})\]|(white|black|transparent|current|(?:gray|zinc|neutral|slate|stone|red|green|amber|blue|cyan|yellow|orange|purple|violet|sky|emerald|teal|indigo|pink|rose)-\d{2,3}))(?![\w/-])/g;

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (/\.jsx$/.test(entry.name)) out.push(full);
  }
  return out;
}

/** Toutes les classes de couleur utilisées dans src/**.jsx (hors `dark:` et variantes de composants UI). */
export function scanClasses() {
  const found = new Set();
  for (const file of walk(path.join(ROOT, 'src'))) {
    if (file.includes(`${path.sep}components${path.sep}ui${path.sep}`)) continue; // shadcn : variables CSS
    const source = fs.readFileSync(file, 'utf8');
    for (const match of source.matchAll(UTILITY)) {
      const prefix = match[1];
      if (prefix.startsWith('dark:')) continue;
      found.add(`${prefix}${match[2]}-${match[3] ? `[${match[3]}]` : match[4]}`);
    }
  }
  return [...found].sort();
}

const escape = (name) => name.replace(/([^\w-])/g, '\\$1');

export function classesWithoutDarkStyle(classes = scanClasses()) {
  return classes.filter((name) => {
    if (IGNORED.has(name)) return false;
    if (name.startsWith('data-[')) return false; // onglets non utilisés
    return !(name in BASE) && !(name in VARIANTS);
  });
}

export function buildDarkCss() {
  const rules = [];
  for (const [name, declaration] of Object.entries(BASE)) {
    rules.push(`.dark .${escape(name)} { ${declaration}; }`);
  }
  for (const [name, declaration] of Object.entries(VARIANTS)) {
    const prefix = Object.keys(PSEUDO).find((p) => name.startsWith(p));
    rules.push(`.dark .${escape(name)}${PSEUDO[prefix]} { ${declaration}; }`);
  }
  rules.push(
    '.dark .divide-gray-200 > :not([hidden]) ~ :not([hidden]) { border-color:#2e2e2e; }',
  );
  return `/* Mode sombre : généré par tools/make-dark-css.mjs — ne pas modifier à la main. */
.dark { color-scheme: dark; }
${rules.join('\n')}
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const missing = classesWithoutDarkStyle();
  if (missing.length) {
    console.error('Classes de couleur sans équivalent sombre :', missing.join(', '));
    process.exit(1);
  }
  fs.writeFileSync(OUTPUT, buildDarkCss());
  console.log(`écrit : ${path.relative(ROOT, OUTPUT)}`);
}
