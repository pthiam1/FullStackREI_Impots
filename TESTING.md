# Guide des Tests

##  1. Tests Backend (API)
*Exécutés dans le conteneur Docker `php`.*

### Pré-requis
Les conteneurs doivent être lancés :
```bash
docker compose up -d
```

### Commandes
**Vider le cache (Important avant les tests)** :
```bash
docker compose exec php php bin/console cache:clear
```

**Lancer tous les tests API (Standard)** :
```bash
docker compose exec php php phpunit.phar tests/Api/ImpotsLocauxTest.php
```

**Lancer les tests API "Edge Cases" (Sécurité, Limites)** :
```bash
docker compose exec php php phpunit.phar tests/Api/ImpotsLocauxEdgeCaseTest.php
```

---

## 🎨 2. Tests Frontend (Interface)
*Exécutés sur votre machine (Windows) dans le dossier `pwa`.*

### Pré-requis
Avoir `Node.js` installé.
Se placer dans le dossier `pwa` :
```bash
cd pwa
```

### Commandes
**1. Tests Unitaires & Intégration (Rapides)** :
*Vérifie : Composants, Pages (Répartition, Corrélation), Utils, Navigation*
```bash
npm test
```

**2. Tests End-to-End (Parcours Utilisateur)** :
*Vérifie : Le site complet, les vrais appels API, le chargement des données*
⚠️ *L'application doit tourner sur http://localhost:3000 (npm run dev)*
```bash
npm run test:e2e:headless
```
*(Utilisez `npm run test:e2e` pour voir le navigateur s'ouvrir en temps réel)*
