# Qanoun-AI – frontend (VS Code)

1. Installer **Node.js LTS** (https://nodejs.org) et **VS Code**.
2. Extraire le zip dans un NOUVEAU dossier, puis VS Code : **Fichier > Ouvrir le dossier…** et choisir le dossier qui contient `package.json`.
3. **Terminal > Nouveau terminal**, puis : `npm install` (une seule fois), puis `npm run dev`.
   (Si PowerShell bloque npm : `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, ou utiliser « Command Prompt ».)
4. Ouvrir http://localhost:5173

## Pages
| Adresse | Contenu |
|---|---|
| `/` | Accueil |
| `/sign-in` | Connexion (e-mail + mot de passe) |
| `/sign-up` | Inscription avec choix du profil **Citoyen** ou **Avocat** (l'avocat saisit son numéro d'inscription au barreau) |
| `/chat` | Chat juridique — **protégé** : sans session, redirection vers `/sign-in`, puis retour au chat après connexion |
| `/forum` | Forum juridique : liste des questions (lecture ouverte à tous), recherche, catégories, « sans réponse » |
| `/forum/nouvelle` | Poser une question (compte **Citoyen** uniquement) |
| `/forum/<n>` | Une question et les réponses ; seul un compte **Avocat** peut répondre |
| `/recherche` | Recherche avancée : mot-clé, « article 6 », code, statut, langue FR / AR / FR + AR |
| `/codes` | Liste des codes juridiques |
| `/codes/<nom-du-code>` | Articles d'un code, classés par livre et par titre |

## Langues (français / arabe)
Le sélecteur **Français | العربية** est en haut de chaque page (accueil, recherche, codes, connexion, chat).
Le choix est mémorisé dans le navigateur (`qanoun-lang`). En arabe, la page passe de droite à gauche.

- Les textes sont dans `src/libs/i18n/locales/fr/translation.json` et `.../ar/translation.json` (mêmes clés dans les deux).
- Pour ajouter ou modifier un texte : l'écrire dans les deux fichiers, puis l'utiliser avec `t('groupe.cle')` (`useTranslation()` de `react-i18next`).
- `node --test tools/*.test.mjs` lance tous les tests (authentification, forum, langues, mode sombre).
- `node --test tools/i18n.test.mjs` vérifie que les deux fichiers ont les mêmes clés et que chaque clé utilisée existe.
- La mise en page du chat reste de gauche à droite ; les questions, réponses et noms de discussion en arabe s'y affichent de droite à gauche.
- Les réponses du chatbot restent dans la langue de la question posée.

## Mode clair / sombre
Le bouton lune / soleil (à côté du sélecteur de langue) bascule entre les deux modes ; le choix est mémorisé dans le navigateur.
Les couleurs sombres sont dans `src/styles/dark.css`, **généré** : après avoir ajouté une couleur (`bg-…`, `text-…`) dans un composant, lancer `node tools/make-dark-css.mjs`. `node --test tools/dark.test.mjs` signale toute couleur oubliée.

## Forum
Le citoyen pose une question, l'avocat y répond. Le forum appelle `GET/POST /api/forum/questions` et `POST /api/forum/questions/{id}/answers` de l'API (voir `backend-ajouts/LISEZ-MOI.md`). Pour essayer : créer un compte Citoyen et poser une question, puis se déconnecter et créer un compte Avocat pour répondre.

## Newsletter
Le formulaire de l'accueil appelle `POST {VITE_AUTH_API_URL}/newsletter/subscribe`. Connecté, l'adresse du compte est préremplie et l'abonnement est relié au compte par le serveur. Le code C# à ajouter à l'API est dans le dossier `backend-ajouts` (voir son `LISEZ-MOI.md`). Tant qu'il n'est pas ajouté, le formulaire affiche « La demande a échoué ».

## Données juridiques
Les pages Recherche et Codes lisent **`public/data/articles.json`** (un article par entrée) :

```json
{
  "code": "Code du travail", "livre": "Livre I", "titre": "Du contrat de travail", "chapitre": "",
  "article_num": "6", "texte_fr": "…", "texte_ar": "…",
  "statut": "en_vigueur", "date_vigueur": "…", "source_url": "https://…"
}
```
Le fichier fourni ne contient que **5 articles d'exemple** (marqués `"exemple": true`, avec un bandeau jaune sur le site).
Pour utiliser la vraie base : remplacer ce fichier par le JSON de la collecte (même format) et recharger la page.
`statut` accepte `en_vigueur` ou `abroge`. Le texte arabe s'affiche de droite à gauche.

## Authentification (API ASP.NET Core d'Amine)
Le frontend appelle `POST /api/auth/register`, `POST /api/auth/login` et `GET /api/auth/me`.

- **Jeton** : la réponse contient un JWT (60 min). Il est gardé dans `localStorage` (clé `qanoun.session`) avec son heure d'expiration et le profil (nom, e-mail, rôle). Il est joint en `Authorization: Bearer …` à chaque appel du chatbot. À l'expiration, ou si l'API répond 401 à `/auth/me`, l'utilisateur est déconnecté. Se déconnecter efface la session (menu rond en haut à droite).
- **Rôles** : la liste « Avocat » envoie le rôle `Lawyer` à l'API (+ `barNumber`, obligatoire) ; « Citoyen » envoie `Citoyen`.
- **Mot de passe** : 8 caractères minimum avec majuscule, minuscule, chiffre et caractère spécial (règles d'ASP.NET Identity) ; vérifié aussi dans le formulaire.

### À faire côté API (Amine)
1. **Autoriser le frontend (CORS)** — sinon le navigateur bloque tous les appels et le formulaire affiche « Impossible de joindre le serveur » :
```csharp
// avant builder.Build()
builder.Services.AddCors(o => o.AddPolicy("front", p =>
    p.WithOrigins("http://localhost:5173").AllowAnyHeader().AllowAnyMethod()));

// après app.Build(), avant UseAuthentication()
app.UseCors("front");
```
2. Lancer l'API (`http://localhost:5290`) après `Update-Database`.
3. Le serveur du chatbot (Flask) doit valider **ce** JWT (HS256, même clé, `Issuer` = `QanounApi`, `Audience` = `QanounClient`) à la place des jetons Clerk, sinon ses routes répondront 401.

## Variables (.env)
- `VITE_AUTH_API_URL` : API d'authentification ASP.NET (par défaut `http://localhost:5290/api`).
- `VITE_BACK_API_URL` : API du chatbot (Flask + Socket.IO).

Après avoir modifié `.env`, relancer `npm run dev`.
