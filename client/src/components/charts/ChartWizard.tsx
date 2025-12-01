import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { ArrowLeft, ArrowRight, Check, Loader2, Plus, X } from "lucide-react";
import DynamicChart from "./DynamicChart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface ChartWizardProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  chartId?: string | null;
  onSuccess?: () => void;
}

// Configuration d'une série de données (multi-sources)
interface SeriesConfig {
  id: string;
  dataSource: string;
  metric: string;
  aggregation: string;
  xAxisField: string;
  filters: Record<string, any>;
}

// Types de graphiques groupés par catégorie
const CHART_CATEGORIES = {
  trends: {
    label: "Tendances",
    charts: [
      { value: "line", label: "Ligne", description: "Evolution dans le temps", icon: "LineChart" },
      { value: "bar", label: "Barres", description: "Comparaison de valeurs", icon: "BarChart" },
      { value: "area", label: "Aire", description: "Tendances et volumes", icon: "AreaChart" },
      { value: "effectScatter", label: "Points animés", description: "Nuage de points avec effets", icon: "Sparkles" },
      { value: "themeRiver", label: "Rivière", description: "Flux temporel empilé", icon: "Waves" },
    ]
  },
  distribution: {
    label: "Répartition",
    charts: [
      { value: "pie", label: "Camembert", description: "Répartition en pourcentages", icon: "PieChart" },
      { value: "donut", label: "Anneau", description: "Comme camembert avec centre vide", icon: "Donut" },
      { value: "treemap", label: "Treemap", description: "Hiérarchie en rectangles", icon: "LayoutGrid" },
      { value: "sunburst", label: "Sunburst", description: "Hiérarchie en cercles", icon: "Sun" },
      { value: "tree", label: "Arborescence", description: "Structure en arbre", icon: "GitBranch" },
    ]
  },
  analysis: {
    label: "Analyse",
    charts: [
      { value: "scatter", label: "Nuage de points", description: "Correlations entre 2 valeurs", icon: "Circle" },
      { value: "radar", label: "Radar", description: "Comparaison multi-axes", icon: "Radar" },
      { value: "heatmap", label: "Carte de chaleur", description: "Densité sur grille 2D", icon: "Grid" },
      { value: "boxplot", label: "Boîte moustaches", description: "Distribution statistique", icon: "AlignVerticalDistributeCenter" },
      { value: "parallel", label: "Parallèle", description: "Multi-variables", icon: "AlignVerticalJustifyCenter" },
    ]
  },
  kpi: {
    label: "Indicateurs",
    charts: [
      { value: "gauge", label: "Jauge", description: "Indicateur de progression", icon: "Gauge" },
      { value: "funnel", label: "Entonnoir", description: "Etapes d'un processus", icon: "Filter" },
      { value: "pictorialBar", label: "Pictogrammes", description: "Barres avec symboles", icon: "ImageIcon" },
    ]
  },
  network: {
    label: "Réseau",
    charts: [
      { value: "sankey", label: "Sankey", description: "Flux entre nœuds", icon: "GitPullRequest" },
      { value: "graph", label: "Graphe", description: "Réseau de relations", icon: "Share2" },
    ]
  },
  financial: {
    label: "Financier",
    charts: [
      { value: "candlestick", label: "Chandelier", description: "OHLC financier", icon: "CandlestickChart" },
    ]
  }
};

// Flatten pour l'accès facile
const ALL_CHART_TYPES = Object.values(CHART_CATEGORIES).flatMap(c => c.charts);

// Sources de données
const DATA_SOURCES = [
  { value: "tasks", label: "Taches", description: "To-do et taches completees" },
  { value: "calendar_events", label: "Evenements", description: "Evenements du calendrier" },
  { value: "medications", label: "Medicaments", description: "Prises de medicaments" },
  { value: "sleep_sessions", label: "Sommeil", description: "Sessions de sommeil" },
  { value: "debts", label: "Dettes", description: "Dettes et prets" },
  { value: "wallet_transactions", label: "Transactions", description: "Historique portefeuille" },
  { value: "notes", label: "Notes", description: "Vos notes" },
  { value: "rewards", label: "Recompenses", description: "Recompenses disponibles" },
  { value: "xp_stats", label: "Stats XP", description: "Statistiques d'experience" },
  { value: "categories", label: "Categories", description: "Categories configurees" },
];

// Champs mesurables par source
const MEASURABLE_FIELDS: Record<string, { value: string; label: string }[]> = {
  tasks: [
    { value: "xp", label: "Points XP" },
    { value: "points", label: "Points (tickets/coins)" },
    { value: "timerElapsedSeconds", label: "Temps passe (chrono)" },
  ],
  calendar_events: [
    { value: "xp", label: "Points XP" },
    { value: "points", label: "Points (tickets/coins)" },
    { value: "timerElapsedSeconds", label: "Temps passe (chrono)" },
  ],
  medications: [
    { value: "xp", label: "Points XP" },
    { value: "points", label: "Points" },
    { value: "dose", label: "Dose" },
  ],
  sleep_sessions: [
    { value: "xp", label: "Points XP" },
    { value: "points", label: "Points" },
    { value: "sleepQuality", label: "Qualite sommeil" },
    { value: "wakeQuality", label: "Qualite reveil" },
    { value: "dayEnergy", label: "Energie journee" },
  ],
  debts: [
    { value: "amount", label: "Montant" },
    { value: "totalPaid", label: "Total paye" },
  ],
  wallet_transactions: [
    { value: "amount", label: "Montant" },
  ],
  notes: [
    { value: "timeSpent", label: "Temps passe" },
  ],
  rewards: [
    { value: "cost", label: "Cout" },
    { value: "xp", label: "Points XP" },
  ],
  xp_stats: [
    { value: "totalXp", label: "XP Total" },
    { value: "currentLevel", label: "Niveau actuel" },
  ],
  categories: [
    { value: "defaultXp", label: "XP par defaut" },
  ],
};

// Champs categoriels pour groupement
const CATEGORICAL_FIELDS: Record<string, { value: string; label: string }[]> = {
  tasks: [
    { value: "status", label: "Par statut" },
    { value: "pointType", label: "Par type de point" },
    { value: "categoryId", label: "Par categorie" },
  ],
  calendar_events: [
    { value: "pointType", label: "Par type de point" },
    { value: "categoryId", label: "Par categorie" },
    { value: "completed", label: "Par etat (complete/non)" },
  ],
  medications: [
    { value: "medicationTypeId", label: "Par type de medicament" },
    { value: "pointType", label: "Par type de point" },
  ],
  debts: [
    { value: "type", label: "Par type (du/prete)" },
    { value: "status", label: "Par statut" },
    { value: "currency", label: "Par devise" },
  ],
  wallet_transactions: [
    { value: "type", label: "Par type (gain/depense)" },
    { value: "pointType", label: "Par type de point" },
    { value: "source", label: "Par source" },
  ],
  sleep_sessions: [
    { value: "sleepQuality", label: "Par qualite sommeil" },
    { value: "wakeQuality", label: "Par qualite reveil" },
  ],
  notes: [
    { value: "categoryId", label: "Par categorie" },
  ],
  rewards: [
    { value: "pointType", label: "Par type de point" },
    { value: "type", label: "Par type" },
  ],
};

// Champs de date
const DATE_FIELDS: Record<string, string> = {
  tasks: "createdAt",
  calendar_events: "date",
  medications: "medicationDate",
  sleep_sessions: "sleepDate",
  debts: "date",
  wallet_transactions: "createdAt",
  notes: "createdAt",
  rewards: "createdAt",
};

// Options specifiques par type de graphique
interface ChartSpecificOptions {
  // Line/Bar/Area
  orientation?: "vertical" | "horizontal";
  stacked?: boolean;
  smooth?: boolean;
  showValues?: boolean;
  rotateLabels?: number;
  color?: string;
  yAxisLabel?: string;
  yAxisUnit?: string;
  timeInterval?: string;
  // Pie/Donut
  showLabels?: boolean;
  showPercentage?: boolean;
  showLegend?: boolean;
  // Gauge
  min?: number;
  max?: number;
  unit?: string;
  // Radar
  shape?: "polygon" | "circle";
  fillArea?: boolean;
  // Heatmap
  colors?: string[];
  // Funnel
  sort?: "descending" | "ascending" | "none";
  // Treemap/Sunburst
  showBreadcrumb?: boolean;
  // Scatter
  symbolSize?: number;
  xAxisLabel?: string;
}

const DEFAULT_COLORS = [
  "#5470c6", "#91cc75", "#fac858", "#ee6666", "#73c0de",
  "#3ba272", "#fc8452", "#9a60b4", "#ea7ccc", "#48b8d0"
];

export default function ChartWizard({ open, onOpenChange, chartId, onSuccess }: ChartWizardProps) {
  const [step, setStep] = useState(1);
  const { toast } = useToast();

  // Step 1: Basic info
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [chartType, setChartType] = useState<string>("line");
  const [isVisible, setIsVisible] = useState(true);

  // Step 2: Data configuration
  const [dataSource, setDataSource] = useState<string>("tasks");
  const [categoryField, setCategoryField] = useState<string>("");
  const [aggregationType, setAggregationType] = useState<string>("count");
  const [measureField, setMeasureField] = useState<string>("");
  const [xAxisField, setXAxisField] = useState<string>("");
  const [scatterXField, setScatterXField] = useState<string>("");
  const [scatterYField, setScatterYField] = useState<string>("");
  const [filters, setFilters] = useState<any>({});
  
  // Variables internes (non affichées dans l'UI)
  const xAxisType = "category";
  const timeInterval = "week";

  // Multi-series support (pour graphiques linéaires)
  const [series, setSeries] = useState<SeriesConfig[]>([
    { id: '1', dataSource: "tasks", metric: "", aggregation: "count", xAxisField: "", filters: {} }
  ]);

  // Gestion des séries multiples
  const addSeries = () => {
    const newId = String(series.length + 1);
    setSeries(prev => [...prev, { 
      id: newId, 
      dataSource: "tasks", 
      metric: "", 
      aggregation: "count",
      xAxisField: "",
      filters: {}
    }]);
  };

  const removeSeries = (id: string) => {
    if (series.length > 1) {
      setSeries(prev => prev.filter(s => s.id !== id));
    }
  };

  const updateSeries = (id: string, updates: Partial<SeriesConfig>) => {
    setSeries(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
  };

  // Sync première série avec les états legacy (rétrocompatibilité)
  useEffect(() => {
    if (series.length > 0) {
      const firstSeries = series[0];
      const updates: Partial<SeriesConfig> = {};
      if (firstSeries.dataSource !== dataSource) updates.dataSource = dataSource;
      if (firstSeries.aggregation !== aggregationType) updates.aggregation = aggregationType;
      if (firstSeries.metric !== measureField) updates.metric = measureField;
      if (firstSeries.xAxisField !== xAxisField) updates.xAxisField = xAxisField;
      if (JSON.stringify(firstSeries.filters) !== JSON.stringify(filters)) updates.filters = filters;
      if (Object.keys(updates).length > 0) {
        updateSeries('1', updates);
      }
    }
  }, [dataSource, aggregationType, measureField, xAxisField, filters]);

  // Détermine si le type de graphique supporte multi-séries
  const supportsMultiSeries = ["line", "bar", "area"].includes(chartType);

  // Step 3: Chart-specific options
  const [chartOptions, setChartOptions] = useState<ChartSpecificOptions>({
    orientation: "vertical",
    stacked: false,
    smooth: true,
    showValues: false,
    rotateLabels: 0,
    color: DEFAULT_COLORS[0],
    yAxisLabel: "",
    yAxisUnit: "",
    timeInterval: "week",
    showLabels: true,
    showPercentage: true,
    showLegend: true,
    min: 0,
    max: 100,
    unit: "",
    shape: "polygon",
    fillArea: true,
    sort: "descending",
    showBreadcrumb: true,
    symbolSize: 10,
    xAxisLabel: "",
  });

  // Preview
  const [previewData, setPreviewData] = useState<any>(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  // Load categories for filters
  const { data: categories } = useQuery<{ id: number; name: string }[]>({
    queryKey: ["/api/categories"],
    enabled: open && ["tasks", "calendar_events", "notes"].includes(dataSource),
  });

  const { data: medicationTypes } = useQuery<{ id: number; name: string }[]>({
    queryKey: ["/api/medication-types"],
    enabled: open && dataSource === "medications",
  });

  // Reset when data source changes
  useEffect(() => {
    setCategoryField("");
    setMeasureField("");
    setScatterXField("");
    setScatterYField("");
    setFilters({});
  }, [dataSource]);

  // Determine what config is needed based on chart type
  const getChartTypeCategory = () => {
    if (["line", "bar", "area", "effectScatter", "themeRiver"].includes(chartType)) return "trends";
    if (["pie", "donut", "treemap", "sunburst", "tree"].includes(chartType)) return "distribution";
    if (["scatter", "heatmap", "radar", "boxplot", "parallel"].includes(chartType)) return "analysis";
    if (["gauge", "funnel", "pictorialBar"].includes(chartType)) return "kpi";
    if (["sankey", "graph"].includes(chartType)) return "network";
    if (["candlestick"].includes(chartType)) return "financial";
    return "trends";
  };

  const needsAxisConfig = ["line", "bar", "area", "pictorialBar", "themeRiver"].includes(chartType);
  const needsCategoryField = ["pie", "donut", "treemap", "sunburst", "funnel", "radar", "tree", "boxplot"].includes(chartType);
  const needsScatterFields = ["scatter", "effectScatter"].includes(chartType);
  const needsHeatmapConfig = chartType === "heatmap";
  const needsNetworkConfig = ["sankey", "graph"].includes(chartType);
  const needsParallelConfig = chartType === "parallel";
  const needsCandlestickConfig = chartType === "candlestick";
  const needsBoxplotConfig = chartType === "boxplot";
  const needsTreeConfig = chartType === "tree";

  // Validation
  const canGoNext = () => {
    if (step === 1) return name.trim() !== "" && chartType !== "";
    if (step === 2) {
      if (!dataSource) return false;
      if (needsAxisConfig) {
        // Line/Bar/Area: requires aggregationType, and xAxisField for scatter-like behavior
        return aggregationType !== "";
      }
      if (needsCategoryField) return categoryField !== "" && aggregationType !== "";
      if (needsScatterFields) return scatterXField !== "" && scatterYField !== "";
      if (chartType === "gauge") return aggregationType !== "";
      if (needsNetworkConfig) return categoryField !== "" && aggregationType !== "";
      if (needsParallelConfig) return true;
      if (needsCandlestickConfig) return true;
      if (needsBoxplotConfig) return categoryField !== "" && measureField !== "";
      if (needsTreeConfig) return categoryField !== "";
      return true;
    }
    return true;
  };

  // Navigation
  const handleNext = () => {
    if (canGoNext() && step < 3) {
      setStep(step + 1);
    } else if (step === 3) {
      handlePreview();
    }
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  // Generate config
  const generateChartConfig = () => {
    const transformPipeline: any[] = [];
    const fieldMappings: any[] = [];
    const dateField = DATE_FIELDS[dataSource] || "createdAt";

    const getAggregationSpec = () => {
      if (measureField) return `${aggregationType}:${measureField}`;
      if (aggregationType === "count") return "count:id";
      const firstField = MEASURABLE_FIELDS[dataSource]?.[0]?.value || "id";
      return `${aggregationType}:${firstField}`;
    };

    // Build transforms based on chart type
    if (needsAxisConfig) {
      // Line/Bar/Area: group by xAxisField, aggregate by measureField or count
      const xBinding = xAxisField || MEASURABLE_FIELDS[dataSource]?.[0]?.value || "id";
      
      // Add groupBy transform to aggregate data
      transformPipeline.push({
        op: "groupBy",
        by: [xBinding],
        aggregations: { value: getAggregationSpec() },
      });
      
      fieldMappings.push(
        { parameter: "xField", bindingExpression: xBinding, sourceKey: "ds-1" },
        { parameter: "yField", bindingExpression: "value", sourceKey: "ds-1" }
      );
    } else if (["pie", "donut", "treemap", "sunburst", "funnel", "tree"].includes(chartType)) {
      transformPipeline.push({
        op: "groupBy",
        by: [categoryField],
        aggregations: { value: getAggregationSpec() },
      });
      fieldMappings.push(
        { parameter: "nameField", bindingExpression: categoryField, sourceKey: "ds-1" },
        { parameter: "valueField", bindingExpression: "value", sourceKey: "ds-1" }
      );
    } else if (chartType === "gauge") {
      transformPipeline.push({
        op: "groupBy",
        by: [],
        aggregations: { value: getAggregationSpec() },
      });
      fieldMappings.push({ parameter: "valueField", bindingExpression: "value", sourceKey: "ds-1" });
    } else if (["scatter", "effectScatter"].includes(chartType)) {
      fieldMappings.push(
        { parameter: "xField", bindingExpression: scatterXField, sourceKey: "ds-1" },
        { parameter: "yField", bindingExpression: scatterYField, sourceKey: "ds-1" }
      );
    } else if (chartType === "radar") {
      transformPipeline.push({
        op: "groupBy",
        by: [categoryField],
        aggregations: { value: getAggregationSpec() },
      });
      fieldMappings.push(
        { parameter: "nameField", bindingExpression: categoryField, sourceKey: "ds-1" },
        { parameter: "valueField", bindingExpression: "value", sourceKey: "ds-1" }
      );
    } else if (chartType === "boxplot") {
      fieldMappings.push(
        { parameter: "xField", bindingExpression: categoryField, sourceKey: "ds-1" },
        { parameter: "yField", bindingExpression: measureField, sourceKey: "ds-1" }
      );
    } else if (chartType === "heatmap") {
      fieldMappings.push(
        { parameter: "xField", bindingExpression: "dayOfWeek", sourceKey: "ds-1" },
        { parameter: "yField", bindingExpression: "hourOfDay", sourceKey: "ds-1" },
        { parameter: "valueField", bindingExpression: "count", sourceKey: "ds-1" }
      );
    } else if (["sankey", "graph"].includes(chartType)) {
      transformPipeline.push({
        op: "groupBy",
        by: ["source", "target"],
        aggregations: { value: getAggregationSpec() },
      });
      fieldMappings.push(
        { parameter: "source", bindingExpression: "source", sourceKey: "ds-1" },
        { parameter: "target", bindingExpression: "target", sourceKey: "ds-1" },
        { parameter: "valueField", bindingExpression: "value", sourceKey: "ds-1" }
      );
    } else if (chartType === "parallel") {
      fieldMappings.push(
        { parameter: "dimensions", bindingExpression: "*", sourceKey: "ds-1" }
      );
    } else if (chartType === "candlestick") {
      transformPipeline.push({ op: "bucket", field: dateField, interval: timeInterval });
      fieldMappings.push(
        { parameter: "xField", bindingExpression: "bucket", sourceKey: "ds-1" },
        { parameter: "open", bindingExpression: "open", sourceKey: "ds-1" },
        { parameter: "close", bindingExpression: "close", sourceKey: "ds-1" },
        { parameter: "high", bindingExpression: "high", sourceKey: "ds-1" },
        { parameter: "low", bindingExpression: "low", sourceKey: "ds-1" }
      );
    } else if (chartType === "tree") {
      transformPipeline.push({
        op: "groupBy",
        by: [categoryField],
        aggregations: { value: getAggregationSpec() },
      });
      fieldMappings.push(
        { parameter: "nameField", bindingExpression: categoryField, sourceKey: "ds-1" },
        { parameter: "valueField", bindingExpression: "value", sourceKey: "ds-1" }
      );
    }

    const chartKey = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .substring(0, 50) || `chart-${Date.now()}`;

    const echartsConfigWithOptions = {
      ...chartOptions,
    };

    // Support multi-séries pour Line/Bar/Area
    if (supportsMultiSeries && series.length > 1) {
      const multiDataSources = series.map((s, idx) => {
        const xBinding = s.xAxisField || MEASURABLE_FIELDS[s.dataSource]?.[0]?.value || "id";
        const seriesAggSpec = s.metric 
          ? `${s.aggregation}:${s.metric}` 
          : s.aggregation === "count" 
            ? "count:id" 
            : `${s.aggregation}:${MEASURABLE_FIELDS[s.dataSource]?.[0]?.value || "id"}`;
        
        // Build transform pipeline with groupBy for aggregation
        const seriesTransform: any[] = [{
          op: "groupBy",
          by: [xBinding],
          aggregations: { value: seriesAggSpec },
        }];

        return {
          sourceType: s.dataSource,
          sourceKey: `ds-${idx + 1}`,
          queryParams: s.filters,
          transformPipeline: seriesTransform,
          seriesLabel: `${DATA_SOURCES.find(d => d.value === s.dataSource)?.label || s.dataSource} - ${s.metric || 'count'}`,
        };
      });

      const multiFieldMappings = series.flatMap((s, idx) => {
        const sourceKey = `ds-${idx + 1}`;
        const xBinding = s.xAxisField || MEASURABLE_FIELDS[s.dataSource]?.[0]?.value || "id";
        return [
          { parameter: "xField", bindingExpression: xBinding, sourceKey },
          { parameter: "yField", bindingExpression: "value", sourceKey },
        ];
      });

      return {
        key: chartKey,
        name,
        description,
        chartType,
        isVisible,
        layout: { showGrid: true, showLegend: true, width: "100%" },
        echartsConfig: echartsConfigWithOptions,
        dataSources: multiDataSources,
        fieldMappings: multiFieldMappings,
      };
    }

    // Comportement par défaut (single-series)
    return {
      key: chartKey,
      name,
      description,
      chartType,
      isVisible,
      layout: { showGrid: true, showLegend: chartOptions.showLegend, width: "100%" },
      echartsConfig: echartsConfigWithOptions,
      dataSources: [{
        sourceType: dataSource,
        sourceKey: "ds-1",
        queryParams: filters,
        transformPipeline,
      }],
      fieldMappings,
    };
  };

  // Preview
  const handlePreview = async () => {
    setPreviewLoading(true);
    try {
      const config = generateChartConfig();
      const res = await fetch("/api/charts/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      if (!res.ok) throw new Error("Preview failed");
      const data = await res.json();
      setPreviewData(data);
    } catch (error) {
      toast({ title: "Erreur", description: "Impossible de generer l'apercu", variant: "destructive" });
    } finally {
      setPreviewLoading(false);
    }
  };

  // Create chart
  const createMutation = useMutation({
    mutationFn: async (config: any) => {
      const res = await fetch("/api/charts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      if (!res.ok) throw new Error("Creation failed");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/charts"] });
      toast({ title: "Succes", description: "Graphique cree" });
      onOpenChange(false);
      onSuccess?.();
    },
    onError: () => {
      toast({ title: "Erreur", description: "Impossible de creer le graphique", variant: "destructive" });
    },
  });

  const handleCreate = () => createMutation.mutate(generateChartConfig());

  // Reset on close
  useEffect(() => {
    if (!open) {
      setStep(1);
      setName("");
      setDescription("");
      setChartType("line");
      setIsVisible(true);
      setDataSource("tasks");
      setCategoryField("");
      setAggregationType("count");
      setMeasureField("");
      setXAxisField("");
      setScatterXField("");
      setScatterYField("");
      setFilters({});
      setPreviewData(null);
      setSeries([{ id: '1', dataSource: "tasks", metric: "", aggregation: "count", xAxisField: "", filters: {} }]);
      setChartOptions({
        orientation: "vertical",
        stacked: false,
        smooth: true,
        showValues: false,
        rotateLabels: 0,
        color: DEFAULT_COLORS[0],
        yAxisLabel: "",
        yAxisUnit: "",
        timeInterval: "week",
        showLabels: true,
        showPercentage: true,
        showLegend: true,
        min: 0,
        max: 100,
        unit: "",
        shape: "polygon",
        fillArea: true,
        sort: "descending",
        showBreadcrumb: true,
        symbolSize: 10,
        xAxisLabel: "",
      });
    }
  }, [open]);

  const updateOption = (key: keyof ChartSpecificOptions, value: any) => {
    setChartOptions(prev => ({ ...prev, [key]: value }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {step === 1 && "Type de graphique"}
            {step === 2 && "Configuration des donnees"}
            {step === 3 && "Options d'affichage"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Progress indicator */}
          <div className="flex items-center justify-center gap-2">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                  s === step ? "bg-primary text-primary-foreground" : 
                  s < step ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"
                }`}>
                  {s < step ? <Check className="w-4 h-4" /> : s}
                </div>
                {s < 3 && <div className={`w-12 h-1 mx-1 rounded ${s < step ? "bg-primary/50" : "bg-muted"}`} />}
              </div>
            ))}
          </div>

          {/* Step 1: Chart Type Selection */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <Label htmlFor="name">Nom du graphique *</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: Taches completees par semaine"
                  />
                </div>
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Input
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Description optionnelle"
                  />
                </div>
              </div>

              <Tabs defaultValue="trends" className="w-full">
                <TabsList className="grid w-full grid-cols-3 md:grid-cols-6">
                  {Object.entries(CHART_CATEGORIES).map(([key, cat]) => (
                    <TabsTrigger key={key} value={key} className="text-xs md:text-sm">{cat.label}</TabsTrigger>
                  ))}
                </TabsList>
                {Object.entries(CHART_CATEGORIES).map(([key, cat]) => (
                  <TabsContent key={key} value={key} className="mt-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {cat.charts.map((type) => (
                        <Card
                          key={type.value}
                          className={`cursor-pointer transition-all hover:border-primary ${
                            chartType === type.value ? "border-primary bg-primary/5 ring-2 ring-primary/20" : ""
                          }`}
                          onClick={() => setChartType(type.value)}
                        >
                          <CardHeader className="p-4 text-center">
                            <div className="w-12 h-12 mx-auto mb-2 rounded-lg bg-muted flex items-center justify-center">
                              <ChartIcon type={type.value} />
                            </div>
                            <CardTitle className="text-sm">{type.label}</CardTitle>
                            <CardDescription className="text-xs">{type.description}</CardDescription>
                          </CardHeader>
                        </Card>
                      ))}
                    </div>
                  </TabsContent>
                ))}
              </Tabs>

              <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                <Label htmlFor="visible">Visible sur le dashboard</Label>
                <Switch id="visible" checked={isVisible} onCheckedChange={setIsVisible} />
              </div>
            </div>
          )}

          {/* Step 2: Data Configuration */}
          {step === 2 && (
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-4">
                <div>
                  <Label>Source de donnees *</Label>
                  <Select value={dataSource} onValueChange={setDataSource}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {DATA_SOURCES.map((src) => (
                        <SelectItem key={src.value} value={src.value}>
                          <div className="flex flex-col">
                            <span>{src.label}</span>
                            <span className="text-xs text-muted-foreground">{src.description}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Bouton ajouter série (Line/Bar/Area only) */}
                {supportsMultiSeries && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={addSeries}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Ajouter une source
                  </Button>
                )}

                {/* Category field for distribution charts */}
                {needsCategoryField && !needsAxisConfig && (
                  <div>
                    <Label>Regrouper par *</Label>
                    <Select value={categoryField} onValueChange={setCategoryField}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choisir un champ" />
                      </SelectTrigger>
                      <SelectContent>
                        {(CATEGORICAL_FIELDS[dataSource] || []).map((f) => (
                          <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {/* Scatter fields */}
                {needsScatterFields && (
                  <div className="space-y-4">
                    <div>
                      <Label>Champ X (horizontal) *</Label>
                      <Select value={scatterXField} onValueChange={setScatterXField}>
                        <SelectTrigger>
                          <SelectValue placeholder="Choisir" />
                        </SelectTrigger>
                        <SelectContent>
                          {(MEASURABLE_FIELDS[dataSource] || []).map((f) => (
                            <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Champ Y (vertical) *</Label>
                      <Select value={scatterYField} onValueChange={setScatterYField}>
                        <SelectTrigger>
                          <SelectValue placeholder="Choisir" />
                        </SelectTrigger>
                        <SelectContent>
                          {(MEASURABLE_FIELDS[dataSource] || []).map((f) => (
                            <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                {/* Aggregation config */}
                {!needsScatterFields && (
                  <>
                    <div>
                      <Label>Type de mesure</Label>
                      <Select value={aggregationType} onValueChange={setAggregationType}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="count">Afficher les elements</SelectItem>
                          <SelectItem value="sum">Additionner</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {aggregationType !== "count" && (
                      <div>
                        <Label>Axe Y</Label>
                        <Select value={measureField} onValueChange={setMeasureField}>
                          <SelectTrigger>
                            <SelectValue placeholder="Choisir un champ" />
                          </SelectTrigger>
                          <SelectContent>
                            {(MEASURABLE_FIELDS[dataSource] || []).map((f) => (
                              <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}

                    <div>
                      <Label>Axe X (double)</Label>
                      <Select value={xAxisField} onValueChange={setXAxisField}>
                        <SelectTrigger>
                          <SelectValue placeholder="Choisir un champ" />
                        </SelectTrigger>
                        <SelectContent>
                          {(MEASURABLE_FIELDS[dataSource] || []).map((f) => (
                            <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </>
                )}

                {/* Filters pour la source principale */}
                <div className="space-y-3">
                  <Label>Filtres - {DATA_SOURCES.find(d => d.value === dataSource)?.label || dataSource}</Label>
                  
                  {(dataSource === "tasks" || dataSource === "calendar_events") && (
                    <Select 
                      value={filters.status || "all"} 
                      onValueChange={(v) => setFilters({...filters, status: v === "all" ? undefined : v})}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Filtrer par statut" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Tous les statuts</SelectItem>
                        <SelectItem value="completed">Completes</SelectItem>
                        <SelectItem value="pending">En attente</SelectItem>
                      </SelectContent>
                    </Select>
                  )}

                  {categories && Array.isArray(categories) && (dataSource === "tasks" || dataSource === "calendar_events" || dataSource === "notes") && (
                    <Select 
                      value={filters.categoryId?.toString() || "all"} 
                      onValueChange={(v) => setFilters({...filters, categoryId: v === "all" ? undefined : parseInt(v)})}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Filtrer par categorie" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Toutes les categories</SelectItem>
                        {categories.map((cat: { id: number; name: string }) => (
                          <SelectItem key={cat.id} value={cat.id.toString()}>{cat.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}

                  {dataSource === "wallet_transactions" && (
                    <Select 
                      value={filters.transactionType || "all"} 
                      onValueChange={(v) => setFilters({...filters, transactionType: v === "all" ? undefined : v})}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Filtrer par type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Tous les types</SelectItem>
                        <SelectItem value="earning">Gains</SelectItem>
                        <SelectItem value="spending">Depenses</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                </div>

                {/* Filtres pour les sources additionnelles (générés dynamiquement) */}
                {supportsMultiSeries && series.slice(1).map((s, idx) => (
                  <div key={s.id} className="space-y-3 p-3 border rounded-lg bg-muted/30">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-medium">Serie {idx + 2} - {DATA_SOURCES.find(d => d.value === s.dataSource)?.label || s.dataSource}</Label>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 w-6 p-0"
                        onClick={() => removeSeries(s.id)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                    
                    {/* Source de données */}
                    <Select 
                      value={s.dataSource} 
                      onValueChange={(v) => updateSeries(s.id, { dataSource: v, metric: "", xAxisField: "", filters: {} })}
                    >
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue placeholder="Source" />
                      </SelectTrigger>
                      <SelectContent>
                        {DATA_SOURCES.map((src) => (
                          <SelectItem key={src.value} value={src.value}>{src.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    {/* Type de mesure */}
                    <Select 
                      value={s.aggregation} 
                      onValueChange={(v) => updateSeries(s.id, { aggregation: v })}
                    >
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="count">Afficher les elements</SelectItem>
                        <SelectItem value="sum">Additionner</SelectItem>
                      </SelectContent>
                    </Select>

                    {/* Axe Y (si sum) */}
                    {s.aggregation !== "count" && (
                      <Select 
                        value={s.metric} 
                        onValueChange={(v) => updateSeries(s.id, { metric: v })}
                      >
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue placeholder="Axe Y" />
                        </SelectTrigger>
                        <SelectContent>
                          {(MEASURABLE_FIELDS[s.dataSource] || []).map((f) => (
                            <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}

                    {/* Axe X (double) */}
                    <Select 
                      value={s.xAxisField} 
                      onValueChange={(v) => updateSeries(s.id, { xAxisField: v })}
                    >
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue placeholder="Axe X (double)" />
                      </SelectTrigger>
                      <SelectContent>
                        {(MEASURABLE_FIELDS[s.dataSource] || []).map((f) => (
                          <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    {/* Filtres dynamiques pour cette série */}
                    {(s.dataSource === "tasks" || s.dataSource === "calendar_events") && (
                      <Select 
                        value={s.filters.status || "all"} 
                        onValueChange={(v) => updateSeries(s.id, { filters: {...s.filters, status: v === "all" ? undefined : v} })}
                      >
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue placeholder="Filtrer par statut" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Tous les statuts</SelectItem>
                          <SelectItem value="completed">Completes</SelectItem>
                          <SelectItem value="pending">En attente</SelectItem>
                        </SelectContent>
                      </Select>
                    )}

                    {categories && Array.isArray(categories) && (s.dataSource === "tasks" || s.dataSource === "calendar_events" || s.dataSource === "notes") && (
                      <Select 
                        value={s.filters.categoryId?.toString() || "all"} 
                        onValueChange={(v) => updateSeries(s.id, { filters: {...s.filters, categoryId: v === "all" ? undefined : parseInt(v)} })}
                      >
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue placeholder="Filtrer par categorie" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Toutes les categories</SelectItem>
                          {categories.map((cat: { id: number; name: string }) => (
                            <SelectItem key={cat.id} value={cat.id.toString()}>{cat.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}

                    {s.dataSource === "wallet_transactions" && (
                      <Select 
                        value={s.filters.transactionType || "all"} 
                        onValueChange={(v) => updateSeries(s.id, { filters: {...s.filters, transactionType: v === "all" ? undefined : v} })}
                      >
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue placeholder="Filtrer par type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Tous les types</SelectItem>
                          <SelectItem value="earning">Gains</SelectItem>
                          <SelectItem value="spending">Depenses</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Chart-specific options */}
          {step === 3 && (
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-4">
                <h3 className="font-medium">Options d'affichage</h3>

                {/* Line/Bar/Area options */}
                {["line", "bar", "area"].includes(chartType) && (
                  <>
                    {chartType === "bar" && (
                      <div>
                        <Label>Orientation</Label>
                        <RadioGroup 
                          value={chartOptions.orientation} 
                          onValueChange={(v) => updateOption("orientation", v)} 
                          className="flex gap-4 mt-2"
                        >
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="vertical" id="vertical" />
                            <Label htmlFor="vertical">Vertical</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="horizontal" id="horizontal" />
                            <Label htmlFor="horizontal">Horizontal</Label>
                          </div>
                        </RadioGroup>
                      </div>
                    )}

                    {chartType === "line" && (
                      <div className="flex items-center justify-between">
                        <Label>Courbe lissee</Label>
                        <Switch 
                          checked={chartOptions.smooth} 
                          onCheckedChange={(v) => updateOption("smooth", v)} 
                        />
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <Label>Afficher les valeurs</Label>
                      <Switch 
                        checked={chartOptions.showValues} 
                        onCheckedChange={(v) => updateOption("showValues", v)} 
                      />
                    </div>

                    <div>
                      <Label>Rotation des labels ({chartOptions.rotateLabels}deg)</Label>
                      <Slider
                        value={[chartOptions.rotateLabels || 0]}
                        onValueChange={([v]) => updateOption("rotateLabels", v)}
                        min={0}
                        max={90}
                        step={15}
                        className="mt-2"
                      />
                    </div>

                    <div>
                      <Label>Libelle axe vertical</Label>
                      <Input
                        value={chartOptions.yAxisLabel || ""}
                        onChange={(e) => updateOption("yAxisLabel", e.target.value)}
                        placeholder="Ex: Nombre de taches, XP gagne..."
                      />
                    </div>

                    <div>
                      <Label>Unite des valeurs</Label>
                      <Input
                        value={chartOptions.yAxisUnit || ""}
                        onChange={(e) => updateOption("yAxisUnit", e.target.value)}
                        placeholder="Ex: pts, h, EUR, taches..."
                      />
                    </div>
                  </>
                )}

                {/* Pie/Donut options */}
                {["pie", "donut"].includes(chartType) && (
                  <>
                    <div className="flex items-center justify-between">
                      <Label>Afficher les labels</Label>
                      <Switch 
                        checked={chartOptions.showLabels} 
                        onCheckedChange={(v) => updateOption("showLabels", v)} 
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label>Afficher les pourcentages</Label>
                      <Switch 
                        checked={chartOptions.showPercentage} 
                        onCheckedChange={(v) => updateOption("showPercentage", v)} 
                      />
                    </div>
                  </>
                )}

                {/* Gauge options */}
                {chartType === "gauge" && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Valeur minimum</Label>
                        <Input
                          type="number"
                          value={chartOptions.min}
                          onChange={(e) => updateOption("min", parseInt(e.target.value) || 0)}
                        />
                      </div>
                      <div>
                        <Label>Valeur maximum</Label>
                        <Input
                          type="number"
                          value={chartOptions.max}
                          onChange={(e) => updateOption("max", parseInt(e.target.value) || 100)}
                        />
                      </div>
                    </div>
                    <div>
                      <Label>Unite</Label>
                      <Input
                        value={chartOptions.unit}
                        onChange={(e) => updateOption("unit", e.target.value)}
                        placeholder="Ex: %, pts, h"
                      />
                    </div>
                  </>
                )}

                {/* Radar options */}
                {chartType === "radar" && (
                  <>
                    <div>
                      <Label>Forme</Label>
                      <RadioGroup 
                        value={chartOptions.shape} 
                        onValueChange={(v) => updateOption("shape", v)} 
                        className="flex gap-4 mt-2"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="polygon" id="polygon" />
                          <Label htmlFor="polygon">Polygone</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="circle" id="circle" />
                          <Label htmlFor="circle">Cercle</Label>
                        </div>
                      </RadioGroup>
                    </div>
                    <div className="flex items-center justify-between">
                      <Label>Remplir l'aire</Label>
                      <Switch 
                        checked={chartOptions.fillArea} 
                        onCheckedChange={(v) => updateOption("fillArea", v)} 
                      />
                    </div>
                  </>
                )}

                {/* Scatter options */}
                {chartType === "scatter" && (
                  <>
                    <div>
                      <Label>Taille des points ({chartOptions.symbolSize}px)</Label>
                      <Slider
                        value={[chartOptions.symbolSize || 10]}
                        onValueChange={([v]) => updateOption("symbolSize", v)}
                        min={5}
                        max={30}
                        step={1}
                        className="mt-2"
                      />
                    </div>
                    <div>
                      <Label>Label axe X</Label>
                      <Input
                        value={chartOptions.xAxisLabel}
                        onChange={(e) => updateOption("xAxisLabel", e.target.value)}
                        placeholder="Label horizontal"
                      />
                    </div>
                    <div>
                      <Label>Label axe Y</Label>
                      <Input
                        value={chartOptions.yAxisLabel}
                        onChange={(e) => updateOption("yAxisLabel", e.target.value)}
                        placeholder="Label vertical"
                      />
                    </div>
                  </>
                )}

                {/* Funnel options */}
                {chartType === "funnel" && (
                  <div>
                    <Label>Tri</Label>
                    <Select value={chartOptions.sort} onValueChange={(v) => updateOption("sort", v)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="descending">Decroissant</SelectItem>
                        <SelectItem value="ascending">Croissant</SelectItem>
                        <SelectItem value="none">Aucun</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {/* Treemap/Sunburst options */}
                {["treemap", "sunburst"].includes(chartType) && (
                  <div className="flex items-center justify-between">
                    <Label>Afficher le fil d'Ariane</Label>
                    <Switch 
                      checked={chartOptions.showBreadcrumb} 
                      onCheckedChange={(v) => updateOption("showBreadcrumb", v)} 
                    />
                  </div>
                )}

                {/* Common options */}
                <div className="flex items-center justify-between">
                  <Label>Afficher la legende</Label>
                  <Switch 
                    checked={chartOptions.showLegend} 
                    onCheckedChange={(v) => updateOption("showLegend", v)} 
                  />
                </div>

                <div>
                  <Label>Couleur principale</Label>
                  <div className="flex gap-2 mt-2 flex-wrap">
                    {DEFAULT_COLORS.map((color) => (
                      <button
                        key={color}
                        className={`w-8 h-8 rounded-full border-2 transition-all ${
                          chartOptions.color === color ? "border-foreground scale-110" : "border-transparent"
                        }`}
                        style={{ backgroundColor: color }}
                        onClick={() => updateOption("color", color)}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Preview */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium">Apercu</h3>
                  <Button variant="outline" size="sm" onClick={handlePreview} disabled={previewLoading}>
                    {previewLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                    Actualiser
                  </Button>
                </div>
                {previewData ? (
                  <DynamicChart 
                    previewData={{
                      config: { ...generateChartConfig(), echartsConfig: chartOptions },
                      dataset: previewData.dataset || []
                    }}
                    className="min-h-[300px]"
                  />
                ) : (
                  <Card className="h-[300px] flex items-center justify-center">
                    <p className="text-muted-foreground text-sm">
                      {previewLoading ? "Chargement..." : "Cliquez sur 'Actualiser' pour voir l'apercu"}
                    </p>
                  </Card>
                )}
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="flex justify-between sm:justify-between">
          <Button variant="outline" onClick={handleBack} disabled={step === 1}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Retour
          </Button>
          <div className="flex gap-2">
            {step < 3 ? (
              <Button onClick={handleNext} disabled={!canGoNext()}>
                Suivant
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button onClick={handleCreate} disabled={createMutation.isPending}>
                {createMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                Creer le graphique
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Chart icon component
function ChartIcon({ type }: { type: string }) {
  const iconClass = "w-6 h-6 text-muted-foreground";
  
  switch (type) {
    case "line":
      return (
        <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 17l6-6 4 4 8-8" />
          <polyline points="17 5 22 5 22 10" />
        </svg>
      );
    case "bar":
      return (
        <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="10" width="4" height="11" />
          <rect x="10" y="6" width="4" height="15" />
          <rect x="17" y="3" width="4" height="18" />
        </svg>
      );
    case "area":
      return (
        <svg className={iconClass} viewBox="0 0 24 24" fill="currentColor" opacity="0.3">
          <path d="M3 21V10l5 5 5-7 8 5v8H3z" />
          <path d="M3 17l5-5 5 7 8-5" stroke="currentColor" fill="none" strokeWidth="2" />
        </svg>
      );
    case "pie":
      return (
        <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 3v9l6.5 6.5" />
        </svg>
      );
    case "donut":
      return (
        <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="4" />
        </svg>
      );
    case "scatter":
      return (
        <svg className={iconClass} viewBox="0 0 24 24" fill="currentColor">
          <circle cx="6" cy="18" r="2" />
          <circle cx="10" cy="12" r="2" />
          <circle cx="15" cy="15" r="2" />
          <circle cx="18" cy="8" r="2" />
          <circle cx="12" cy="6" r="2" />
        </svg>
      );
    case "gauge":
      return (
        <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18z" />
          <path d="M12 12l4-4" />
          <circle cx="12" cy="12" r="1" fill="currentColor" />
        </svg>
      );
    case "radar":
      return (
        <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polygon points="12,2 22,8.5 22,15.5 12,22 2,15.5 2,8.5" />
          <polygon points="12,6 18,10 18,14 12,18 6,14 6,10" opacity="0.5" />
        </svg>
      );
    case "heatmap":
      return (
        <svg className={iconClass} viewBox="0 0 24 24" fill="currentColor">
          <rect x="2" y="2" width="5" height="5" opacity="0.3" />
          <rect x="9" y="2" width="5" height="5" opacity="0.6" />
          <rect x="16" y="2" width="5" height="5" opacity="0.9" />
          <rect x="2" y="9" width="5" height="5" opacity="0.5" />
          <rect x="9" y="9" width="5" height="5" opacity="0.8" />
          <rect x="16" y="9" width="5" height="5" opacity="0.4" />
          <rect x="2" y="16" width="5" height="5" opacity="0.7" />
          <rect x="9" y="16" width="5" height="5" opacity="0.2" />
          <rect x="16" y="16" width="5" height="5" opacity="0.6" />
        </svg>
      );
    case "funnel":
      return (
        <svg className={iconClass} viewBox="0 0 24 24" fill="currentColor" opacity="0.6">
          <path d="M2 4h20l-4 5h-12l-4-5z" />
          <path d="M6 9h12l-2 5h-8l-2-5z" opacity="0.7" />
          <path d="M8 14h8l-2 5h-4l-2-5z" opacity="0.8" />
        </svg>
      );
    case "treemap":
      return (
        <svg className={iconClass} viewBox="0 0 24 24" fill="currentColor">
          <rect x="2" y="2" width="9" height="12" opacity="0.6" />
          <rect x="13" y="2" width="9" height="6" opacity="0.4" />
          <rect x="13" y="10" width="9" height="4" opacity="0.7" />
          <rect x="2" y="16" width="5" height="6" opacity="0.5" />
          <rect x="9" y="16" width="13" height="6" opacity="0.8" />
        </svg>
      );
    case "sunburst":
      return (
        <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="3" />
          <circle cx="12" cy="12" r="6" />
          <circle cx="12" cy="12" r="9" />
          <line x1="12" y1="3" x2="12" y2="6" />
          <line x1="12" y1="18" x2="12" y2="21" />
          <line x1="3" y1="12" x2="6" y2="12" />
          <line x1="18" y1="12" x2="21" y2="12" />
        </svg>
      );
    default:
      return null;
  }
}
