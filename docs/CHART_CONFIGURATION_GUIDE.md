# Guide de Configuration des Graphiques - TaskFlow

## Table de Compatibilite Complete

### Sources de Donnees et Metriques Disponibles

| Source | Metriques Quantitatives | Metriques Categorielles | Champ Date | Granularites |
|--------|------------------------|------------------------|------------|--------------|
| **Taches** | Nombre, XP, Points, Temps passe (sec/min/h) | Statut, Type de point, Categorie, Sous-categorie | createdAt | Jour, Semaine, Mois, Annee |
| **Evenements Calendrier** | Nombre, XP, Points, Temps passe | Complete, Type de point, Categorie | date | Jour, Semaine, Mois |
| **Transactions Wallet** | Montant, Nombre de transactions | Type (Gain/Depense), Type de point, Source | createdAt | Jour, Semaine, Mois, Annee |
| **Sessions Sommeil** | Qualite sommeil, Qualite reveil, Energie, Temps endormissement, Somnolence, XP, Points | Type de point | sleepDate | Jour, Semaine, Mois, Session |
| **Medicaments** | Nombre de prises, XP, Points | Type de medicament, Dosage, Type de point | medicationDate | Jour, Semaine, Mois |
| **Dettes** | Montant total, Total paye, Reste, Progression % | Type (Due/Pretee), Statut, Personne, Devise | date | Jour, Semaine, Mois, Annee |
| **Recompenses** | Nombre, Cout, XP, Stock actuel, Progression | Type de point, Actif, Infini | createdAt | Jour, Semaine, Mois |
| **Notes** | Nombre, Temps passe | Favoris, Categorie, Sous-categorie | createdAt | Jour, Semaine, Mois |
| **Stats XP** | XP Total, Niveau actuel | Stade evolution | updatedAt | Jour, Semaine, Mois |
| **Tours de Roue** | Nombre, Multiplicateur | Rarete, Statut, Resultat | createdAt | Jour, Semaine, Mois |

---

### Compatibilite Types de Graphiques

| Type | Sources Compatibles | Structure | Multi-Series | Agregations |
|------|---------------------|-----------|--------------|-------------|
| **Ligne** | Taches, Evenements, Transactions, Sommeil, Medicaments, Stats XP, Notes | X=temps, Y=valeur | Oui | Sum, Count, Avg, Min, Max |
| **Barres** | Toutes sources | X=categorie, Y=valeur | Oui | Sum, Count, Avg |
| **Aire** | Taches, Evenements, Transactions, Sommeil, Medicaments, Stats XP | X=temps, Y=valeur (rempli) | Oui | Sum, Count, Avg |
| **Camembert** | Toutes sources sauf Stats XP | Label=categorie, Valeur=total | Non | Sum, Count |
| **Anneau** | Toutes sources sauf Stats XP | Label=categorie, Valeur=total | Non | Sum, Count |
| **Nuage de Points** | Taches, Sommeil, Medicaments | X=metrique1, Y=metrique2 | Oui | Avg |
| **Treemap** | Taches, Transactions, Dettes, Recompenses, Notes, Tours de Roue | Hierarchie rectangles | Oui | Sum |
| **Sunburst** | Taches, Evenements, Notes | Hierarchie cercles | Oui | Sum |
| **Jauge** | Toutes sources | Valeur unique | Non | Sum, Avg, Max |
| **Entonnoir** | Taches, Transactions, Dettes, Tours de Roue | Etapes sequentielles | Non | Sum, Count |

---

## Presets Rapides (Graphiques Pre-configures)

### Productivite

| Nom | Source | Type | Metrique | Groupement | Granularite |
|-----|--------|------|----------|------------|-------------|
| Taches par semaine | Taches | Ligne | Count | - | Semaine |
| XP accumule | Taches | Aire | Sum(XP) | - | Jour |
| Temps par categorie | Taches | Barres | Sum(Temps) | Categorie | - |
| Repartition statuts | Taches | Camembert | Count | Statut | - |
| Progression objectif XP | Stats XP | Jauge | Max(XP Total) | - | - |

### Finances

| Nom | Source | Type | Metrique | Groupement | Granularite |
|-----|--------|------|----------|------------|-------------|
| Balance coins/tickets | Transactions | Ligne | Sum(Montant) | Type de point | Semaine |
| Gains vs Depenses | Transactions | Barres | Sum(Montant) | Type | Mois |
| Sources de revenus | Transactions | Camembert | Sum(Montant) | Source | - |
| Etat des dettes | Dettes | Treemap | Sum(Montant) | Personne | - |
| Progression remboursement | Dettes | Jauge | Avg(Progression %) | - | - |

### Sante

| Nom | Source | Type | Metrique | Groupement | Granularite |
|-----|--------|------|----------|------------|-------------|
| Qualite sommeil | Sommeil | Ligne | Avg(Qualite) | - | Jour |
| Sommeil vs Energie | Sommeil | Nuage | Qualite/Energie | - | Session |
| Prises medicaments | Medicaments | Barres | Count | Type | Semaine |
| Medicaments par dosage | Medicaments | Camembert | Count | Dosage | - |
| Score forme du jour | Sommeil | Jauge | Last(Energie) | - | - |

### Gamification

| Nom | Source | Type | Metrique | Groupement | Granularite |
|-----|--------|------|----------|------------|-------------|
| Evolution niveau | Stats XP | Aire | Max(Niveau) | - | Semaine |
| Recompenses par cout | Recompenses | Treemap | Sum(Cout) | - | - |
| Rarete tours de roue | Tours de Roue | Camembert | Count | Rarete | - |
| Funnel taches → recompenses | Custom | Entonnoir | Count | Etape | - |

---

## Details par Type de Graphique

### Ligne (Line Series)

**Ideal pour:** Evolution dans le temps, tendances, comparaisons temporelles

**Metriques compatibles:**
- Taches: XP, Points, Temps passe, Nombre
- Sommeil: Qualite, Energie, Duree
- Transactions: Montant
- Medicaments: Nombre de prises

**Options specifiques:**
- `smooth`: Courbe lissee ou angulaire
- `showValues`: Afficher les valeurs sur les points
- `yAxisLabel`: Label de l'axe vertical
- `yAxisUnit`: Unite des valeurs (pts, h, XP, etc.)
- `timeInterval`: day, week, month, year

**Transformations:**
- Tri chronologique
- Cumul (running total)
- Moyenne mobile
- Normalisation

---

### Barres (Bar Series)

**Ideal pour:** Comparaisons entre categories, classements

**Metriques compatibles:**
- Toutes les sources de donnees
- Particulierement: Nombre, Montant, XP, Temps

**Options specifiques:**
- `orientation`: vertical ou horizontal
- `stacked`: Empiler les series
- `showValues`: Afficher les valeurs sur les barres
- `rotateLabels`: Rotation des labels (0-90)

**Transformations:**
- Agregation (sum/count)
- Groupement par categorie
- Classement (top N)

---

### Aire (Area Series)

**Ideal pour:** Volumes cumules, evolution avec emphase sur le total

**Metriques compatibles:**
- Similaire a Ligne
- Particulierement efficace pour: XP cumule, Transactions cumulees

**Options specifiques:**
- `stacked`: Empiler les aires (utile pour multi-series)
- `smooth`: Courbe lissee

---

### Camembert / Anneau (Pie / Donut Series)

**Ideal pour:** Repartition en pourcentages, proportions

**Metriques compatibles:**
- Tout ce qui peut etre groupe par categorie
- Nombre de taches par statut
- Transactions par type
- Medicaments par type

**Options specifiques:**
- `showLabels`: Afficher les labels
- `showPercentage`: Afficher les pourcentages
- `showLegend`: Afficher la legende

---

### Nuage de Points (Scatter Series)

**Ideal pour:** Correlations entre deux metriques, detection de patterns

**Metriques compatibles:**
- Sommeil: Qualite vs Energie, Duree vs Qualite
- Taches: Temps vs XP, Temps vs Points
- Medicaments: Dosage vs effet (si quantifiable)

**Options specifiques:**
- `symbolSize`: Taille des points
- `xAxisLabel`: Label axe X
- `yAxisLabel`: Label axe Y

---

### Jauge (Gauge Series)

**Ideal pour:** KPI, progression vers un objectif, valeur unique importante

**Metriques compatibles:**
- XP Total (avec objectif niveau suivant)
- Qualite sommeil moyenne
- Progression remboursement dette
- Taux de completion taches

**Options specifiques:**
- `min`: Valeur minimale
- `max`: Valeur maximale
- `unit`: Unite affichee

---

### Entonnoir (Funnel Series)

**Ideal pour:** Processus sequentiels, taux de conversion

**Exemples d'utilisation:**
- Taches creees → Planifiees → Completees
- Coins gagnes → Depenses → Recompenses obtenues
- Dettes creees → En cours → Remboursees

**Options specifiques:**
- `sort`: Ordre (decroissant, croissant, aucun)

---

### Treemap / Sunburst

**Ideal pour:** Hierarchies, structure categorie/sous-categorie

**Metriques compatibles:**
- Taches par categorie/sous-categorie
- Notes par categorie
- Transactions par source/type

**Options specifiques:**
- `showBreadcrumb`: Afficher le fil d'Ariane

---

## Filtres Disponibles par Source

| Source | Filtres |
|--------|---------|
| Taches | Statut, Type de point, Categorie, Sous-categorie, Periode |
| Evenements | Complete, Type de point, Categorie, Periode |
| Transactions | Type (Gain/Depense), Type de point, Source, Periode |
| Sommeil | Type de point, Periode, Qualite min |
| Medicaments | Type de medicament, Dosage, Type de point, Periode |
| Dettes | Type (Due/Pretee), Statut, Devise, Periode |
| Recompenses | Actif, Type de point, Infini |
| Notes | Favoris, Categorie, Sous-categorie, Archive, Periode |

---

## Agregations

| Agregation | Description | Usage typique |
|------------|-------------|---------------|
| `count` | Compte le nombre d'elements | Nombre de taches, prises de medicaments |
| `sum` | Somme des valeurs | XP total, Points gagnes, Montant transactions |
| `avg` | Moyenne | Qualite sommeil moyenne, Points moyens par tache |
| `min` | Valeur minimale | Temps minimum, Score le plus bas |
| `max` | Valeur maximale | Record de XP, Meilleure qualite sommeil |
| `median` | Valeur mediane | Temps median par tache |

---

## Formules Calculees

Les formules permettent de creer des metriques derivees:

```
timerElapsedMinutes = timerElapsedSeconds / 60
timerElapsedHours = timerElapsedSeconds / 3600
remaining = amount - totalPaid
progressPercent = (totalPaid / amount) * 100
```

Ces formules sont evaluees automatiquement par le systeme de resolution des graphiques.
