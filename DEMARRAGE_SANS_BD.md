# 🚀 Démarrage Rapide - SANS Base de Données

## ⚠️ IMPORTANT : Ne PAS ouvrir index.html directement !

Si vous double-cliquez sur `client/index.html`, vous aurez une **page blanche**.  
C'est normal avec React + Vite. Il faut utiliser le serveur de développement.

---

## ✅ Méthode Correcte pour Démarrer

### Étape 1 : Ouvrir un Terminal

**Windows :**
- Ouvrez PowerShell ou CMD dans le dossier du projet
- Ou clic droit dans le dossier → "Ouvrir dans le terminal"

**Mac/Linux :**
```bash
cd /chemin/vers/votre/projet
```

---

### Étape 2 : Installer les Dépendances (une seule fois)

```bash
npm install
```

⏱️ Cette commande peut prendre 2-3 minutes la première fois.

---

### Étape 3 : Créer le fichier .env

Créez un fichier `.env` à la racine du projet avec ce contenu minimal :

```env
# Configuration minimale sans base de données
PORT=5000
NODE_ENV=development

# Laisser vide pour le moment (l'app va afficher des erreurs mais sera visible)
DATABASE_URL=""
```

---

### Étape 4 : Démarrer le Serveur

```bash
npm run dev
```

Vous devriez voir :

```
> rest-express@1.0.0 dev
> NODE_ENV=development tsx server/index.ts

9:33:04 AM [express] serving on port 5000
```

---

### Étape 5 : Ouvrir dans le Navigateur

Ouvrez votre navigateur et allez sur :

```
http://localhost:5000
```

🎉 **L'application devrait s'afficher !**

---

## ⚠️ Erreurs Attendues (sans base de données)

Vous verrez des erreurs dans la console comme :

```
GET /api/tasks - Error: Database connection failed
GET /api/categories - Error: Database connection failed
```

**C'est normal !** L'interface s'affichera quand même, mais :
- ❌ Pas de données
- ❌ Les fonctionnalités ne marcheront pas
- ✅ Mais le design et l'interface seront visibles

---

## 🛑 Pour Arrêter le Serveur

Dans le terminal, appuyez sur :

```
Ctrl + C
```

---

## 🔄 Pour Redémarrer

Relancez simplement :

```bash
npm run dev
```

---

## 📂 Vérifier que Vos Dossiers d'Images Sont Là

Assurez-vous que ces dossiers existent à la racine du projet :

```
Votre Projet/
├── attached_assets/        ← Images uploadées
├── SouthTasks_DatasIMG/    ← VOS IMAGES
│   ├── Roulette/
│   ├── Personages/
│   └── ...
└── uploads/                ← Uploads temporaires
```

Si ces dossiers sont là, les images seront accessibles via :

```
http://localhost:5000/SouthTasks_DatasIMG/Roulette/Banana.jpg
```

---

## ❓ Problèmes Courants

### "npm: command not found"
Vous devez installer Node.js : https://nodejs.org/

### "Port 5000 already in use"
Un autre programme utilise le port 5000. Changez dans `.env` :
```env
PORT=3000
```
Puis ouvrez http://localhost:3000

### Page blanche persistante
1. Vérifiez que `npm run dev` tourne bien
2. Regardez les erreurs dans le terminal
3. Ouvrez la console du navigateur (F12) et regardez les erreurs

---

## 💡 Résumé

**NE FAITES PAS ÇA :**
- ❌ Double-cliquer sur index.html
- ❌ Ouvrir index.html dans le navigateur

**FAITES ÇA :**
1. ✅ `npm install` (première fois)
2. ✅ Créer le fichier `.env`
3. ✅ `npm run dev`
4. ✅ Ouvrir http://localhost:5000

---

**Voilà ! L'application devrait maintenant s'afficher même sans base de données configurée.** 🎉

Pour configurer la base de données plus tard, consultez `LOCAL_DEPLOYMENT_GUIDE.md`.
