export interface MetricDefinition {
  key: string;
  label: string;
  field: string;
  type: 'quantitative' | 'qualitative' | 'temporal';
  unit?: string;
  aggregations: ('sum' | 'count' | 'avg' | 'min' | 'max' | 'median')[];
  description?: string;
}

export interface FilterDefinition {
  key: string;
  label: string;
  field: string;
  type: 'select' | 'multiselect' | 'daterange' | 'range' | 'boolean';
  options?: { value: string; label: string }[];
  dynamicOptions?: string;
}

export interface CategoryFieldDefinition {
  key: string;
  label: string;
  field: string;
  hierarchyLevel?: number;
}

export interface DataSourceDefinition {
  key: string;
  label: string;
  description: string;
  icon: string;
  dateField: string;
  metrics: MetricDefinition[];
  filters: FilterDefinition[];
  categoryFields: CategoryFieldDefinition[];
  compatibleCharts: string[];
  granularities: ('hour' | 'day' | 'week' | 'month' | 'year' | 'session')[];
}

export interface ChartTypeDefinition {
  key: string;
  label: string;
  category: 'trends' | 'distribution' | 'comparison' | 'hierarchy' | 'kpi' | 'correlation' | 'analysis' | 'network' | 'financial';
  description: string;
  icon: string;
  multiSeries: boolean;
  structure: string;
  requiredFields: string[];
  optionalFields: string[];
  compatibleDataSources: string[];
  aggregationSupport: ('sum' | 'count' | 'avg' | 'min' | 'max')[];
  transformations: string[];
}

export const DATA_SOURCES: Record<string, DataSourceDefinition> = {
  tasks: {
    key: 'tasks',
    label: 'Tâches',
    description: 'Toutes les tâches (en cours, terminées, planifiées)',
    icon: 'CheckSquare',
    dateField: 'createdAt',
    metrics: [
      { key: 'count', label: 'Nombre de tâches', field: 'id', type: 'quantitative', unit: 'tâches', aggregations: ['count'], description: 'Comptage des tâches' },
      { key: 'points', label: 'Points gagnés', field: 'points', type: 'quantitative', unit: 'pts', aggregations: ['sum', 'avg', 'min', 'max'], description: 'Points (coins/tickets)' },
      { key: 'xp', label: 'XP gagné', field: 'xp', type: 'quantitative', unit: 'XP', aggregations: ['sum', 'avg', 'min', 'max'], description: 'Points d\'expérience' },
      { key: 'timerElapsedSeconds', label: 'Temps passé', field: 'timerElapsedSeconds', type: 'quantitative', unit: 'sec', aggregations: ['sum', 'avg', 'min', 'max'], description: 'Durée du timer' },
      { key: 'timerElapsedMinutes', label: 'Temps passé (min)', field: 'timerElapsedSeconds', type: 'quantitative', unit: 'min', aggregations: ['sum', 'avg'], description: 'Durée en minutes (÷60)' },
      { key: 'timerElapsedHours', label: 'Temps passé (h)', field: 'timerElapsedSeconds', type: 'quantitative', unit: 'h', aggregations: ['sum', 'avg'], description: 'Durée en heures (÷3600)' },
    ],
    filters: [
      { key: 'status', label: 'Statut', field: 'status', type: 'select', options: [
        { value: 'pending', label: 'En attente' },
        { value: 'scheduled', label: 'Planifié' },
        { value: 'completed', label: 'Terminé' }
      ]},
      { key: 'pointType', label: 'Type de points', field: 'pointType', type: 'select', options: [
        { value: 'coin', label: 'Coins' },
        { value: 'ticket', label: 'Tickets' }
      ]},
      { key: 'categoryId', label: 'Catégorie', field: 'categoryId', type: 'select', dynamicOptions: 'categories' },
      { key: 'subcategoryId', label: 'Sous-catégorie', field: 'subcategoryId', type: 'select', dynamicOptions: 'subcategories' },
      { key: 'dateRange', label: 'Période', field: 'createdAt', type: 'daterange' },
    ],
    categoryFields: [
      { key: 'status', label: 'Statut', field: 'status' },
      { key: 'pointType', label: 'Type de points', field: 'pointType' },
      { key: 'categoryId', label: 'Catégorie', field: 'categoryId', hierarchyLevel: 1 },
      { key: 'subcategoryId', label: 'Sous-catégorie', field: 'subcategoryId', hierarchyLevel: 2 },
    ],
    compatibleCharts: ['line', 'bar', 'area', 'pie', 'donut', 'scatter', 'treemap', 'sunburst', 'gauge', 'funnel', 'radar', 'heatmap', 'effectScatter', 'boxplot', 'parallel', 'pictorialBar', 'themeRiver', 'tree', 'sankey'],
    granularities: ['day', 'week', 'month', 'year'],
  },

  calendar_events: {
    key: 'calendar_events',
    label: 'Événements calendrier',
    description: 'Événements planifiés dans le calendrier',
    icon: 'Calendar',
    dateField: 'date',
    metrics: [
      { key: 'count', label: 'Nombre d\'événements', field: 'id', type: 'quantitative', unit: 'événements', aggregations: ['count'] },
      { key: 'points', label: 'Points', field: 'points', type: 'quantitative', unit: 'pts', aggregations: ['sum', 'avg'] },
      { key: 'xp', label: 'XP', field: 'xp', type: 'quantitative', unit: 'XP', aggregations: ['sum', 'avg'] },
      { key: 'timerElapsedSeconds', label: 'Temps passé', field: 'timerElapsedSeconds', type: 'quantitative', unit: 'sec', aggregations: ['sum', 'avg'] },
      { key: 'completedCount', label: 'Événements terminés', field: 'completed', type: 'quantitative', unit: 'événements', aggregations: ['count'] },
    ],
    filters: [
      { key: 'completed', label: 'Terminé', field: 'completed', type: 'boolean' },
      { key: 'pointType', label: 'Type de points', field: 'pointType', type: 'select', options: [
        { value: 'coin', label: 'Coins' },
        { value: 'ticket', label: 'Tickets' }
      ]},
      { key: 'categoryId', label: 'Catégorie', field: 'categoryId', type: 'select', dynamicOptions: 'categories' },
      { key: 'dateRange', label: 'Période', field: 'date', type: 'daterange' },
    ],
    categoryFields: [
      { key: 'completed', label: 'Statut', field: 'completed' },
      { key: 'pointType', label: 'Type de points', field: 'pointType' },
      { key: 'categoryId', label: 'Catégorie', field: 'categoryId', hierarchyLevel: 1 },
      { key: 'subcategoryId', label: 'Sous-catégorie', field: 'subcategoryId', hierarchyLevel: 2 },
    ],
    compatibleCharts: ['line', 'bar', 'area', 'pie', 'donut', 'treemap', 'sunburst', 'gauge', 'radar', 'heatmap', 'effectScatter', 'boxplot', 'themeRiver'],
    granularities: ['day', 'week', 'month'],
  },

  wallet_transactions: {
    key: 'wallet_transactions',
    label: 'Transactions Wallet',
    description: 'Historique des gains et dépenses (coins, tickets)',
    icon: 'Wallet',
    dateField: 'createdAt',
    metrics: [
      { key: 'amount', label: 'Montant', field: 'amount', type: 'quantitative', unit: 'pts', aggregations: ['sum', 'avg', 'min', 'max'] },
      { key: 'count', label: 'Nombre de transactions', field: 'id', type: 'quantitative', unit: 'transactions', aggregations: ['count'] },
      { key: 'earnedAmount', label: 'Gains totaux', field: 'amount', type: 'quantitative', unit: 'pts', aggregations: ['sum'], description: 'Filtré sur type=earn' },
      { key: 'spentAmount', label: 'Dépenses totales', field: 'amount', type: 'quantitative', unit: 'pts', aggregations: ['sum'], description: 'Filtré sur type=spend' },
    ],
    filters: [
      { key: 'type', label: 'Type', field: 'type', type: 'select', options: [
        { value: 'earn', label: 'Gain' },
        { value: 'spend', label: 'Dépense' }
      ]},
      { key: 'pointType', label: 'Type de points', field: 'pointType', type: 'select', options: [
        { value: 'coin', label: 'Coins' },
        { value: 'ticket', label: 'Tickets' }
      ]},
      { key: 'source', label: 'Source', field: 'source', type: 'select', options: [
        { value: 'task', label: 'Tâche' },
        { value: 'reward', label: 'Récompense' },
        { value: 'calendar', label: 'Calendrier' }
      ]},
      { key: 'dateRange', label: 'Période', field: 'createdAt', type: 'daterange' },
    ],
    categoryFields: [
      { key: 'type', label: 'Type (Gain/Dépense)', field: 'type' },
      { key: 'pointType', label: 'Type de points', field: 'pointType' },
      { key: 'source', label: 'Source', field: 'source' },
      { key: 'categoryId', label: 'Catégorie', field: 'categoryId', hierarchyLevel: 1 },
    ],
    compatibleCharts: ['line', 'bar', 'area', 'pie', 'donut', 'treemap', 'funnel', 'gauge', 'sankey', 'effectScatter', 'boxplot', 'candlestick', 'pictorialBar', 'themeRiver'],
    granularities: ['day', 'week', 'month', 'year'],
  },

  sleep_sessions: {
    key: 'sleep_sessions',
    label: 'Sessions de sommeil',
    description: 'Suivi du sommeil avec qualité et métriques',
    icon: 'Moon',
    dateField: 'sleepDate',
    metrics: [
      { key: 'count', label: 'Nombre de sessions', field: 'id', type: 'quantitative', unit: 'sessions', aggregations: ['count'] },
      { key: 'sleepQuality', label: 'Qualité du sommeil', field: 'sleepQuality', type: 'quantitative', unit: '/10', aggregations: ['avg', 'min', 'max'] },
      { key: 'wakeQuality', label: 'Qualité du réveil', field: 'wakeQuality', type: 'quantitative', unit: '/10', aggregations: ['avg', 'min', 'max'] },
      { key: 'dayEnergy', label: 'Énergie journée', field: 'dayEnergy', type: 'quantitative', unit: '/10', aggregations: ['avg', 'min', 'max'] },
      { key: 'timeToFallAsleep', label: 'Temps d\'endormissement', field: 'timeToFallAsleep', type: 'quantitative', unit: 'min', aggregations: ['avg', 'min', 'max'] },
      { key: 'timeToWakeUp', label: 'Temps de réveil', field: 'timeToWakeUp', type: 'quantitative', unit: 'min', aggregations: ['avg', 'min', 'max'] },
      { key: 'drowsinessLevel', label: 'Niveau de somnolence', field: 'drowsinessLevel', type: 'quantitative', unit: '/10', aggregations: ['avg', 'min', 'max'] },
      { key: 'points', label: 'Points', field: 'points', type: 'quantitative', unit: 'pts', aggregations: ['sum', 'avg'] },
      { key: 'xp', label: 'XP', field: 'xp', type: 'quantitative', unit: 'XP', aggregations: ['sum', 'avg'] },
    ],
    filters: [
      { key: 'pointType', label: 'Type de points', field: 'pointType', type: 'select', options: [
        { value: 'coin', label: 'Coins' },
        { value: 'ticket', label: 'Tickets' }
      ]},
      { key: 'dateRange', label: 'Période', field: 'sleepDate', type: 'daterange' },
      { key: 'qualityRange', label: 'Qualité min', field: 'sleepQuality', type: 'range' },
    ],
    categoryFields: [
      { key: 'pointType', label: 'Type de points', field: 'pointType' },
    ],
    compatibleCharts: ['line', 'bar', 'area', 'scatter', 'gauge', 'radar', 'heatmap', 'effectScatter', 'boxplot', 'parallel'],
    granularities: ['day', 'week', 'month', 'session'],
  },

  medications: {
    key: 'medications',
    label: 'Médicaments',
    description: 'Suivi des prises de médicaments',
    icon: 'Pill',
    dateField: 'medicationDate',
    metrics: [
      { key: 'count', label: 'Nombre de prises', field: 'id', type: 'quantitative', unit: 'prises', aggregations: ['count'] },
      { key: 'dose', label: 'Dosage', field: 'dose', type: 'qualitative', aggregations: ['count'], description: 'Grouper par dose' },
      { key: 'points', label: 'Points', field: 'points', type: 'quantitative', unit: 'pts', aggregations: ['sum', 'avg'] },
      { key: 'xp', label: 'XP', field: 'xp', type: 'quantitative', unit: 'XP', aggregations: ['sum', 'avg'] },
    ],
    filters: [
      { key: 'medicationTypeId', label: 'Type de médicament', field: 'medicationTypeId', type: 'select', dynamicOptions: 'medicationTypes' },
      { key: 'dose', label: 'Dosage', field: 'dose', type: 'select', dynamicOptions: 'doseOptions' },
      { key: 'pointType', label: 'Type de points', field: 'pointType', type: 'select', options: [
        { value: 'coin', label: 'Coins' },
        { value: 'ticket', label: 'Tickets' }
      ]},
      { key: 'dateRange', label: 'Période', field: 'medicationDate', type: 'daterange' },
    ],
    categoryFields: [
      { key: 'medicationTypeId', label: 'Type de médicament', field: 'medicationTypeId' },
      { key: 'dose', label: 'Dosage', field: 'dose' },
      { key: 'pointType', label: 'Type de points', field: 'pointType' },
    ],
    compatibleCharts: ['line', 'bar', 'pie', 'donut', 'scatter', 'gauge', 'radar', 'heatmap', 'boxplot', 'parallel'],
    granularities: ['day', 'week', 'month'],
  },

  debts: {
    key: 'debts',
    label: 'Dettes',
    description: 'Suivi des dettes (dues et prêtées)',
    icon: 'CreditCard',
    dateField: 'date',
    metrics: [
      { key: 'count', label: 'Nombre de dettes', field: 'id', type: 'quantitative', unit: 'dettes', aggregations: ['count'] },
      { key: 'amount', label: 'Montant total', field: 'amount', type: 'quantitative', unit: '€', aggregations: ['sum', 'avg', 'min', 'max'] },
      { key: 'totalPaid', label: 'Total remboursé', field: 'totalPaid', type: 'quantitative', unit: '€', aggregations: ['sum', 'avg'] },
    ],
    filters: [
      { key: 'type', label: 'Type', field: 'type', type: 'select', options: [
        { value: 'owed', label: 'Je dois' },
        { value: 'lent', label: 'On me doit' }
      ]},
      { key: 'status', label: 'Statut', field: 'status', type: 'select', options: [
        { value: 'pending', label: 'En cours' },
        { value: 'paid', label: 'Payé' }
      ]},
      { key: 'currency', label: 'Devise', field: 'currency', type: 'select', options: [
        { value: '€', label: 'Euro (€)' },
        { value: '$', label: 'Dollar ($)' }
      ]},
      { key: 'dateRange', label: 'Période', field: 'date', type: 'daterange' },
    ],
    categoryFields: [
      { key: 'type', label: 'Type (Due/Prêtée)', field: 'type' },
      { key: 'status', label: 'Statut', field: 'status' },
      { key: 'name', label: 'Personne', field: 'name' },
      { key: 'currency', label: 'Devise', field: 'currency' },
    ],
    compatibleCharts: ['bar', 'pie', 'donut', 'gauge', 'funnel', 'treemap', 'candlestick', 'boxplot', 'pictorialBar'],
    granularities: ['day', 'week', 'month', 'year'],
  },

  rewards: {
    key: 'rewards',
    label: 'Récompenses',
    description: 'Catalogue des récompenses disponibles',
    icon: 'Gift',
    dateField: 'createdAt',
    metrics: [
      { key: 'count', label: 'Nombre de récompenses', field: 'id', type: 'quantitative', unit: 'récompenses', aggregations: ['count'] },
      { key: 'cost', label: 'Coût', field: 'cost', type: 'quantitative', unit: 'pts', aggregations: ['sum', 'avg', 'min', 'max'] },
      { key: 'xp', label: 'XP', field: 'xp', type: 'quantitative', unit: 'XP', aggregations: ['sum', 'avg'] },
      { key: 'currentQuantity', label: 'Stock actuel', field: 'currentQuantity', type: 'quantitative', unit: 'unités', aggregations: ['sum'] },
      { key: 'progress', label: 'Progression', field: 'progress', type: 'quantitative', unit: '', aggregations: ['sum', 'avg'] },
      { key: 'progressionCurrent', label: 'Progression actuelle', field: 'progressionCurrent', type: 'quantitative', unit: '', aggregations: ['sum', 'avg'] },
    ],
    filters: [
      { key: 'isActive', label: 'Actif', field: 'isActive', type: 'boolean' },
      { key: 'pointType', label: 'Type de points', field: 'pointType', type: 'select', options: [
        { value: 'coin', label: 'Coins' },
        { value: 'ticket', label: 'Tickets' }
      ]},
      { key: 'isInfinite', label: 'Quantité infinie', field: 'isInfinite', type: 'boolean' },
    ],
    categoryFields: [
      { key: 'pointType', label: 'Type de points', field: 'pointType' },
      { key: 'isActive', label: 'Actif', field: 'isActive' },
      { key: 'isInfinite', label: 'Infini', field: 'isInfinite' },
    ],
    compatibleCharts: ['bar', 'pie', 'donut', 'treemap', 'gauge', 'radar', 'pictorialBar'],
    granularities: ['day', 'week', 'month'],
  },

  notes: {
    key: 'notes',
    label: 'Notes',
    description: 'Notes et documents',
    icon: 'FileText',
    dateField: 'createdAt',
    metrics: [
      { key: 'count', label: 'Nombre de notes', field: 'id', type: 'quantitative', unit: 'notes', aggregations: ['count'] },
      { key: 'timeSpent', label: 'Temps passé', field: 'timeSpent', type: 'quantitative', unit: 'sec', aggregations: ['sum', 'avg'] },
    ],
    filters: [
      { key: 'isFavorite', label: 'Favoris', field: 'isFavorite', type: 'boolean' },
      { key: 'categoryId', label: 'Catégorie', field: 'categoryId', type: 'select', dynamicOptions: 'categories' },
      { key: 'subcategoryId', label: 'Sous-catégorie', field: 'subcategoryId', type: 'select', dynamicOptions: 'subcategories' },
      { key: 'dateRange', label: 'Période', field: 'createdAt', type: 'daterange' },
    ],
    categoryFields: [
      { key: 'isFavorite', label: 'Favoris', field: 'isFavorite' },
      { key: 'categoryId', label: 'Catégorie', field: 'categoryId', hierarchyLevel: 1 },
      { key: 'subcategoryId', label: 'Sous-catégorie', field: 'subcategoryId', hierarchyLevel: 2 },
    ],
    compatibleCharts: ['bar', 'pie', 'donut', 'treemap', 'sunburst', 'radar', 'tree'],
    granularities: ['day', 'week', 'month'],
  },

  xp_stats: {
    key: 'xp_stats',
    label: 'Statistiques XP',
    description: 'Niveau et progression XP globale',
    icon: 'TrendingUp',
    dateField: 'updatedAt',
    metrics: [
      { key: 'totalXp', label: 'XP Total', field: 'totalXp', type: 'quantitative', unit: 'XP', aggregations: ['sum', 'max'] },
      { key: 'currentLevel', label: 'Niveau actuel', field: 'currentLevel', type: 'quantitative', unit: '', aggregations: ['max'] },
    ],
    filters: [],
    categoryFields: [
      { key: 'currentStageId', label: 'Stade évolution', field: 'currentStageId' },
    ],
    compatibleCharts: ['gauge', 'line', 'bar', 'radar', 'effectScatter', 'pictorialBar'],
    granularities: ['day', 'week', 'month'],
  },

  wheel_spins: {
    key: 'wheel_spins',
    label: 'Tours de roue',
    description: 'Historique des tours de roue et gains',
    icon: 'RotateCw',
    dateField: 'createdAt',
    metrics: [
      { key: 'count', label: 'Nombre de tours', field: 'id', type: 'quantitative', unit: 'tours', aggregations: ['count'] },
      { key: 'multiplier', label: 'Multiplicateur', field: 'multiplier', type: 'quantitative', unit: 'x', aggregations: ['sum', 'avg', 'max'] },
    ],
    filters: [
      { key: 'status', label: 'Statut', field: 'status', type: 'select', options: [
        { value: 'pending', label: 'En attente' },
        { value: 'stored', label: 'Stocké' },
        { value: 'consumed', label: 'Consommé' }
      ]},
      { key: 'outcomeRarity', label: 'Rareté', field: 'outcomeRarity', type: 'select', options: [
        { value: 'common', label: 'Commun' },
        { value: 'uncommon', label: 'Peu commun' },
        { value: 'rare', label: 'Rare' },
        { value: 'epic', label: 'Épique' },
        { value: 'legendary', label: 'Légendaire' }
      ]},
      { key: 'dateRange', label: 'Période', field: 'createdAt', type: 'daterange' },
    ],
    categoryFields: [
      { key: 'outcomeRarity', label: 'Rareté', field: 'outcomeRarity' },
      { key: 'status', label: 'Statut', field: 'status' },
      { key: 'outcomeLabel', label: 'Résultat', field: 'outcomeLabel' },
    ],
    compatibleCharts: ['bar', 'pie', 'donut', 'treemap', 'funnel', 'sankey', 'pictorialBar'],
    granularities: ['day', 'week', 'month'],
  },

  categories: {
    key: 'categories',
    label: 'Catégories',
    description: 'Catégories de tâches et notes',
    icon: 'Folder',
    dateField: '',
    metrics: [
      { key: 'count', label: 'Nombre de catégories', field: 'id', type: 'quantitative', unit: 'catégories', aggregations: ['count'] },
      { key: 'defaultXp', label: 'XP par défaut', field: 'defaultXp', type: 'quantitative', unit: 'XP', aggregations: ['avg', 'sum'] },
    ],
    filters: [],
    categoryFields: [
      { key: 'name', label: 'Nom', field: 'name' },
    ],
    compatibleCharts: ['bar', 'pie', 'donut', 'treemap', 'tree', 'graph', 'sunburst'],
    granularities: [],
  },

  active_rewards: {
    key: 'active_rewards',
    label: 'Récompenses actives',
    description: 'Récompenses de la roue actuellement actives',
    icon: 'Star',
    dateField: 'activatedAt',
    metrics: [
      { key: 'count', label: 'Nombre de récompenses actives', field: 'id', type: 'quantitative', unit: 'récompenses', aggregations: ['count'] },
      { key: 'displayPriority', label: 'Priorité affichage', field: 'displayPriority', type: 'quantitative', unit: '', aggregations: ['avg', 'max'] },
    ],
    filters: [
      { key: 'isExpired', label: 'Expiré', field: 'isExpired', type: 'boolean' },
      { key: 'dateRange', label: 'Période', field: 'activatedAt', type: 'daterange' },
    ],
    categoryFields: [
      { key: 'rewardLabel', label: 'Récompense', field: 'rewardLabel' },
      { key: 'isExpired', label: 'Expiré', field: 'isExpired' },
    ],
    compatibleCharts: ['bar', 'pie', 'donut', 'treemap', 'pictorialBar'],
    granularities: ['day', 'week', 'month'],
  },

  subcategories: {
    key: 'subcategories',
    label: 'Sous-catégories',
    description: 'Sous-catégories de tâches et notes',
    icon: 'FolderTree',
    dateField: 'createdAt',
    metrics: [
      { key: 'count', label: 'Nombre de sous-catégories', field: 'id', type: 'quantitative', unit: 'sous-catégories', aggregations: ['count'] },
      { key: 'defaultXp', label: 'XP par défaut', field: 'defaultXp', type: 'quantitative', unit: 'XP', aggregations: ['avg', 'sum'] },
    ],
    filters: [
      { key: 'categoryId', label: 'Catégorie parente', field: 'categoryId', type: 'select', dynamicOptions: 'categories' },
    ],
    categoryFields: [
      { key: 'name', label: 'Nom', field: 'name' },
      { key: 'categoryId', label: 'Catégorie parente', field: 'categoryId' },
    ],
    compatibleCharts: ['bar', 'pie', 'donut', 'treemap', 'sunburst', 'tree', 'graph'],
    granularities: ['day', 'week', 'month'],
  },
};

export const CHART_TYPES: Record<string, ChartTypeDefinition> = {
  line: {
    key: 'line',
    label: 'Ligne',
    category: 'trends',
    description: 'Évolution dans le temps, tendances',
    icon: 'TrendingUp',
    multiSeries: true,
    structure: 'Axe X = temps, Axe Y = métrique',
    requiredFields: ['x', 'y'],
    optionalFields: ['series', 'color'],
    compatibleDataSources: ['tasks', 'calendar_events', 'wallet_transactions', 'sleep_sessions', 'medications', 'xp_stats', 'notes'],
    aggregationSupport: ['sum', 'count', 'avg', 'min', 'max'],
    transformations: ['chronological_sort', 'cumulative', 'moving_average', 'normalization'],
  },

  bar: {
    key: 'bar',
    label: 'Barres',
    category: 'comparison',
    description: 'Comparaison entre catégories ou périodes',
    icon: 'BarChart2',
    multiSeries: true,
    structure: 'Axe X = groupes, Axe Y = valeur',
    requiredFields: ['x', 'y'],
    optionalFields: ['series', 'stack', 'color'],
    compatibleDataSources: ['tasks', 'calendar_events', 'wallet_transactions', 'sleep_sessions', 'medications', 'debts', 'rewards', 'notes', 'wheel_spins', 'categories'],
    aggregationSupport: ['sum', 'count', 'avg'],
    transformations: ['group_by', 'sort', 'ranking'],
  },

  area: {
    key: 'area',
    label: 'Aire',
    category: 'trends',
    description: 'Évolution avec volume cumulé',
    icon: 'Activity',
    multiSeries: true,
    structure: 'Axe X = temps, Axe Y = métrique (rempli)',
    requiredFields: ['x', 'y'],
    optionalFields: ['series', 'stack', 'color'],
    compatibleDataSources: ['tasks', 'calendar_events', 'wallet_transactions', 'sleep_sessions', 'medications', 'xp_stats'],
    aggregationSupport: ['sum', 'count', 'avg'],
    transformations: ['chronological_sort', 'cumulative', 'stacking'],
  },

  pie: {
    key: 'pie',
    label: 'Camembert',
    category: 'distribution',
    description: 'Répartition en pourcentages',
    icon: 'PieChart',
    multiSeries: false,
    structure: 'Label = catégorie, Valeur = total',
    requiredFields: ['name', 'value'],
    optionalFields: ['color'],
    compatibleDataSources: ['tasks', 'calendar_events', 'wallet_transactions', 'medications', 'debts', 'rewards', 'notes', 'wheel_spins', 'categories'],
    aggregationSupport: ['sum', 'count'],
    transformations: ['percentage', 'group_by'],
  },

  donut: {
    key: 'donut',
    label: 'Anneau',
    category: 'distribution',
    description: 'Répartition avec centre vide',
    icon: 'Circle',
    multiSeries: false,
    structure: 'Label = catégorie, Valeur = total',
    requiredFields: ['name', 'value'],
    optionalFields: ['color', 'innerRadius'],
    compatibleDataSources: ['tasks', 'calendar_events', 'wallet_transactions', 'medications', 'debts', 'rewards', 'notes', 'wheel_spins', 'categories'],
    aggregationSupport: ['sum', 'count'],
    transformations: ['percentage', 'group_by'],
  },

  scatter: {
    key: 'scatter',
    label: 'Nuage de points',
    category: 'correlation',
    description: 'Corrélation entre deux métriques',
    icon: 'Crosshair',
    multiSeries: true,
    structure: 'Axe X = métrique 1, Axe Y = métrique 2, Points = événements',
    requiredFields: ['x', 'y'],
    optionalFields: ['size', 'color', 'label'],
    compatibleDataSources: ['tasks', 'sleep_sessions', 'medications'],
    aggregationSupport: ['avg'],
    transformations: ['normalization', 'outlier_detection'],
  },

  treemap: {
    key: 'treemap',
    label: 'Treemap',
    category: 'hierarchy',
    description: 'Hiérarchie avec proportions',
    icon: 'LayoutGrid',
    multiSeries: true,
    structure: '{ name, value, children }',
    requiredFields: ['name', 'value'],
    optionalFields: ['children', 'color'],
    compatibleDataSources: ['tasks', 'wallet_transactions', 'debts', 'rewards', 'notes', 'wheel_spins', 'categories'],
    aggregationSupport: ['sum'],
    transformations: ['hierarchical_aggregation'],
  },

  sunburst: {
    key: 'sunburst',
    label: 'Sunburst',
    category: 'hierarchy',
    description: 'Hiérarchie en cercles concentriques',
    icon: 'Sun',
    multiSeries: true,
    structure: 'Couches = niveaux, Segments = catégories',
    requiredFields: ['name', 'value'],
    optionalFields: ['children', 'color'],
    compatibleDataSources: ['tasks', 'calendar_events', 'notes'],
    aggregationSupport: ['sum'],
    transformations: ['multi_level_aggregation'],
  },

  gauge: {
    key: 'gauge',
    label: 'Jauge',
    category: 'kpi',
    description: 'Indicateur de progression ou objectif',
    icon: 'Gauge',
    multiSeries: false,
    structure: '{ value, min, max }',
    requiredFields: ['value'],
    optionalFields: ['min', 'max', 'label', 'color'],
    compatibleDataSources: ['tasks', 'calendar_events', 'wallet_transactions', 'sleep_sessions', 'medications', 'debts', 'rewards', 'xp_stats'],
    aggregationSupport: ['sum', 'avg', 'max'],
    transformations: ['normalization_0_100'],
  },

  funnel: {
    key: 'funnel',
    label: 'Entonnoir',
    category: 'kpi',
    description: 'Processus séquentiel avec taux de conversion',
    icon: 'Filter',
    multiSeries: false,
    structure: '{ step, value }',
    requiredFields: ['name', 'value'],
    optionalFields: ['color'],
    compatibleDataSources: ['tasks', 'wallet_transactions', 'debts', 'wheel_spins'],
    aggregationSupport: ['sum', 'count'],
    transformations: ['sequential_rates'],
  },

  radar: {
    key: 'radar',
    label: 'Radar',
    category: 'analysis',
    description: 'Comparaison multi-dimensionnelle en toile d\'araignée',
    icon: 'Radar',
    multiSeries: true,
    structure: '{ dimensions[], values[] }',
    requiredFields: ['name', 'value'],
    optionalFields: ['max', 'color', 'series'],
    compatibleDataSources: ['tasks', 'sleep_sessions', 'medications', 'rewards', 'xp_stats'],
    aggregationSupport: ['sum', 'avg', 'max'],
    transformations: ['normalize_dimensions', 'group_by'],
  },

  heatmap: {
    key: 'heatmap',
    label: 'Carte de chaleur',
    category: 'analysis',
    description: 'Densité de données sur grille 2D',
    icon: 'Grid',
    multiSeries: false,
    structure: '{ x, y, value }',
    requiredFields: ['x', 'y', 'value'],
    optionalFields: ['color', 'min', 'max'],
    compatibleDataSources: ['tasks', 'calendar_events', 'sleep_sessions', 'medications'],
    aggregationSupport: ['count', 'sum', 'avg'],
    transformations: ['time_grid', 'category_grid'],
  },

  effectScatter: {
    key: 'effectScatter',
    label: 'Points animés',
    category: 'trends',
    description: 'Nuage de points avec effets visuels animés',
    icon: 'Sparkles',
    multiSeries: true,
    structure: 'Axe X, Axe Y, Taille = valeur',
    requiredFields: ['x', 'y'],
    optionalFields: ['size', 'color', 'effectType'],
    compatibleDataSources: ['tasks', 'sleep_sessions', 'wallet_transactions', 'xp_stats'],
    aggregationSupport: ['sum', 'avg'],
    transformations: ['normalization', 'ripple_effect'],
  },

  boxplot: {
    key: 'boxplot',
    label: 'Boîte à moustaches',
    category: 'analysis',
    description: 'Distribution statistique avec quartiles et outliers',
    icon: 'AlignVerticalDistributeCenter',
    multiSeries: true,
    structure: '{ min, q1, median, q3, max, outliers[] }',
    requiredFields: ['category', 'values'],
    optionalFields: ['outliers', 'color'],
    compatibleDataSources: ['tasks', 'sleep_sessions', 'wallet_transactions', 'medications'],
    aggregationSupport: ['avg', 'min', 'max'],
    transformations: ['quartile_calc', 'outlier_detection'],
  },

  candlestick: {
    key: 'candlestick',
    label: 'Chandelier',
    category: 'financial',
    description: 'Graphique financier avec ouverture/fermeture/min/max',
    icon: 'CandlestickChart',
    multiSeries: false,
    structure: '{ date, open, close, high, low }',
    requiredFields: ['date', 'open', 'close', 'high', 'low'],
    optionalFields: ['volume', 'color'],
    compatibleDataSources: ['wallet_transactions', 'debts'],
    aggregationSupport: ['sum', 'avg'],
    transformations: ['ohlc_aggregation', 'time_bucket'],
  },

  parallel: {
    key: 'parallel',
    label: 'Coordonnées parallèles',
    category: 'analysis',
    description: 'Visualisation multi-variables en axes parallèles',
    icon: 'AlignVerticalJustifyCenter',
    multiSeries: true,
    structure: '{ dimensions[], values[][] }',
    requiredFields: ['dimensions', 'values'],
    optionalFields: ['color', 'lineStyle'],
    compatibleDataSources: ['tasks', 'sleep_sessions', 'medications'],
    aggregationSupport: ['avg'],
    transformations: ['normalize_axes', 'filter_range'],
  },

  sankey: {
    key: 'sankey',
    label: 'Sankey',
    category: 'network',
    description: 'Flux et transferts entre nœuds',
    icon: 'GitPullRequest',
    multiSeries: false,
    structure: '{ nodes[], links[source, target, value] }',
    requiredFields: ['source', 'target', 'value'],
    optionalFields: ['nodeColor', 'linkColor'],
    compatibleDataSources: ['wallet_transactions', 'tasks', 'wheel_spins'],
    aggregationSupport: ['sum', 'count'],
    transformations: ['flow_aggregation', 'node_extraction'],
  },

  graph: {
    key: 'graph',
    label: 'Graphe de relations',
    category: 'network',
    description: 'Réseau de nœuds et connexions',
    icon: 'Share2',
    multiSeries: false,
    structure: '{ nodes[], edges[] }',
    requiredFields: ['nodes', 'edges'],
    optionalFields: ['nodeSize', 'edgeWidth', 'layout'],
    compatibleDataSources: ['tasks', 'categories', 'subcategories'],
    aggregationSupport: ['count'],
    transformations: ['force_layout', 'circular_layout'],
  },

  pictorialBar: {
    key: 'pictorialBar',
    label: 'Barres pictographiques',
    category: 'comparison',
    description: 'Barres avec symboles visuels représentatifs',
    icon: 'ImageIcon',
    multiSeries: true,
    structure: 'Axe X = catégorie, Axe Y = valeur, Symbol',
    requiredFields: ['x', 'y'],
    optionalFields: ['symbol', 'symbolSize', 'color'],
    compatibleDataSources: ['tasks', 'rewards', 'wallet_transactions', 'xp_stats'],
    aggregationSupport: ['sum', 'count', 'avg'],
    transformations: ['group_by', 'sort'],
  },

  themeRiver: {
    key: 'themeRiver',
    label: 'Rivière thématique',
    category: 'trends',
    description: 'Flux temporel multi-séries empilées',
    icon: 'Waves',
    multiSeries: true,
    structure: '{ date, theme, value }',
    requiredFields: ['date', 'theme', 'value'],
    optionalFields: ['color'],
    compatibleDataSources: ['tasks', 'wallet_transactions', 'calendar_events'],
    aggregationSupport: ['sum', 'count'],
    transformations: ['time_bucket', 'stack_themes'],
  },

  tree: {
    key: 'tree',
    label: 'Arborescence',
    category: 'hierarchy',
    description: 'Structure hiérarchique en arbre',
    icon: 'GitBranch',
    multiSeries: false,
    structure: '{ name, children[] }',
    requiredFields: ['name'],
    optionalFields: ['value', 'children', 'collapsed'],
    compatibleDataSources: ['categories', 'subcategories', 'tasks'],
    aggregationSupport: ['count', 'sum'],
    transformations: ['hierarchical_build', 'depth_limit'],
  },
};

export const CHART_CATEGORIES = {
  trends: { label: 'Tendances', description: 'Évolution dans le temps', icon: 'TrendingUp' },
  distribution: { label: 'Distribution', description: 'Répartition et proportions', icon: 'PieChart' },
  comparison: { label: 'Comparaison', description: 'Comparer des valeurs', icon: 'BarChart2' },
  hierarchy: { label: 'Hiérarchie', description: 'Structures imbriquées', icon: 'GitBranch' },
  kpi: { label: 'KPI', description: 'Indicateurs clés', icon: 'Target' },
  correlation: { label: 'Corrélation', description: 'Relations entre métriques', icon: 'Crosshair' },
  analysis: { label: 'Analyse', description: 'Analyse statistique et multi-dimensionnelle', icon: 'BarChart' },
  network: { label: 'Réseau', description: 'Relations et flux entre entités', icon: 'Share2' },
  financial: { label: 'Financier', description: 'Graphiques de données financières', icon: 'TrendingUp' },
};

export const AGGREGATION_LABELS: Record<string, string> = {
  sum: 'Somme',
  count: 'Comptage',
  avg: 'Moyenne',
  min: 'Minimum',
  max: 'Maximum',
  median: 'Médiane',
};

export const GRANULARITY_LABELS: Record<string, string> = {
  hour: 'Par heure',
  day: 'Par jour',
  week: 'Par semaine',
  month: 'Par mois',
  year: 'Par année',
  session: 'Par session',
};

export function getCompatibleChartTypes(dataSourceKey: string): ChartTypeDefinition[] {
  const dataSource = DATA_SOURCES[dataSourceKey];
  if (!dataSource) return [];
  
  return dataSource.compatibleCharts
    .map(chartKey => CHART_TYPES[chartKey])
    .filter(Boolean);
}

export function getCompatibleDataSources(chartTypeKey: string): DataSourceDefinition[] {
  const chartType = CHART_TYPES[chartTypeKey];
  if (!chartType) return [];
  
  return chartType.compatibleDataSources
    .map(sourceKey => DATA_SOURCES[sourceKey])
    .filter(Boolean);
}

export function getMetricsForDataSource(dataSourceKey: string): MetricDefinition[] {
  const dataSource = DATA_SOURCES[dataSourceKey];
  return dataSource?.metrics || [];
}

export function getCategoryFieldsForDataSource(dataSourceKey: string): CategoryFieldDefinition[] {
  const dataSource = DATA_SOURCES[dataSourceKey];
  return dataSource?.categoryFields || [];
}

export function getFiltersForDataSource(dataSourceKey: string): FilterDefinition[] {
  const dataSource = DATA_SOURCES[dataSourceKey];
  return dataSource?.filters || [];
}

export function buildChartPreset(
  dataSourceKey: string,
  chartTypeKey: string,
  metricKey: string,
  categoryFieldKey?: string,
  aggregation: string = 'sum'
): any {
  const dataSource = DATA_SOURCES[dataSourceKey];
  const chartType = CHART_TYPES[chartTypeKey];
  const metric = dataSource?.metrics.find(m => m.key === metricKey);
  const categoryField = categoryFieldKey 
    ? dataSource?.categoryFields.find(c => c.key === categoryFieldKey)
    : null;
  
  if (!dataSource || !chartType || !metric) return null;
  
  return {
    dataSource: dataSourceKey,
    chartType: chartTypeKey,
    metric: {
      field: metric.field,
      label: metric.label,
      unit: metric.unit,
      aggregation,
    },
    groupBy: categoryField ? categoryField.field : null,
    dateField: dataSource.dateField,
  };
}
