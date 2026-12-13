# Readora — Digital Library (React)

Projet de bibliothèque numérique : livres physiques (emprunt) et eBooks (lecture en ligne).
Stack : React 18, React Router 6, CSS pur, données locales (aucun backend), build avec Vite.

## Lancer le projet

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # génère le dossier dist/
```

## Compte de démonstration

- Email : `demo@readora.com`
- Mot de passe : `readora123`

Vous pouvez aussi créer un compte depuis la page d'inscription (les comptes sont conservés dans le localStorage du navigateur).

## Pages et routes

| Page | Route |
|---|---|
| Accueil | `/` |
| Catalogue (recherche, filtres, tri) | `/catalogue` |
| Détail d'un livre | `/books/:id` |
| Lecteur eBook | `/read/:id` |
| Ma bibliothèque (protégée) | `/library` |
| Connexion / Inscription | `/login`, `/register` |

## Structure

```
src/
  App.jsx, main.jsx, styles.css
  context/AppContext.jsx   état global : utilisateur, favoris, emprunts, progression de lecture
  data/books.js, users.js  données fictives
  components/              Navbar, Footer, BookCard, BookCover, SearchBar, Toast, ProtectedRoute...
  pages/                   Home, Catalogue, BookDetails, Reader, MyLibrary, Auth
```

## Règles métier

- Emprunt : 14 jours, 3 livres maximum à la fois, uniquement si un exemplaire est disponible (ex. « Nineteen Eighty-Four » est indisponible pour montrer l'état).
- Favoris, emprunts et « Ma bibliothèque » demandent une connexion ; la lecture est ouverte à tous, la progression n'est sauvegardée que pour un utilisateur connecté.
- Le lecteur mémorise la taille du texte et le mode clair/sombre.

## Remarques

- Les couvertures sont générées en CSS/SVG (couleurs et motifs définis dans `data/books.js`).
- Les textes du lecteur sont des extraits originaux (résumés de lecture), pas le texte intégral des œuvres. Remplacez le champ `reading` d'un livre par le texte de votre choix (ex. domaine public sur Project Gutenberg).
- Les informations de publication et les notes sont indicatives (données d'exemple).
- Déploiement : `vercel.json` et `public/_redirects` sont fournis pour le routage côté client (Vercel / Netlify).
