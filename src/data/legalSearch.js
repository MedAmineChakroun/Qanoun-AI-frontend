/**
 * Logique pure (sans React) pour les pages Recherche et Codes juridiques.
 *
 * Format d'un article (celui de la collecte de données, un article = une entrée JSON) :
 * {
 *   "code": "Code du travail", "livre": "Livre I", "titre": "Du contrat de travail",
 *   "chapitre": "", "article_num": "6",
 *   "texte_fr": "…", "texte_ar": "…",
 *   "statut": "en_vigueur" | "abroge", "date_vigueur": "…", "source_url": "https://…"
 * }
 */

/** Minuscules, sans accents latins ni voyelles/tatweel arabes, alef et ya unifiés. */
export function normalize(value) {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[ً-ٰٟـ]/g, '')
    .replace(/[إأآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه');
}

/** Identifiant d'URL d'un code : "Code du travail" -> "code-du-travail". */
export function slugify(value) {
  return (
    normalize(value)
      .replace(/[^a-z0-9؀-ۿ]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'code'
  );
}

/** "abrogé", "Abroge", "abrogated" -> "abroge" ; tout le reste -> "en_vigueur". */
export function normalizeStatut(value) {
  return normalize(value).startsWith('abrog') ? 'abroge' : 'en_vigueur';
}

/** Valide et complète les entrées du JSON. Accepte un tableau ou { articles: [...] }. */
export function normalizeArticles(raw) {
  const list = Array.isArray(raw) ? raw : raw?.articles;
  if (!Array.isArray(list)) {
    throw new Error('Format invalide : le fichier doit contenir un tableau d’articles.');
  }
  return list
    .filter((item) => item && (item.code || item.article_num))
    .map((item, index) => {
      const article = {
        id: item.id ?? `${slugify(item.code)}-${item.article_num ?? index}-${index}`,
        code: String(item.code ?? 'Sans code'),
        livre: item.livre ?? '',
        titre: item.titre ?? '',
        chapitre: item.chapitre ?? '',
        article_num: String(item.article_num ?? ''),
        texte_fr: item.texte_fr ?? '',
        texte_ar: item.texte_ar ?? '',
        statut: normalizeStatut(item.statut),
        date_vigueur: item.date_vigueur ?? '',
        source_url: item.source_url ?? '',
        exemple: Boolean(item.exemple),
      };
      article.slug = slugify(article.code);
      article.haystack = normalize(
        [
          article.code,
          article.livre,
          article.titre,
          article.chapitre,
          `article ${article.article_num}`,
          `الفصل ${article.article_num}`,
          article.article_num,
          article.texte_fr,
          article.texte_ar,
        ].join(' '),
      );
      return article;
    });
}

/** Ordre naturel des numéros d'article : 2, 10, 10 bis, 11. */
export function compareArticleNum(a, b) {
  const na = parseInt(a, 10);
  const nb = parseInt(b, 10);
  if (!Number.isNaN(na) && !Number.isNaN(nb) && na !== nb) return na - nb;
  return String(a).localeCompare(String(b), 'fr', { numeric: true });
}

export function sortArticles(articles) {
  return [...articles].sort(
    (a, b) =>
      a.code.localeCompare(b.code, 'fr') ||
      compareArticleNum(a.article_num, b.article_num),
  );
}

/** Liste des codes avec leur nombre d'articles (et d'articles en vigueur). */
export function listCodes(articles) {
  const map = new Map();
  articles.forEach((article) => {
    const entry = map.get(article.slug) ?? {
      slug: article.slug,
      code: article.code,
      count: 0,
      enVigueur: 0,
    };
    entry.count += 1;
    if (article.statut === 'en_vigueur') entry.enVigueur += 1;
    map.set(article.slug, entry);
  });
  return [...map.values()].sort((a, b) => a.code.localeCompare(b.code, 'fr'));
}

/**
 * Recherche : tous les mots saisis doivent apparaître (accents et majuscules ignorés),
 * dans le code, la hiérarchie, le numéro d'article ou le texte FR/AR.
 * Filtres optionnels : code (slug) et statut ("en_vigueur" | "abroge").
 */
export function searchArticles(articles, { q = '', code = '', statut = '' } = {}) {
  const tokens = normalize(q).split(/\s+/).filter(Boolean);
  return sortArticles(
    articles.filter(
      (article) =>
        (!code || article.slug === code) &&
        (!statut || article.statut === statut) &&
        tokens.every((token) => article.haystack.includes(token)),
    ),
  );
}

/** Regroupe des articles triés par "Livre — Titre" en conservant l'ordre. */
export function groupByHierarchy(articles) {
  const groups = [];
  const index = new Map();
  sortArticles(articles).forEach((article) => {
    const label = [article.livre, article.titre, article.chapitre]
      .filter(Boolean)
      .join(' — ');
    if (!index.has(label)) {
      const group = { label, articles: [] };
      index.set(label, group);
      groups.push(group);
    }
    index.get(label).articles.push(article);
  });
  return groups;
}
