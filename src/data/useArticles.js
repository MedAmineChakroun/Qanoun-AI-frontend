import { useEffect, useState } from 'react';
import { normalizeArticles } from './legalSearch';

/**
 * Source des articles : public/data/articles.json (servi à l'adresse /data/articles.json).
 * Pour brancher la vraie base juridique, remplacez ce fichier par le JSON de la collecte
 * (même format), ou changez DATA_URL pour pointer vers une API.
 */
const DATA_URL = '/data/articles.json';

let cache = null;

function loadArticles() {
  if (!cache) {
    cache = fetch(DATA_URL)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Chargement impossible (${response.status})`);
        }
        return response.json();
      })
      .then(normalizeArticles)
      .catch((error) => {
        cache = null; // permet de réessayer au prochain affichage
        throw error;
      });
  }
  return cache;
}

export default function useArticles() {
  const [state, setState] = useState({ articles: [], loading: true, error: null });

  useEffect(() => {
    let active = true;
    loadArticles()
      .then((articles) => {
        if (active) setState({ articles, loading: false, error: null });
      })
      .catch((error) => {
        if (active) setState({ articles: [], loading: false, error });
      });
    return () => {
      active = false;
    };
  }, []);

  return state;
}
