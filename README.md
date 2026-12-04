# Les Toques Pressées

Petit jeu « idle » de gestion de restaurant pour mobile (format portrait).
Des clients arrivent au comptoir, tes stations cuisinent leurs plats et tu gagnes de l'argent.
Avec cet argent, tu améliores tes stations et tu en ouvres de nouvelles.

**Jouer en ligne :** https://blacklezard.github.io/jeu-restaurant/

## Comment jouer

- Les clients arrivent tout seuls et commandent un plat (la bulle au-dessus de leur tête).
- La station correspondante prépare le plat (barre de progression), puis le client paie.
- **Améliorer** : augmente l'argent gagné par plat. Tous les 10 niveaux, les gains doublent.
- **Ouvrir** : débloque une nouvelle station (crêpes, burgers, pizzas).
- Tape sur une station qui cuisine pour l'accélérer.
- La partie est sauvegardée automatiquement, et le restaurant continue à gagner un peu pendant ton absence.

## Lancer le jeu sur ton ordinateur

Il faut installer [Node.js](https://nodejs.org) (version 22 ou plus récente) une seule fois.

```bash
npm install      # télécharge Phaser et les outils (une seule fois)
npm run dev      # lance le jeu
```

Ouvre ensuite l'adresse affichée (http://localhost:5173) dans ton navigateur.
Le jeu se recharge tout seul quand le code change.

Pour tester sur ton téléphone sans le publier : branche le téléphone sur le même Wi-Fi
et ouvre l'adresse « Network » affichée par `npm run dev`.

## Organisation du code

- `src/data.ts` : les stations et les chiffres du jeu (prix, gains, durées). C'est ici qu'on règle l'équilibrage.
- `src/RestaurantScene.ts` : l'affichage et la logique du jeu (clients, cuisine, boutons).
- `src/main.ts` : démarre Phaser en format portrait 720×1280.
- `.github/workflows/pages.yml` : publie le jeu sur GitHub Pages à chaque mise à jour de `main`.

Outils : [Phaser](https://phaser.io) (moteur de jeu), TypeScript, [Vite](https://vite.dev).
Plus tard, [Capacitor](https://capacitorjs.com) permettra d'en faire une vraie application Android et iOS.
