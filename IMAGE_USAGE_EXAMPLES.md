# 🖼️ Guide d'Utilisation des Images - TaskFlow

Ce guide explique comment référencer et utiliser les images dans l'application TaskFlow.

---

## 📁 Structure des Dossiers d'Images

L'application dispose de **trois dossiers** pour les images :

```
Racine du projet/
├── attached_assets/          ← Images uploadées via l'interface web
├── SouthTasks_DatasIMG/      ← Vos images de ressources (roulette, avatars, etc.)
└── uploads/                  ← Uploads temporaires
```

---

## 🌐 URLs Publiques

Chaque dossier est accessible via une URL publique :

| Dossier | URL de Base | Exemple Complet |
|---------|-------------|----------------|
| `attached_assets/` | `/attached_assets/` | `/attached_assets/Avatar_1759543631395.png` |
| `SouthTasks_DatasIMG/` | `/SouthTasks_DatasIMG/` | `/SouthTasks_DatasIMG/Roulette/Banana.jpg` |
| `uploads/` | `/uploads/` | `/uploads/mon_image.jpg` |

---

## 💻 Utilisation dans le Code Frontend

### Option 1 : URL Directe (Recommandée pour déploiement local)

```tsx
// React Component
export function WheelItem() {
  return (
    <div>
      {/* Image depuis SouthTasks_DatasIMG */}
      <img 
        src="/SouthTasks_DatasIMG/Roulette/Banana.jpg" 
        alt="Banana"
      />
      
      {/* Image uploadée via l'interface */}
      <img 
        src="/attached_assets/Avatar_1759543631395.png" 
        alt="Avatar"
      />
      
      {/* Image depuis uploads */}
      <img 
        src="/uploads/custom_logo.png" 
        alt="Custom Logo"
      />
    </div>
  );
}
```

### Option 2 : Import avec Alias Vite

```tsx
// Utilisation des alias configurés dans vite.config.ts
import bananaImg from '@images/Roulette/Banana.jpg';
import avatarImg from '@assets/Avatar_1759543631395.png';
import logoImg from '@uploads/custom_logo.png';

export function WheelItem() {
  return (
    <div>
      <img src={bananaImg} alt="Banana" />
      <img src={avatarImg} alt="Avatar" />
      <img src={logoImg} alt="Logo" />
    </div>
  );
}
```

**Alias disponibles** :
- `@images` → `SouthTasks_DatasIMG/`
- `@assets` → `attached_assets/`
- `@uploads` → `uploads/`

---

## 🎨 Exemples par Fonctionnalité

### 1. Roulette / Wheel Spinner

```tsx
import { useState } from 'react';

interface WheelItemData {
  name: string;
  image_url: string;
  emoji?: string;
}

export function WheelSpinner() {
  const wheelItems: WheelItemData[] = [
    {
      name: "Banana",
      image_url: "/SouthTasks_DatasIMG/Roulette/Banana.jpg",
      emoji: "🍌"
    },
    {
      name: "Cerise",
      image_url: "/SouthTasks_DatasIMG/Roulette/Cerise.jpg",
      emoji: "🍒"
    },
    {
      name: "Citron",
      image_url: "/SouthTasks_DatasIMG/Roulette/Citron.jpg",
      emoji: "🍋"
    }
  ];

  return (
    <div className="wheel-container">
      {wheelItems.map((item) => (
        <div key={item.name} className="wheel-item">
          {item.image_url ? (
            <img 
              src={item.image_url} 
              alt={item.name}
              className="w-16 h-16 object-cover rounded"
            />
          ) : (
            <span className="text-4xl">{item.emoji}</span>
          )}
          <p>{item.name}</p>
        </div>
      ))}
    </div>
  );
}
```

### 2. Avatar / Personnages

```tsx
export function CharacterCard() {
  const [avatarUrl, setAvatarUrl] = useState("/SouthTasks_DatasIMG/Personages/Avatar_1.png");

  return (
    <div className="character-card">
      <img 
        src={avatarUrl} 
        alt="Character Avatar"
        className="w-32 h-32 rounded-full object-cover"
        onError={() => {
          // Fallback si l'image n'existe pas
          setAvatarUrl("/client/public/avatar-default.png");
        }}
      />
    </div>
  );
}
```

### 3. Récompenses / Rewards

```tsx
interface Reward {
  id: string;
  name: string;
  image_url?: string;
  emoji?: string;
}

export function RewardCard({ reward }: { reward: Reward }) {
  return (
    <div className="reward-card p-4 border rounded-lg">
      <div className="reward-image">
        {reward.image_url ? (
          <img 
            src={reward.image_url}
            alt={reward.name}
            className="w-24 h-24 object-contain mx-auto"
            onError={(e) => {
              // Fallback en cas d'erreur
              e.currentTarget.style.display = 'none';
            }}
          />
        ) : (
          <span className="text-6xl">{reward.emoji || '🎁'}</span>
        )}
      </div>
      <h3 className="text-center mt-2">{reward.name}</h3>
    </div>
  );
}
```

### 4. Catégories avec Images

```tsx
interface Category {
  id: string;
  name: string;
  emoji?: string;
  image_url?: string;
  color: string;
}

export function CategorySelector({ categories }: { categories: Category[] }) {
  return (
    <div className="grid grid-cols-3 gap-4">
      {categories.map((category) => (
        <button
          key={category.id}
          className="category-button"
          style={{ borderColor: category.color }}
        >
          {category.image_url ? (
            <img 
              src={category.image_url}
              alt={category.name}
              className="w-12 h-12 object-cover rounded"
            />
          ) : (
            <span className="text-3xl">{category.emoji}</span>
          )}
          <span>{category.name}</span>
        </button>
      ))}
    </div>
  );
}
```

### 5. Upload d'Images

```tsx
import { useState } from 'react';

export function ImageUploader() {
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      // L'API retourne l'URL : /attached_assets/filename_timestamp.png
      setUploadedUrl(data.url);
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div>
      <input 
        type="file" 
        accept="image/*"
        onChange={handleUpload}
        disabled={isUploading}
      />
      
      {uploadedUrl && (
        <div className="preview mt-4">
          <img 
            src={uploadedUrl} 
            alt="Uploaded preview"
            className="w-48 h-48 object-cover rounded"
          />
          <p className="text-sm text-gray-500 mt-2">
            URL: {uploadedUrl}
          </p>
        </div>
      )}
    </div>
  );
}
```

---

## 🎵 Sons et Effets Audio

Les fichiers audio suivent le même principe :

```tsx
export function SoundPlayer() {
  const playSound = (soundFile: string) => {
    const audio = new Audio(soundFile);
    audio.play();
  };

  return (
    <div>
      <button onClick={() => playSound('/SouthTasks_DatasIMG/Sound Effect/Coin Insert Sound Effect.mp3')}>
        Play Coin Sound
      </button>
      
      <button onClick={() => playSound('/SouthTasks_DatasIMG/Sound Effect/FAIRY DUST.mp3')}>
        Play Fairy Dust Sound
      </button>
      
      <button onClick={() => playSound('/attached_assets/audio_1759770343181_389882137.mp3')}>
        Play Custom Audio
      </button>
    </div>
  );
}
```

---

## 🗄️ Base de Données : Stockage des URLs

Dans la base de données, stockez **uniquement le chemin relatif** :

```typescript
// Exemple de création de catégorie avec image
const newCategory = {
  id: generateId(),
  name: "Sport",
  emoji: "⚽",
  image_url: "/SouthTasks_DatasIMG/Cathegories/sport.png", // Chemin relatif
  color: "#FF5733"
};

await db.insert(categories).values(newCategory);
```

**Bonnes pratiques** :
- ✅ Stockez `/SouthTasks_DatasIMG/Roulette/Banana.jpg`
- ✅ Stockez `/attached_assets/avatar_123.png`
- ❌ Ne stockez PAS `C:\Users\...\SouthTasks_DatasIMG\...`
- ❌ Ne stockez PAS `http://localhost:5000/...`

---

## 🔍 Vérification et Débogage

### Test de Disponibilité d'une Image

```typescript
export async function checkImageExists(imageUrl: string): Promise<boolean> {
  try {
    const response = await fetch(imageUrl, { method: 'HEAD' });
    return response.ok;
  } catch {
    return false;
  }
}

// Utilisation
const isAvailable = await checkImageExists('/SouthTasks_DatasIMG/Roulette/Banana.jpg');
console.log('Image disponible:', isAvailable);
```

### Composant Image avec Fallback

```tsx
interface SafeImageProps {
  src: string;
  fallback?: string;
  alt: string;
  className?: string;
}

export function SafeImage({ src, fallback = '/client/public/avatar-default.png', alt, className }: SafeImageProps) {
  const [imgSrc, setImgSrc] = useState(src);
  const [hasError, setHasError] = useState(false);

  const handleError = () => {
    if (!hasError) {
      setHasError(true);
      setImgSrc(fallback);
    }
  };

  return (
    <img 
      src={imgSrc}
      alt={alt}
      className={className}
      onError={handleError}
    />
  );
}

// Utilisation
<SafeImage 
  src="/SouthTasks_DatasIMG/Roulette/Banana.jpg"
  fallback="/attached_assets/default_wheel_item.png"
  alt="Banana"
  className="w-16 h-16"
/>
```

---

## 📝 Résumé des Bonnes Pratiques

| ✅ À FAIRE | ❌ À ÉVITER |
|-----------|------------|
| Utiliser des URLs relatives (`/attached_assets/...`) | Chemins absolus (`C:\Users\...`) |
| Stocker uniquement le chemin en base de données | Stocker l'URL complète avec le domaine |
| Prévoir des fallbacks pour les images manquantes | Laisser des images cassées sans gestion |
| Utiliser les alias Vite pour les imports | Répéter les chemins complets partout |
| Tester la disponibilité des images avant usage | Supposer que toutes les images existent |

---

## 🚀 Migration depuis un Projet Existant

Si vous avez des images avec des chemins anciens :

```typescript
// Script de migration
async function migrateImagePaths() {
  // Récupérer toutes les catégories avec des images
  const categoriesWithImages = await db
    .select()
    .from(categories)
    .where(sql`image_url IS NOT NULL`);

  for (const category of categoriesWithImages) {
    let newPath = category.image_url;
    
    // Convertir les anciens chemins
    if (newPath.includes('C:\\Users\\')) {
      // Extraire le nom du fichier
      const filename = newPath.split('\\').pop();
      newPath = `/SouthTasks_DatasIMG/Cathegories/${filename}`;
      
      // Mettre à jour en base
      await db
        .update(categories)
        .set({ image_url: newPath })
        .where(eq(categories.id, category.id));
    }
  }
}
```

---

## 📞 Support

Pour toute question :
- Consultez `LOCAL_DEPLOYMENT_GUIDE.md` pour l'installation
- Consultez `replit.md` pour l'architecture
- Vérifiez que les dossiers sont bien au bon endroit

---

**Bonne utilisation des images dans TaskFlow! 🎨**
