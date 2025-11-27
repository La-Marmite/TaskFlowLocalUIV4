# 🎮 TaskFlow - Application de Productivité Gamifiée

> Transformez vos tâches quotidiennes en aventure ! TaskFlow combine la gestion de tâches traditionnelle avec des mécaniques de jeu pour vous motiver à accomplir vos objectifs.

---

## 🌟 Fonctionnalités Principales

- ✅ **To-Do List & Calendrier** - Gérez vos tâches et événements
- 🎯 **Système de Points** - Gagnez des Tickets et des Coins
- 🎡 **Roue de la Fortune** - Tournez pour gagner des récompenses
- 📊 **Tableau de Bord** - Visualisez vos statistiques
- 🏆 **Système d'XP & Niveaux** - Évoluez votre personnage
- 💊 **Suivi Santé** - Gérez vos médicaments et votre sommeil
- 💰 **Gestion des Dettes** - Suivez vos paiements
- 📝 **Notes** - Organisez vos idées
- 🎁 **Récompenses** - Débloquez et consommez des récompenses

---

## 🚀 Démarrage Rapide

### Prérequis

- Node.js 18+
- MySQL 8.0+ ou PostgreSQL
- Git (optionnel)

### Installation

```bash
# 1. Installer les dépendances
npm install

# 2. Créer la base de données MySQL
mysql -u root -p
CREATE DATABASE taskflow CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;

# 3. Importer la structure
mysql -u root -p taskflow < database_complete_dump2.sql

# 4. Configurer l'environnement
# Créez un fichier .env avec vos identifiants

# 5. Démarrer l'application
npm run dev
```

Ouvrez http://localhost:5000 🎉

---

## 📖 Documentation

| Document | Description |
|----------|-------------|
| [🚀 QUICK_START.md](QUICK_START.md) | Démarrage en 5 minutes |
| [📗 LOCAL_DEPLOYMENT_GUIDE.md](LOCAL_DEPLOYMENT_GUIDE.md) | Guide complet d'installation locale |
| [📘 IMAGE_USAGE_EXAMPLES.md](IMAGE_USAGE_EXAMPLES.md) | Exemples d'utilisation des images |
| [📝 MODIFICATIONS_SUMMARY.md](MODIFICATIONS_SUMMARY.md) | Résumé des modifications |
| [📙 replit.md](replit.md) | Architecture technique complète |

---

## 🏗️ Architecture

### Frontend
- **React 18** avec TypeScript
- **Vite** pour le build
- **Tailwind CSS** pour le style
- **Radix UI** + shadcn/ui pour les composants

### Backend
- **Express.js** avec TypeScript
- **Drizzle ORM** pour la base de données
- **PostgreSQL** (Replit) ou **MySQL 8.0+** (Local)

---

## 💻 Commandes Disponibles

```bash
# Développement
npm run dev              # Démarrer en mode développement
npm run build            # Construire pour production
npm start                # Démarrer en mode production

# Base de données
npm run db:push          # Synchroniser le schéma
npm run db:studio        # Interface visuelle
```

---

## 📞 Support

Pour toute question, consultez la documentation complète dans les fichiers listés ci-dessus.

---

**Développé avec ❤️ pour rendre la productivité amusante !** 🎮
