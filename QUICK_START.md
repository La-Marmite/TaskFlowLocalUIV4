# 🚀 Démarrage Rapide - TaskFlow Local

Ce guide vous permet de démarrer rapidement avec TaskFlow en local.

---

## ⚡ Installation Express (5 minutes)

### 1. Prérequis
- ✅ Node.js 18+ installé
- ✅ MySQL 8.0+ installé et démarré
- ✅ Dossier du projet téléchargé

### 2. Installation

```bash
# Dans le dossier du projet
npm install
```

### 3. Configuration Base de Données

```bash
# Se connecter à MySQL
mysql -u root -p

# Créer la base de données
CREATE DATABASE taskflow CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;

# Importer la structure
mysql -u root -p taskflow < database_complete_dump2.sql
```

### 4. Configuration Environnement

Créez un fichier `.env` :

```env
DATABASE_URL="mysql://root:VOTRE_MOT_DE_PASSE@localhost:3306/taskflow"
PORT=5000
NODE_ENV=development
```

**Remplacez `VOTRE_MOT_DE_PASSE`** par votre mot de passe MySQL.

### 5. Démarrage

```bash
npm run dev
```

Ouvrez votre navigateur : **http://localhost:5000**

---

## 📁 Structure des Images

Vos images sont déjà configurées dans trois dossiers :

```
Votre Projet/
├── attached_assets/          ← Images uploadées via l'app (déjà présent)
├── SouthTasks_DatasIMG/      ← Vos images personnelles (déjà présent)
│   ├── Roulette/             ← Images de la roulette
│   ├── Personages/           ← Avatars et personnages
│   ├── Recompensses/         ← Images de récompenses
│   └── Sound Effect/         ← Effets sonores
└── uploads/                  ← Uploads temporaires
```

### Accès aux Images

Les images sont automatiquement accessibles via ces URLs :

- **Roulette** : `http://localhost:5000/SouthTasks_DatasIMG/Roulette/Banana.jpg`
- **Avatars** : `http://localhost:5000/SouthTasks_DatasIMG/Personages/Avatar_1.png`
- **Uploads** : `http://localhost:5000/attached_assets/mon_image.png`

### Dans le Code React

```jsx
// Utilisation directe
<img src="/SouthTasks_DatasIMG/Roulette/Banana.jpg" alt="Banana" />

// Ou avec alias Vite
import banana from '@images/Roulette/Banana.jpg';
<img src={banana} alt="Banana" />
```

---

## 📋 Commandes Utiles

```bash
# Développement
npm run dev                   # Démarrer l'app

# Production
npm run build                 # Construire
npm start                     # Lancer en production

# Base de données
npm run db:push               # Synchroniser le schéma
npm run db:studio             # Interface visuelle de la DB

# Maintenance
rm -rf node_modules           # Nettoyer
npm install                   # Réinstaller
```

---

## 🔧 Problèmes Courants

### ❌ Erreur : "Cannot connect to database"

```bash
# Vérifier que MySQL est démarré
# Windows
net start MySQL80

# Mac
brew services start mysql

# Linux
sudo service mysql start
```

### ❌ Port 5000 déjà utilisé

Changez le port dans `.env` :
```env
PORT=3000
```

### ❌ Images ne s'affichent pas

Vérifiez que le dossier existe :
```bash
ls -la SouthTasks_DatasIMG
```

---

## 📖 Documentation Complète

Pour plus de détails, consultez :

- **📗 LOCAL_DEPLOYMENT_GUIDE.md** - Guide complet d'installation
- **📘 IMAGE_USAGE_EXAMPLES.md** - Exemples d'utilisation des images
- **📙 replit.md** - Architecture et documentation technique
- **📕 database_keys_report.txt** - Structure complète de la base de données

---

## ✅ Vérification de l'Installation

Après le démarrage, vérifiez que tout fonctionne :

1. ✅ L'application s'ouvre sur http://localhost:5000
2. ✅ Le menu latéral s'affiche avec toutes les sections
3. ✅ Les images de la roulette s'affichent correctement
4. ✅ Vous pouvez créer une tâche dans To-Do List
5. ✅ Vous pouvez ajouter un événement au calendrier

---

## 🎯 Prochaines Étapes

1. **Explorez l'interface** - Naviguez dans les différentes sections
2. **Personnalisez** - Changez les paramètres dans Settings
3. **Importez vos données** - Utilisez Export/Import si vous avez des données
4. **Créez des catégories** - Organisez vos tâches
5. **Amusez-vous** - Gagnez des points et faites tourner la roue !

---

**Bon développement avec TaskFlow! 🎉**
