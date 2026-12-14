/**
 * Découpe un titre en mots pour l'effet « machine à écrire ».
 * Les mots entre *astérisques* sont mis en couleur : "Votre assistant *propulsé par l'IA*".
 */
export function parseWords(text, accentClass = 'text-blue-500 dark:text-blue-500') {
  const words = [];
  for (const match of String(text ?? '').matchAll(/\*([^*]+)\*|(\S+)/g)) {
    if (match[1]) {
      match[1]
        .trim()
        .split(/\s+/)
        .forEach((word) => words.push({ text: word, className: accentClass }));
    } else {
      words.push({ text: match[2] });
    }
  }
  return words;
}
