# 📦 Export Complet de la Base de Données

**Date d'export :** 21 Octobre 2025  
**Fichier :** `database_export_complete.sql`  
**Taille :** 45K  
**Format :** PostgreSQL  
**Version :** PostgreSQL 16.9

---

## 📊 Contenu de l'Export

### Statistiques
- **27 tables** exportées avec structure et données
- **Toutes les données** présentes dans la base de données
- **Clés primaires, étrangères et contraintes** incluses
- **Séquences et index** inclus

### Tables Exportées (27)

#### 🎯 Core Application
1. `app_sections` - Sections du menu sidebar
2. `categories` - Catégories de tâches
3. `subcategories` - Sous-catégories
4. `tasks` - Liste des tâches
5. `subtasks` - Sous-tâches
6. `subtask_notes` - Notes des sous-tâches
7. `saved_tasks` - Modèles de tâches réutilisables
8. `saved_task_subtasks` - Sous-tâches des modèles

#### 📅 Calendrier
9. `calendar_events` - Événements du calendrier

#### 🎮 Gamification
10. `rewards` - Récompenses disponibles
11. `active_rewards` - Récompenses activées
12. `wheel_items` - Items de la roue
13. `wheel_spins` - Historique des tours
14. `wallet_transactions` - Transactions (Tickets/Coins)
15. `xp_stats` - Statistiques d'XP et niveaux
16. `evolution_stages` - Stages d'évolution du personnage

#### 💊 Santé (Santé)
17. `medication_types` - Types de médicaments
18. `dose_options` - Options de dosage
19. `medication_type_doses` - Relation types-doses
20. `medications` - Prises de médicaments
21. `sleep_sessions` - Sessions de sommeil

#### 💰 Finances
22. `debts` - Dettes
23. `debt_payments` - Paiements des dettes

#### 📝 Notes
24. `note_chats` - Chats de notes
25. `notes` - Messages des notes

#### ⚙️ Système
26. `settings` - Paramètres de l'application
27. `backups` - Backups système

---

## 🔄 Comment Utiliser cet Export

### Option 1 : Restaurer sur PostgreSQL (Replit ou autre)

```bash
# Restaurer sur une nouvelle base PostgreSQL
psql -U postgres -d nouvelle_base < database_export_complete.sql
```

### Option 2 : Importer sur une autre instance Replit

1. Créez une nouvelle base de données Replit
2. Utilisez l'outil de base de données Replit
3. Importez le fichier SQL

### Option 3 : Convertir pour MySQL (déjà fait)

Le fichier `database_complete_dump2.sql` contient la version MySQL compatible.

---

## 📋 Différences avec `database_complete_dump2.sql`

| Aspect | database_export_complete.sql | database_complete_dump2.sql |
|--------|------------------------------|------------------------------|
| Format | PostgreSQL natif | MySQL 8.0+ |
| Données | ✅ Toutes les données | ❌ Structure uniquement |
| Utilisation | Backup Replit | Déploiement local MySQL |
| Taille | 45K | 17K |

---

## 💾 Contenu des Données

Cet export contient **toutes vos données actuelles** :

- ✅ Toutes vos tâches et sous-tâches
- ✅ Tous vos événements de calendrier
- ✅ Toutes vos catégories et sous-catégories
- ✅ Tous vos items de roue personnalisés
- ✅ Toutes vos récompenses
- ✅ Tout votre historique de transactions
- ✅ Toutes vos prises de médicaments
- ✅ Toutes vos sessions de sommeil
- ✅ Toutes vos dettes et paiements
- ✅ Tous vos paramètres personnalisés
- ✅ Tous vos backups
- ✅ Toutes vos notes
- ✅ Votre XP et niveau
- ✅ Vos stages d'évolution

---

## 🔐 Sécurité

⚠️ **Important :** Ce fichier contient toutes vos données personnelles !

- Ne partagez pas ce fichier publiquement
- Stockez-le en lieu sûr
- Utilisez-le uniquement pour backup ou migration

---

## 📖 Utilisation Recommandée

### Pour Backup
```bash
# Créer un backup daté
cp database_export_complete.sql backup_$(date +%Y%m%d).sql
```

### Pour Migration vers Local
1. Installez PostgreSQL localement
2. Créez une base de données
3. Restaurez avec le fichier SQL

### Pour Développement
1. Utilisez `database_complete_dump2.sql` pour MySQL
2. Ou restaurez cet export sur PostgreSQL local

---

## 🛠️ Commandes Utiles

### Vérifier le contenu
```bash
# Voir la structure
grep "CREATE TABLE" database_export_complete.sql

# Compter les tables
grep -c "CREATE TABLE" database_export_complete.sql

# Voir les données
grep "COPY" database_export_complete.sql
```

### Extraire une table spécifique
```bash
# Extraire la table "tasks"
sed -n '/CREATE TABLE public.tasks/,/^--$/p' database_export_complete.sql > tasks_only.sql
```

---

## ✅ Vérification de l'Export

L'export a été vérifié et contient :
- ✅ 27 tables (complet)
- ✅ Toutes les structures
- ✅ Toutes les données
- ✅ Toutes les contraintes
- ✅ Format PostgreSQL valide

---

**Votre base de données complète est maintenant exportée et sauvegardée !** 📦✨
