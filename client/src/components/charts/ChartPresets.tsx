import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  TrendingUp, 
  BarChart2, 
  PieChart, 
  Activity,
  Wallet,
  Moon,
  Pill,
  Gift,
  Target,
  Zap
} from "lucide-react";

export interface ChartPreset {
  id: string;
  name: string;
  description: string;
  category: 'productivity' | 'finance' | 'health' | 'gamification';
  icon: React.ReactNode;
  config: {
    chartType: string;
    dataSource: string;
    xAxisType: 'time' | 'category';
    timeInterval?: string;
    categoryField?: string;
    aggregationType: string;
    measureField?: string;
    filters?: Record<string, any>;
    chartOptions?: Record<string, any>;
  };
}

export const CHART_PRESETS: ChartPreset[] = [
  // Productivite
  {
    id: 'tasks-per-week',
    name: 'Taches par semaine',
    description: 'Evolution du nombre de taches completees',
    category: 'productivity',
    icon: <TrendingUp className="w-5 h-5" />,
    config: {
      chartType: 'line',
      dataSource: 'tasks',
      xAxisType: 'time',
      timeInterval: 'week',
      aggregationType: 'count',
      filters: { status: 'completed' },
      chartOptions: { smooth: true, yAxisLabel: 'Taches', yAxisUnit: 'taches' }
    }
  },
  {
    id: 'xp-accumulated',
    name: 'XP accumule',
    description: 'Progression de l\'XP dans le temps',
    category: 'productivity',
    icon: <Zap className="w-5 h-5" />,
    config: {
      chartType: 'area',
      dataSource: 'tasks',
      xAxisType: 'time',
      timeInterval: 'day',
      aggregationType: 'sum',
      measureField: 'xp',
      filters: { status: 'completed' },
      chartOptions: { smooth: true, yAxisLabel: 'XP', yAxisUnit: 'XP' }
    }
  },
  {
    id: 'time-per-category',
    name: 'Temps par categorie',
    description: 'Repartition du temps passe par categorie',
    category: 'productivity',
    icon: <BarChart2 className="w-5 h-5" />,
    config: {
      chartType: 'bar',
      dataSource: 'tasks',
      xAxisType: 'category',
      categoryField: 'categoryId',
      aggregationType: 'sum',
      measureField: 'timerElapsedSeconds',
      chartOptions: { yAxisLabel: 'Temps', yAxisUnit: 'sec' }
    }
  },
  {
    id: 'tasks-status-distribution',
    name: 'Repartition des statuts',
    description: 'Taches par statut (en cours, completees, etc.)',
    category: 'productivity',
    icon: <PieChart className="w-5 h-5" />,
    config: {
      chartType: 'pie',
      dataSource: 'tasks',
      xAxisType: 'category',
      categoryField: 'status',
      aggregationType: 'count',
      chartOptions: { showPercentage: true }
    }
  },
  {
    id: 'daily-xp-goal',
    name: 'Objectif XP journalier',
    description: 'Progression vers l\'objectif XP',
    category: 'productivity',
    icon: <Target className="w-5 h-5" />,
    config: {
      chartType: 'gauge',
      dataSource: 'tasks',
      xAxisType: 'category',
      aggregationType: 'sum',
      measureField: 'xp',
      filters: { status: 'completed' },
      chartOptions: { min: 0, max: 100, unit: 'XP' }
    }
  },

  // Finances
  {
    id: 'coins-tickets-evolution',
    name: 'Evolution coins/tickets',
    description: 'Balance des points dans le temps',
    category: 'finance',
    icon: <Wallet className="w-5 h-5" />,
    config: {
      chartType: 'line',
      dataSource: 'wallet_transactions',
      xAxisType: 'time',
      timeInterval: 'week',
      aggregationType: 'sum',
      measureField: 'amount',
      chartOptions: { smooth: true, yAxisLabel: 'Montant', yAxisUnit: 'pts' }
    }
  },
  {
    id: 'earnings-vs-spending',
    name: 'Gains vs Depenses',
    description: 'Comparaison mensuelle des flux',
    category: 'finance',
    icon: <BarChart2 className="w-5 h-5" />,
    config: {
      chartType: 'bar',
      dataSource: 'wallet_transactions',
      xAxisType: 'category',
      categoryField: 'type',
      aggregationType: 'sum',
      measureField: 'amount',
      chartOptions: { yAxisLabel: 'Montant', yAxisUnit: 'pts' }
    }
  },
  {
    id: 'income-sources',
    name: 'Sources de revenus',
    description: 'D\'ou viennent vos points',
    category: 'finance',
    icon: <PieChart className="w-5 h-5" />,
    config: {
      chartType: 'donut',
      dataSource: 'wallet_transactions',
      xAxisType: 'category',
      categoryField: 'source',
      aggregationType: 'sum',
      measureField: 'amount',
      filters: { type: 'earn' },
      chartOptions: { showPercentage: true }
    }
  },

  // Sante
  {
    id: 'sleep-quality-trend',
    name: 'Qualite du sommeil',
    description: 'Evolution de la qualite de sommeil',
    category: 'health',
    icon: <Moon className="w-5 h-5" />,
    config: {
      chartType: 'line',
      dataSource: 'sleep_sessions',
      xAxisType: 'time',
      timeInterval: 'day',
      aggregationType: 'avg',
      measureField: 'sleepQuality',
      chartOptions: { smooth: true, yAxisLabel: 'Qualite', yAxisUnit: '/10' }
    }
  },
  {
    id: 'sleep-vs-energy',
    name: 'Sommeil vs Energie',
    description: 'Correlation entre qualite sommeil et energie',
    category: 'health',
    icon: <Activity className="w-5 h-5" />,
    config: {
      chartType: 'line',
      dataSource: 'sleep_sessions',
      xAxisType: 'time',
      timeInterval: 'day',
      aggregationType: 'avg',
      measureField: 'dayEnergy',
      chartOptions: { 
        smooth: true, 
        yAxisLabel: 'Energie journee',
        yAxisUnit: '/10'
      }
    }
  },
  {
    id: 'medication-intake',
    name: 'Prises de medicaments',
    description: 'Frequence des prises par semaine',
    category: 'health',
    icon: <Pill className="w-5 h-5" />,
    config: {
      chartType: 'bar',
      dataSource: 'medications',
      xAxisType: 'time',
      timeInterval: 'week',
      aggregationType: 'count',
      chartOptions: { yAxisLabel: 'Prises', yAxisUnit: 'prises' }
    }
  },
  {
    id: 'medication-by-type',
    name: 'Medicaments par type',
    description: 'Repartition des prises par medicament',
    category: 'health',
    icon: <PieChart className="w-5 h-5" />,
    config: {
      chartType: 'pie',
      dataSource: 'medications',
      xAxisType: 'category',
      categoryField: 'medicationTypeId',
      aggregationType: 'count',
      chartOptions: { showPercentage: true }
    }
  },

  // Gamification
  {
    id: 'level-progression',
    name: 'Progression de niveau',
    description: 'Evolution de votre niveau dans le temps',
    category: 'gamification',
    icon: <TrendingUp className="w-5 h-5" />,
    config: {
      chartType: 'area',
      dataSource: 'xp_stats',
      xAxisType: 'time',
      timeInterval: 'week',
      aggregationType: 'max',
      measureField: 'currentLevel',
      chartOptions: { smooth: true, yAxisLabel: 'Niveau' }
    }
  },
  {
    id: 'rewards-by-cost',
    name: 'Recompenses par cout',
    description: 'Vue hierarchique des recompenses',
    category: 'gamification',
    icon: <Gift className="w-5 h-5" />,
    config: {
      chartType: 'pie',
      dataSource: 'rewards',
      xAxisType: 'category',
      categoryField: 'pointType',
      aggregationType: 'sum',
      measureField: 'cost',
      chartOptions: { showPercentage: true }
    }
  },
];

export const PRESET_CATEGORIES = {
  productivity: { label: 'Productivite', icon: <Target className="w-4 h-4" />, color: 'bg-blue-500' },
  finance: { label: 'Finances', icon: <Wallet className="w-4 h-4" />, color: 'bg-green-500' },
  health: { label: 'Sante', icon: <Activity className="w-4 h-4" />, color: 'bg-purple-500' },
  gamification: { label: 'Gamification', icon: <Zap className="w-4 h-4" />, color: 'bg-orange-500' },
};

interface ChartPresetsProps {
  onSelectPreset: (preset: ChartPreset) => void;
  selectedPresetId?: string;
}

export default function ChartPresets({ onSelectPreset, selectedPresetId }: ChartPresetsProps) {
  const groupedPresets = CHART_PRESETS.reduce((acc, preset) => {
    if (!acc[preset.category]) acc[preset.category] = [];
    acc[preset.category].push(preset);
    return acc;
  }, {} as Record<string, ChartPreset[]>);

  return (
    <div className="space-y-6">
      {Object.entries(groupedPresets).map(([category, presets]) => {
        const categoryInfo = PRESET_CATEGORIES[category as keyof typeof PRESET_CATEGORIES];
        
        return (
          <div key={category}>
            <div className="flex items-center gap-2 mb-3">
              <div className={`p-1.5 rounded ${categoryInfo.color} text-white`}>
                {categoryInfo.icon}
              </div>
              <h3 className="font-medium">{categoryInfo.label}</h3>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {presets.map((preset) => (
                <Card
                  key={preset.id}
                  className={`cursor-pointer transition-all hover:border-primary hover:shadow-md ${
                    selectedPresetId === preset.id 
                      ? 'border-primary bg-primary/5 ring-2 ring-primary/20' 
                      : ''
                  }`}
                  onClick={() => onSelectPreset(preset)}
                >
                  <CardHeader className="p-3">
                    <div className="flex items-start gap-2">
                      <div className="p-2 rounded-lg bg-muted">
                        {preset.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-sm truncate">{preset.name}</CardTitle>
                        <CardDescription className="text-xs line-clamp-2">
                          {preset.description}
                        </CardDescription>
                      </div>
                    </div>
                    <Badge variant="outline" className="mt-2 text-xs w-fit">
                      {preset.config.chartType}
                    </Badge>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
