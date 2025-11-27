# ❗ Solution : Page Blanche en Local

## 🎯 Le Problème

Vous ouvrez `index.html` dans votre navigateur et vous voyez une **page blanche**.

---

## ✅ La Solution

Avec **React + Vite**, vous ne pouvez **JAMAIS** ouvrir `index.html` directement !

Il faut **obligatoirement** passer par le serveur de développement.

---

## 🚀 Étapes pour Faire Fonctionner l'Application

### 1️⃣ Installer Node.js (si pas déjà fait)

Téléchargez et installez : https://nodejs.org/  
Version recommandée : **18.x ou supérieur**

Vérifiez l'installation :
```bash
node --version
npm --version
```

---

### 2️⃣ Ouvrir un Terminal dans le Dossier du Projet

**Windows :**
- Ouvrez le dossier du projet
- Cliquez dans la barre d'adresse
- Tapez `cmd` et appuyez sur Entrée

**Mac :**
- Ouvrez Terminal
- Tapez `cd ` (avec un espace)
- Glissez le dossier du projet dans le Terminal
- Appuyez sur Entrée

---

### 3️⃣ Installer les Dépendances

```bash
npm install
```

⏱️ Patientez 2-3 minutes

---

### 4️⃣ Créer le Fichier .env

À la **racine du projet**, créez un fichier nommé `.env` :

```env
PORT=5000
NODE_ENV=development
DATABASE_URL=""
```

💡 **Astuce :** Copiez `.env.example` et renommez-le en `.env`

---

### 5️⃣ Démarrer le Serveur

```bash
npm run dev
```

Vous devriez voir :
```
[express] serving on port 5000
```

---

### 6️⃣ Ouvrir dans le Navigateur

**Tapez cette adresse :**
```
http://localhost:5000
```

🎉 **L'application devrait s'afficher !**

---

## 🔴 À NE PAS FAIRE

❌ Double-cliquer sur `index.html`  
❌ Ouvrir `file:///C:/Users/.../index.html`  
❌ Chercher à "build" l'application avant de la tester

---

## ✅ À FAIRE

✅ Lancer `npm run dev` dans le terminal  
✅ Ouvrir `http://localhost:5000` dans le navigateur  
✅ Laisser le terminal ouvert tant que vous utilisez l'application

---

## 🛑 Pour Arrêter

Dans le terminal : **Ctrl + C**

---

## 📸 Screenshot Attendu

Voici ce que vous devriez voir dans le terminal :

```
> rest-express@1.0.0 dev
> NODE_ENV=development tsx server/index.ts

[express] serving on port 5000
```

Et dans votre navigateur : **L'interface TaskFlow !** 🎮

---

## ❓ Problèmes Courants

### "npm: command not found"
→ Installez Node.js : https://nodejs.org/

### "Cannot find module"
→ Lancez `npm install` d'abord

### "Port 5000 is already in use"
→ Changez le port dans `.env` :
```env
PORT=3000
```
Puis ouvrez http://localhost:3000

### Toujours une page blanche ?
→ Ouvrez la console du navigateur (F12) et copiez les erreurs

---

## 📖 Documentation Complète

Pour plus de détails, consultez :
- **DEMARRAGE_SANS_BD.md** - Guide complet sans base de données
- **LOCAL_DEPLOYMENT_GUIDE.md** - Guide avec base de données
- **QUICK_START.md** - Installation en 5 minutes

---

**Résumé en 1 ligne :** N'ouvrez JAMAIS index.html directement, lancez `npm run dev` ! 🚀
