# 🏠 Guide de Déploiement Local - TaskFlow

Ce guide explique comment installer et exécuter **TaskFlow** sur votre ordinateur local (Windows, Mac, Linux) plutôt que sur Replit.

---

## 📋 Table des Matières

1. [Prérequis](#prérequis)
2. [Installation](#installation)
3. [Configuration de la Base de Données](#configuration-de-la-base-de-données)
4. [Configuration des Images](#configuration-des-images)
5. [Démarrage de l'Application](#démarrage-de-lapplication)
6. [Structure des Dossiers](#structure-des-dossiers)
7. [Variables d'Environnement](#variables-denvironnement)
8. [Résolution de Problèmes](#résolution-de-problèmes)

---

## 🔧 Prérequis

Avant de commencer, assurez-vous d'avoir installé :

### Logiciels Requis

- **Node.js** (version 18 ou supérieure)
  - Téléchargement : https://nodejs.org/
  - Vérifiez l'installation : `node --version`

- **MySQL** (version 8.0 ou supérieure)
  - Windows : https://dev.mysql.com/downloads/installer/
  - Mac : `brew install mysql`
  - Linux : `sudo apt-get install mysql-server`
  - Vérifiez l'installation : `mysql --version`

- **Git** (optionnel, pour cloner le dépôt)
  - Téléchargement : https://git-scm.com/

---

## 📦 Installation

### 1. Obtenir le Code Source

**Option A : Télécharger depuis Replit**
```bash
# Téléchargez tout le projet depuis Replit et extrayez-le
```

**Option B : Cloner depuis GitHub** (si disponible)
```bash
git clone https://github.com/SouthFlows/SouthTasksVF2.git
cd SouthTasksVF2
```

### 2. Installer les Dépendances

```bash
npm install
```

Cette commande installe toutes les bibliothèques nécessaires listées dans `package.json`.

---

## 🗄️ Configuration de la Base de Données

### 1. Créer la Base de Données MySQL

Ouvrez votre terminal MySQL :

```bash
mysql -u root -p
```

Créez la base de données :

```sql
CREATE DATABASE taskflow CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;
```

### 2. Importer la Structure SQL

Importez le fichier `database_complete_dump2.sql` (version MySQL) :

```bash
mysql -u root -p taskflow < database_complete_dump2.sql
```

Ou depuis MySQL :

```sql
USE taskflow;
SOURCE /chemin/vers/database_complete_dump2.sql;
```

### 3. Configurer la Connexion

Créez un fichier `.env` à la racine du projet :

```bash
# Copier le template
cp .env.example .env
```

Éditez le fichier `.env` :

```env
# Base de données
DATABASE_URL="mysql://root:votre_mot_de_passe@localhost:3306/taskflow"

# Port de l'application
PORT=5000

# Mode développement
NODE_ENV=development
```

**Remplacez** :
- `root` par votre nom d'utilisateur MySQL
- `votre_mot_de_passe` par votre mot de passe MySQL
- `taskflow` par le nom de votre base de données

---

## 🖼️ Configuration des Images

### Structure des Dossiers d'Images

L'application utilise **trois dossiers** pour les images :

```
Racine du projet/
├── attached_assets/          ← Images uploadées via l'interface web
├── SouthTasks_DatasIMG/      ← Images de votre dossier local
│   ├── Cathegories/
│   ├── Medicaments/
│   ├── Personages/
│   ├── Recompensses/
│   ├── Roulette/
│   ├── Sound Effect/
│   └── Police/
└── uploads/                  ← Dossier temporaire pour uploads
```

### Migration de Votre Dossier Local

Si votre dossier d'images est ailleurs (par exemple `C:\Users\Framework\Desktop\Ful_VF3\SouthTasksVF3\SouthTasks_DatasIMG`), vous avez **deux options** :

**Option 1 : Copier le Dossier**
```bash
# Windows PowerShell
Copy-Item -Path "C:\Users\Framework\Desktop\Ful_VF3\SouthTasksVF3\SouthTasks_DatasIMG" -Destination ".\SouthTasks_DatasIMG" -Recurse

# Mac/Linux
cp -r /chemin/vers/SouthTasks_DatasIMG ./SouthTasks_DatasIMG
```

**Option 2 : Créer un Lien Symbolique** (recommandé)
```bash
# Windows (PowerShell en Administrateur)
New-Item -ItemType SymbolicLink -Path ".\SouthTasks_DatasIMG" -Target "C:\Users\Framework\Desktop\Ful_VF3\SouthTasksVF3\SouthTasks_DatasIMG"

# Mac/Linux
ln -s /chemin/vers/SouthTasks_DatasIMG ./SouthTasks_DatasIMG
```

### Accès aux Images depuis le Frontend

Les images sont accessibles via les URLs suivantes :

```javascript
// Images du dossier SouthTasks_DatasIMG
<img src="/SouthTasks_DatasIMG/Roulette/Banana.jpg" />

// Images uploadées via l'interface
<img src="/attached_assets/Avatar_1759543631395.png" />

// Uploads temporaires
<img src="/uploads/mon_image.jpg" />
```

**Aliases Vite disponibles** :
```javascript
import banana from '@images/Roulette/Banana.jpg';
import avatar from '@assets/Avatar_1759543631395.png';
import upload from '@uploads/mon_image.jpg';
```

---

## 🚀 Démarrage de l'Application

### Mode Développement (Recommandé)

```bash
npm run dev
```

Cette commande :
- ✅ Démarre le serveur backend sur le port 5000
- ✅ Active le rechargement automatique (Hot Module Replacement)
- ✅ Affiche les logs de débogage

**Accédez à l'application** : http://localhost:5000

### Mode Production

```bash
# 1. Construire l'application
npm run build

# 2. Démarrer le serveur de production
npm start
```

---

## 📁 Structure des Dossiers

```
TaskFlow/
├── client/                   # Code frontend (React + TypeScript)
│   ├── src/
│   │   ├── components/       # Composants React
│   │   ├── pages/            # Pages de l'application
│   │   ├── lib/              # Utilitaires et API client
│   │   └── main.tsx          # Point d'entrée React
│   └── public/               # Assets statiques publics
│
├── server/                   # Code backend (Express + TypeScript)
│   ├── routes.ts             # Routes API
│   ├── storage.ts            # Logique base de données
│   ├── db.ts                 # Configuration Drizzle ORM
│   └── index.ts              # Point d'entrée serveur
│
├── shared/                   # Code partagé (schémas, types)
│   └── schema.ts             # Schémas Drizzle + Zod
│
├── attached_assets/          # Images uploadées via l'app
├── SouthTasks_DatasIMG/      # Vos images locales
├── uploads/                  # Uploads temporaires
│
├── database_complete_dump2.sql  # Export SQL MySQL
├── database_keys_report.txt     # Documentation des clés
├── LOCAL_DEPLOYMENT_GUIDE.md    # Ce guide
├── replit.md                    # Documentation du projet
├── package.json                 # Dépendances Node.js
├── vite.config.ts              # Configuration Vite
└── .env                        # Variables d'environnement (à créer)
```

---

## 🔐 Variables d'Environnement

Créez un fichier `.env` à la racine du projet :

```env
# ============================================
# CONFIGURATION BASE DE DONNÉES
# ============================================
DATABASE_URL="mysql://root:password@localhost:3306/taskflow"

# ============================================
# CONFIGURATION SERVEUR
# ============================================
PORT=5000
NODE_ENV=development

# ============================================
# CONFIGURATION MISTRAL AI (Optionnel)
# ============================================
# Pour l'extraction intelligente de tâches
MISTRAL_API_KEY=votre_clé_api_mistral

# ============================================
# CONFIGURATION UPLOAD
# ============================================
# Taille maximale des fichiers (en bytes)
MAX_FILE_SIZE=10485760  # 10 MB

# ============================================
# CONFIGURATION SESSION (Optionnel)
# ============================================
SESSION_SECRET=votre_secret_de_session_aleatoire
```

**Important** :
- ⚠️ Ne partagez JAMAIS votre fichier `.env`
- ✅ Ajoutez `.env` à votre `.gitignore`
- 🔑 Changez les valeurs par défaut en production

---

## 🛠️ Résolution de Problèmes

### Erreur : "Cannot connect to database"

**Cause** : La base de données n'est pas démarrée ou la connexion est incorrecte.

**Solution** :
```bash
# Vérifier que MySQL est démarré
# Windows
net start MySQL80

# Mac
brew services start mysql

# Linux
sudo service mysql start

# Vérifier la connexion
mysql -u root -p -e "SHOW DATABASES;"
```

### Erreur : "Port 5000 already in use"

**Cause** : Un autre processus utilise le port 5000.

**Solution 1** : Changez le port dans `.env`
```env
PORT=3000
```

**Solution 2** : Trouvez et arrêtez le processus
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux
lsof -ti:5000 | xargs kill -9
```

### Erreur : "Module not found"

**Cause** : Les dépendances ne sont pas installées.

**Solution** :
```bash
# Supprimez node_modules et réinstallez
rm -rf node_modules package-lock.json
npm install
```

### Images ne s'affichent pas (404)

**Cause** : Le dossier `SouthTasks_DatasIMG` n'est pas au bon endroit.

**Solution** :
1. Vérifiez que le dossier existe à la racine du projet
2. Vérifiez les permissions du dossier
3. Redémarrez le serveur : `npm run dev`

**Vérification** :
```bash
# Vérifiez que le dossier existe
ls -la SouthTasks_DatasIMG

# Testez l'accès direct
curl http://localhost:5000/SouthTasks_DatasIMG/Roulette/Banana.jpg
```

### Erreur SQL lors de l'import

**Cause** : Format SQL incompatible ou base de données déjà existante.

**Solution** :
```sql
-- Supprimez et recréez la base de données
DROP DATABASE IF EXISTS taskflow;
CREATE DATABASE taskflow CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE taskflow;
SOURCE /chemin/vers/database_complete_dump2.sql;
```

---

## 📚 Commandes Utiles

```bash
# Développement
npm run dev              # Démarrer en mode développement
npm run build            # Construire pour production
npm start                # Démarrer en mode production

# Base de données
npm run db:push          # Synchroniser le schéma avec la DB
npm run db:studio        # Ouvrir Drizzle Studio (interface visuelle)
npm run db:generate      # Générer les migrations

# Tests et qualité
npm run type-check       # Vérifier les types TypeScript
npm run lint             # Vérifier la qualité du code

# Nettoyage
rm -rf node_modules dist # Nettoyer les fichiers générés
npm install              # Réinstaller les dépendances
```

---

## 🎯 Prochaines Étapes

Après avoir démarré l'application avec succès :

1. ✅ Accédez à http://localhost:5000
2. ✅ Explorez les différentes sections (To-Do, Calendar, Rewards, etc.)
3. ✅ Testez l'upload d'images via l'interface
4. ✅ Configurez vos paramètres dans Settings
5. ✅ Importez vos données si vous en avez (Export/Import System)

---

## 📞 Support

Pour toute question ou problème :

1. Consultez le fichier `replit.md` pour la documentation technique
2. Vérifiez le fichier `database_keys_report.txt` pour la structure de la base
3. Examinez les logs dans la console de développement
4. Ouvrez un ticket sur GitHub (si applicable)

---

## 🔄 Mise à Jour

Pour mettre à jour l'application :

```bash
# Sauvegarder vos données
npm run db:export  # Ou via l'interface Export/Import

# Mettre à jour le code
git pull origin main  # Si vous utilisez Git

# Mettre à jour les dépendances
npm install

# Reconstruire
npm run build

# Redémarrer
npm run dev
```

---

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

---

**Bonne chance avec votre déploiement local de TaskFlow! 🎉**
