import { useState, useEffect, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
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
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Trash2 } from "lucide-react";
import DynamicChart from "./DynamicChart";

interface ChartAdminDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  chartId?: string | null;
  onSuccess?: () => void;
}

const CHART_TYPES = [
  { value: "bar", label: "Barre (Bar)" },
  { value: "line", label: "Ligne (Line)" },
  { value: "area", label: "Aire (Area)" },
  { value: "pie", label: "Camembert (Pie)" },
  { value: "scatter", label: "Nuage de points (Scatter)" },
  { value: "gauge", label: "Jauge (Gauge)" },
];

const DATA_SOURCES = [
  { value: "tasks", label: "Tâches" },
  { value: "categories", label: "Catégories" },
  { value: "xp_stats", label: "Statistiques XP" },
  { value: "sleep_sessions", label: "Sessions de sommeil" },
  { value: "medications", label: "Médicaments" },
  { value: "debts", label: "Dettes" },
  { value: "wallet_transactions", label: "Transactions portefeuille" },
  { value: "notes", label: "Notes" },
  { value: "rewards", label: "Récompenses" },
  { value: "calendar_events", label: "Événements calendrier" },
  { value: "custom", label: "Personnalisé (requête)" },
];

// Available fields for each data source type (aligned with actual database schema)
const AVAILABLE_FIELDS: Record<string, { value: string; label: string }[]> = {
  tasks: [
    { value: "id", label: "ID" },
    { value: "title", label: "Titre" },
    { value: "xp", label: "Points XP" },
    { value: "points", label: "Points (ticket/coin)" },
    { value: "pointType", label: "Type de point" },
    { value: "status", label: "Statut" },
    { value: "categoryId", label: "ID Catégorie" },
    { value: "subcategoryId", label: "ID Sous-catégorie" },
    { value: "timerStatus", label: "État du chrono" },
    { value: "timerElapsedSeconds", label: "Temps chrono (secondes)" },
    { value: "timerStartedAt", label: "Chrono démarré à" },
    { value: "createdAt", label: "Date de création" },
    { value: "completedAt", label: "Date de complétion" },
  ],
  categories: [
    { value: "id", label: "ID" },
    { value: "name", label: "Nom" },
    { value: "emoji", label: "Emoji" },
    { value: "imageUrl", label: "URL Image" },
    { value: "color", label: "Couleur" },
    { value: "defaultXp", label: "XP par défaut" },
  ],
  xp_stats: [
    { value: "id", label: "ID" },
    { value: "totalXp", label: "XP Total" },
    { value: "currentLevel", label: "Niveau actuel" },
    { value: "currentStageId", label: "ID Stade actuel" },
    { value: "updatedAt", label: "Dernière mise à jour" },
  ],
  sleep_sessions: [
    { value: "id", label: "ID" },
    { value: "sleepDate", label: "Date" },
    { value: "startTime", label: "Heure de coucher" },
    { value: "endTime", label: "Heure de réveil" },
    { value: "sleepQuality", label: "Qualité sommeil" },
    { value: "wakeQuality", label: "Qualité réveil" },
    { value: "dayEnergy", label: "Énergie journée" },
  ],
  medications: [
    { value: "id", label: "ID" },
    { value: "medicationDate", label: "Date" },
    { value: "medicationTypeId", label: "ID Type" },
    { value: "dose", label: "Dose" },
    { value: "notes", label: "Notes" },
    { value: "xp", label: "Points XP" },
    { value: "points", label: "Points" },
    { value: "createdAt", label: "Date de création" },
  ],
  debts: [
    { value: "id", label: "ID" },
    { value: "name", label: "Nom" },
    { value: "amount", label: "Montant" },
    { value: "totalPaid", label: "Total payé" },
    { value: "currency", label: "Devise" },
    { value: "type", label: "Type (owed/lent)" },
    { value: "status", label: "Statut" },
    { value: "date", label: "Date" },
  ],
  wallet_transactions: [
    { value: "id", label: "ID" },
    { value: "amount", label: "Montant" },
    { value: "type", label: "Type (earn/spend)" },
    { value: "pointType", label: "Type de point" },
    { value: "source", label: "Source" },
    { value: "createdAt", label: "Date" },
  ],
  notes: [
    { value: "id", label: "ID" },
    { value: "title", label: "Titre" },
    { value: "content", label: "Contenu" },
    { value: "categoryId", label: "ID Catégorie" },
    { value: "subcategoryId", label: "ID Sous-catégorie" },
    { value: "timeSpent", label: "Temps passé" },
    { value: "createdAt", label: "Date de création" },
    { value: "updatedAt", label: "Date de modification" },
  ],
  rewards: [
    { value: "id", label: "ID" },
    { value: "name", label: "Nom" },
    { value: "cost", label: "Coût" },
    { value: "pointType", label: "Type de point" },
    { value: "xp", label: "Points XP" },
    { value: "emoji", label: "Emoji" },
    { value: "imageUrl", label: "URL Image" },
  ],
  calendar_events: [
    { value: "id", label: "ID" },
    { value: "title", label: "Titre" },
    { value: "date", label: "Date" },
    { value: "time", label: "Heure" },
    { value: "xp", label: "Points XP" },
    { value: "points", label: "Points" },
    { value: "pointType", label: "Type de point" },
    { value: "completed", label: "Complété" },
    { value: "categoryId", label: "ID Catégorie" },
    { value: "subcategoryId", label: "ID Sous-catégorie" },
    { value: "timerStatus", label: "État du chrono" },
    { value: "timerElapsedSeconds", label: "Temps chrono (secondes)" },
    { value: "timerStartedAt", label: "Chrono démarré à" },
    { value: "createdAt", label: "Date de création" },
    { value: "completedAt", label: "Date de complétion" },
  ],
  custom: [
    { value: "value", label: "Valeur" },
    { value: "name", label: "Nom" },
    { value: "count", label: "Nombre" },
  ],
};

// Available parameters for each chart type
const CHART_PARAMETERS: Record<string, { value: string; label: string; required: boolean }[]> = {
  bar: [
    { value: "xField", label: "Axe X (catégories)", required: true },
    { value: "yField", label: "Axe Y (valeurs)", required: true },
    { value: "nameField", label: "Nom de série (optionnel)", required: false },
  ],
  line: [
    { value: "xField", label: "Axe X", required: true },
    { value: "yField", label: "Axe Y", required: true },
    { value: "nameField", label: "Nom de série (optionnel)", required: false },
  ],
  area: [
    { value: "xField", label: "Axe X", required: true },
    { value: "yField", label: "Axe Y", required: true },
    { value: "nameField", label: "Nom de série (optionnel)", required: false },
  ],
  pie: [
    { value: "nameField", label: "Libellés", required: true },
    { value: "valueField", label: "Valeurs", required: true },
  ],
  scatter: [
    { value: "xField", label: "Axe X", required: true },
    { value: "yField", label: "Axe Y", required: true },
    { value: "nameField", label: "Nom (optionnel)", required: false },
  ],
  gauge: [
    { value: "valueField", label: "Valeur", required: true },
    { value: "nameField", label: "Label (optionnel)", required: false },
  ],
};

interface DataSourceFilters {
  // Common filters
  pointType?: "ticket" | "coin";
  status?: string;
  categoryId?: string;
  dateFrom?: string;
  dateTo?: string;
  // Transaction-specific
  transactionType?: "earn" | "spend";
  // Debt-specific
  debtType?: "owed" | "lent";
  // Event-specific
  completed?: boolean;
  // Medication-specific
  medicationTypeId?: string;
}

interface DataSourceConfig {
  id: string;
  sourceKey: string;
  sourceType: string;
  alias?: string; // User-friendly name for the source
  customQuery?: string;
  filters?: DataSourceFilters; // Dynamic filters for this source
}

interface FieldMappingConfig {
  parameter: string;
  bindingExpression: string;
  sourceKey: string; // References a data source by its sourceKey
}

export function ChartAdminDialog({ open, onOpenChange, chartId, onSuccess }: ChartAdminDialogProps) {
  const { toast } = useToast();
  
  // Monotonic counter for unique data source IDs
  const dataSourceCounter = useRef(1);
  
  // Basic config
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [chartType, setChartType] = useState<string>("bar");
  const [isVisible, setIsVisible] = useState(true);
  
  // Multiple data sources support
  const [dataSources, setDataSources] = useState<DataSourceConfig[]>([
    { id: "ds-1", sourceKey: "ds-1", sourceType: "tasks" }
  ]);
  
  // Field mappings reference data sources by sourceKey
  const [fieldMappings, setFieldMappings] = useState<FieldMappingConfig[]>([
    { parameter: "xField", bindingExpression: "title", sourceKey: "ds-1" },
    { parameter: "yField", bindingExpression: "xp", sourceKey: "ds-1" }
  ]);

  // Preview state
  const [previewData, setPreviewData] = useState<any>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);

  // Dynamic filter options
  const [categories, setCategories] = useState<Array<{ id: string; name: string; emoji?: string }>>([]);
  const [medicationTypes, setMedicationTypes] = useState<Array<{ id: string; name: string }>>([]);

  // Load filter options on component mount
  useEffect(() => {
    const loadFilterOptions = async () => {
      try {
        // Load categories
        const categoriesRes = await fetch("/api/categories");
        if (categoriesRes.ok) {
          const categoriesData = await categoriesRes.json();
          setCategories(categoriesData);
        }

        // Load medication types
        const medicationTypesRes = await fetch("/api/medication-types");
        if (medicationTypesRes.ok) {
          const medicationTypesData = await medicationTypesRes.json();
          setMedicationTypes(medicationTypesData);
        }
      } catch (error) {
        console.error("Failed to load filter options:", error);
      }
    };

    if (open) {
      loadFilterOptions();
    }
  }, [open]);

  // Sync counter with existing data sources when dialog opens or dataSources change
  useEffect(() => {
    if (dataSources.length > 0) {
      // Extract numeric suffixes from all sourceKeys (e.g., "ds-3" → 3)
      const maxSuffix = Math.max(
        ...dataSources.map(ds => {
          const match = ds.sourceKey.match(/ds-(\d+)/);
          return match ? parseInt(match[1], 10) : 0;
        })
      );
      // Update counter to be one higher than the max existing suffix
      if (maxSuffix >= dataSourceCounter.current) {
        dataSourceCounter.current = maxSuffix;
      }
    }
  }, [dataSources]);

  // Helper to get smart default field for a parameter based on source type
  const getDefaultFieldForParam = (param: string, sourceType: string): string => {
    const fields = AVAILABLE_FIELDS[sourceType] || [];
    if (fields.length === 0) return "";
    
    // Smart defaults based on parameter type
    if (param === "xField" || param === "nameField") {
      // For X axis or name, prefer text fields
      const textField = fields.find(f => ["title", "name", "date"].includes(f.value));
      return textField?.value || fields[0].value;
    }
    if (param === "yField" || param === "valueField") {
      // For Y axis or value, prefer numeric fields
      const numField = fields.find(f => ["xp", "points", "amount", "totalXp", "cost"].includes(f.value));
      return numField?.value || fields[0].value;
    }
    return fields[0].value;
  };

  // Realign field mappings when chart type changes
  useEffect(() => {
    const availableParams = CHART_PARAMETERS[chartType] || [];
    const requiredParams = availableParams.filter(p => p.required);
    const paramValues = availableParams.map(p => p.value);
    
    // Remove invalid parameters and ensure required ones exist
    setFieldMappings(current => {
      // Filter out parameters that are no longer valid for this chart type
      const validMappings = current.filter(m => paramValues.includes(m.parameter));
      
      // Add required parameters that are missing
      const existingParams = new Set(validMappings.map(m => m.parameter));
      const missingRequired = requiredParams.filter(p => !existingParams.has(p.value));
      
      // For new required mappings, auto-fill with smart defaults
      const firstSource = dataSources[0];
      const newRequiredMappings = missingRequired.map(param => {
        const defaultBinding = firstSource 
          ? getDefaultFieldForParam(param.value, firstSource.sourceType)
          : "";
        
        return {
          parameter: param.value,
          bindingExpression: defaultBinding,
          sourceKey: firstSource?.sourceKey || "ds-1",
        };
      });
      
      const newMappings = [...validMappings, ...newRequiredMappings];
      
      // Ensure at least one mapping exists
      if (newMappings.length === 0 && availableParams.length > 0) {
        const firstParam = availableParams[0];
        const defaultBinding = firstSource 
          ? getDefaultFieldForParam(firstParam.value, firstSource.sourceType)
          : "";
        
        return [{
          parameter: firstParam.value,
          bindingExpression: defaultBinding,
          sourceKey: firstSource?.sourceKey || "ds-1",
        }];
      }
      
      return newMappings;
    });
  }, [chartType, dataSources]);

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch("/api/charts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create chart");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/charts"] });
      toast({ title: "Graphique créé avec succès!" });
      handleReset();
      onOpenChange(false);
      onSuccess?.();
    },
    onError: (error) => {
      toast({
        title: "Erreur",
        description: `Impossible de créer le graphique: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const res = await fetch(`/api/charts/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update chart");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/charts"] });
      toast({ title: "Graphique modifié avec succès!" });
      handleReset();
      onOpenChange(false);
      onSuccess?.();
    },
    onError: (error) => {
      toast({
        title: "Erreur",
        description: `Impossible de modifier le graphique: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  // Load chart data for editing when chartId is provided
  useEffect(() => {
    const loadChartForEdit = async () => {
      if (!chartId || !open) return;

      try {
        const res = await fetch(`/api/charts/${chartId}`);
        if (!res.ok) throw new Error("Failed to load chart");
        
        const chart = await res.json();
        
        // Populate form with existing data
        setName(chart.name || "");
        setDescription(chart.description || "");
        setChartType(chart.chartType || "bar");
        setIsVisible(chart.isVisible !== undefined ? chart.isVisible : true);
        
        // Load data sources with frontend IDs
        if (chart.config?.dataSources && Array.isArray(chart.config.dataSources)) {
          // Normalize data sources: ensure each has an `id` field (use sourceKey as stable ID)
          const normalizedSources = chart.config.dataSources.map((ds: any, index: number) => {
            // Use sourceKey as id, or generate stable id from index if missing
            const stableId = ds.sourceKey || `ds-${index + 1}`;
            return {
              ...ds,
              id: stableId,
              sourceKey: ds.sourceKey || stableId, // Ensure sourceKey is always set
            };
          });
          setDataSources(normalizedSources);
        }
        
        // Load field mappings
        if (chart.config?.parameters) {
          const mappings = Object.entries(chart.config.parameters).map(([param, config]: [string, any]) => ({
            parameter: param,
            bindingExpression: config.field || config.binding || "",
            sourceKey: config.sourceKey || "ds-1",
          }));
          setFieldMappings(mappings);
        }
      } catch (error) {
        console.error("Failed to load chart for editing:", error);
        toast({
          title: "Erreur",
          description: "Impossible de charger le graphique",
          variant: "destructive",
        });
      }
    };

    loadChartForEdit();
  }, [chartId, open]);

  // Chart type constraints
  const getSingleSourceChartTypes = () => ["pie", "gauge"];
  const isSingleSourceChart = getSingleSourceChartTypes().includes(chartType);
  const maxDataSources = isSingleSourceChart ? 1 : 10;

  // Data source management
  const addDataSource = () => {
    if (dataSources.length >= maxDataSources) {
      toast({
        title: "Limite atteinte",
        description: isSingleSourceChart 
          ? "Les graphiques Pie et Gauge ne supportent qu'une seule source de données"
          : "Vous avez atteint la limite maximale de 10 sources",
        variant: "destructive",
      });
      return;
    }
    
    // Use monotonic counter to ensure unique IDs even after deletions
    dataSourceCounter.current += 1;
    const newId = `ds-${dataSourceCounter.current}`;
    setDataSources([...dataSources, { 
      id: newId, 
      sourceKey: newId, 
      sourceType: "tasks" 
    }]);
  };

  const removeDataSource = (id: string) => {
    if (dataSources.length <= 1) {
      toast({
        title: "Action impossible",
        description: "Au moins une source de données est requise",
        variant: "destructive",
      });
      return;
    }
    
    // Find the source being removed
    const removedSource = dataSources.find(ds => ds.id === id);
    if (!removedSource) return;
    
    // Calculate new data sources
    const newDataSources = dataSources.filter(ds => ds.id !== id);
    
    // Safety check: ensure we have at least one remaining source BEFORE mutating state
    if (newDataSources.length === 0) {
      console.error("No data sources remaining after deletion - this should not happen");
      return;
    }
    
    // Now safe to update state
    setDataSources(newDataSources);
    
    // Migrate orphaned field mappings to the first remaining source
    const firstRemainingSource = newDataSources[0];
    const newMappings = fieldMappings.map(mapping => {
      if (mapping.sourceKey === removedSource.sourceKey) {
        // Migrate to first remaining source with smart field default
        const defaultField = getDefaultFieldForParam(mapping.parameter, firstRemainingSource.sourceType);
        return {
          ...mapping,
          sourceKey: firstRemainingSource.sourceKey,
          bindingExpression: defaultField
        };
      }
      return mapping;
    });
    
    // If no mappings left, create default ones
    if (newMappings.length === 0) {
      newMappings.push(
        { parameter: "xField", bindingExpression: "title", sourceKey: firstRemainingSource.sourceKey },
        { parameter: "yField", bindingExpression: "xp", sourceKey: firstRemainingSource.sourceKey }
      );
    }
    
    setFieldMappings(newMappings);
    
    toast({
      title: "Source supprimée",
      description: "Les champs associés ont été migrés vers une autre source",
    });
  };

  const updateDataSource = (id: string, updates: Partial<DataSourceConfig>) => {
    setDataSources(dataSources.map(ds => 
      ds.id === id ? { ...ds, ...updates } : ds
    ));
  };

  // Field mapping management
  const addFieldMapping = () => {
    const defaultSource = dataSources[0];
    const availableParams = CHART_PARAMETERS[chartType] || [];
    const firstAvailableParam = availableParams[0]?.value || "xField";
    const defaultField = defaultSource ? getDefaultFieldForParam(firstAvailableParam, defaultSource.sourceType) : "";
    
    setFieldMappings([
      ...fieldMappings,
      { parameter: firstAvailableParam, bindingExpression: defaultField, sourceKey: defaultSource?.sourceKey || "ds-1" }
    ]);
  };

  const removeFieldMapping = (index: number) => {
    setFieldMappings(fieldMappings.filter((_, i) => i !== index));
  };

  const updateFieldMapping = (index: number, updates: Partial<FieldMappingConfig>) => {
    const newMappings = [...fieldMappings];
    newMappings[index] = { ...newMappings[index], ...updates };
    setFieldMappings(newMappings);
  };

  const handleReset = () => {
    setName("");
    setDescription("");
    setChartType("bar");
    setIsVisible(true);
    dataSourceCounter.current = 1; // Reset counter
    setDataSources([{ id: "ds-1", sourceKey: "ds-1", sourceType: "tasks", alias: "Source principale" }]);
    setFieldMappings([
      { parameter: "xField", bindingExpression: "title", sourceKey: "ds-1" },
      { parameter: "yField", bindingExpression: "xp", sourceKey: "ds-1" }
    ]);
    setPreviewData(null);
    setPreviewError(null);
  };

  const loadPreview = async () => {
    setPreviewLoading(true);
    setPreviewError(null);
    
    try {
      // Build preview config using existing data sources
      const previewConfig = {
        chartType,
        dataSources: dataSources.map(ds => ({
          sourceKey: ds.sourceKey,
          sourceType: ds.sourceType,
          queryParams: ds.sourceType === "custom" ? { namedQuery: ds.customQuery } : {},
          filters: ds.filters || {}, // Include filters for backend
          transformPipeline: [],
        })),
        fieldMappings: fieldMappings
          .filter(fm => fm.bindingExpression) // Only send mappings with values
          .map(fm => ({
            parameter: fm.parameter,
            bindingExpression: fm.bindingExpression,
            sourceKey: fm.sourceKey,
          })),
        layout: {
          showGrid: true,
          showLegend: dataSources.length > 1,
          width: "100%",
          height: 300,
        },
      };

      const res = await fetch("/api/charts/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(previewConfig),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to load preview");
      }

      const data = await res.json();
      setPreviewData(data);
    } catch (error: any) {
      console.error("Preview error:", error);
      setPreviewError(error.message || "Failed to load preview");
      setPreviewData(null);
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleCreate = () => {
    if (!name) {
      toast({
        title: "Erreur",
        description: "Le nom du graphique est obligatoire",
        variant: "destructive",
      });
      return;
    }

    // Validate no duplicate sourceKeys
    const sourceKeys = dataSources.map(ds => ds.sourceKey);
    const duplicates = sourceKeys.filter((key, index) => sourceKeys.indexOf(key) !== index);
    if (duplicates.length > 0) {
      toast({
        title: "Erreur",
        description: `Des clés de source en double ont été détectées: ${duplicates.join(", ")}. Veuillez rafraîchir le formulaire.`,
        variant: "destructive",
      });
      return;
    }

    // Validate custom queries
    for (const ds of dataSources) {
      if (ds.sourceType === "custom" && !ds.customQuery) {
        toast({
          title: "Erreur",
          description: "Veuillez sélectionner une requête prédéfinie pour toutes les sources personnalisées.",
          variant: "destructive",
        });
        return;
      }
    }

    // Validate field mappings - ensure all required parameters are present and have values
    const availableParams = CHART_PARAMETERS[chartType] || [];
    const requiredParams = availableParams.filter(p => p.required);
    const mappedParams = new Set(fieldMappings.map(m => m.parameter));
    
    // Check for missing required parameters
    const missingParams = requiredParams.filter(p => !mappedParams.has(p.value));
    if (missingParams.length > 0) {
      toast({
        title: "Erreur",
        description: `Paramètres requis manquants : ${missingParams.map(p => p.label).join(", ")}`,
        variant: "destructive",
      });
      return;
    }

    // Check for empty binding expressions in required parameters
    const emptyMappings = fieldMappings.filter(m => {
      const param = availableParams.find(p => p.value === m.parameter);
      return param?.required && !m.bindingExpression;
    });
    
    if (emptyMappings.length > 0) {
      toast({
        title: "Erreur",
        description: "Tous les champs obligatoires doivent avoir un champ de données sélectionné.",
        variant: "destructive",
      });
      return;
    }

    // Generate a unique key from name
    const key = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

    // Filter out optional parameters with empty binding expressions to avoid invalid configs
    const validFieldMappings = fieldMappings.filter(fm => {
      const param = availableParams.find(p => p.value === fm.parameter);
      // Keep if required, or if optional but has a value
      return param?.required || fm.bindingExpression;
    });

    // Build the chart config with data sources
    const chartConfig = {
      key,
      name,
      description,
      chartType,
      isVisible,
      displayOrder: 0,
      dataSources: dataSources.map(ds => ({
        sourceKey: ds.sourceKey,
        sourceType: ds.sourceType,
        queryParams: ds.sourceType === "custom" ? { namedQuery: ds.customQuery } : {},
        filters: ds.filters || {}, // Include filters for backend
        transformPipeline: [],
      })),
      fieldMappings: validFieldMappings.map(fm => ({
        parameter: fm.parameter,
        bindingExpression: fm.bindingExpression,
        sourceKey: fm.sourceKey,
      })),
      layout: {
        showGrid: true,
        showLegend: dataSources.length > 1,
        width: "100%",
        height: 400,
      },
    };

    // Use update mutation if editing, otherwise create
    if (chartId) {
      updateMutation.mutate({ id: chartId, data: chartConfig });
    } else {
      createMutation.mutate(chartConfig);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {chartId ? "Modifier le graphique" : "Créer un nouveau graphique"}
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="basic" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="basic">Configuration</TabsTrigger>
            <TabsTrigger value="data">Données</TabsTrigger>
            <TabsTrigger value="preview">Aperçu</TabsTrigger>
          </TabsList>

          <TabsContent value="basic" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nom du graphique</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: XP par catégorie"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description (optionnelle)</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Description du graphique..."
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="chartType">Type de graphique</Label>
              <Select value={chartType} onValueChange={setChartType}>
                <SelectTrigger id="chartType">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CHART_TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {isSingleSourceChart && (
                <p className="text-xs text-muted-foreground">
                  Note : Ce type de graphique ne supporte qu'une seule source de données.
                </p>
              )}
            </div>
          </TabsContent>

          <TabsContent value="data" className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-base">Sources de données ({dataSources.length})</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addDataSource}
                  disabled={dataSources.length >= maxDataSources}
                  className="gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Ajouter une source
                </Button>
              </div>

              <div className="space-y-2">
                {dataSources.map((dataSource, index) => {
                  const sourceTypeLabel = DATA_SOURCES.find(s => s.value === dataSource.sourceType)?.label || dataSource.sourceType;
                  
                  return (
                    <div key={dataSource.id} className="p-3 border rounded-md space-y-2 bg-muted/20">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">
                          {sourceTypeLabel} {dataSource.alias && `- ${dataSource.alias}`}
                        </span>
                        {dataSources.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeDataSource(dataSource.id)}
                            className="ml-auto text-destructive hover:text-destructive h-7"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1.5">
                          <Label htmlFor={`source-type-${dataSource.id}`} className="text-xs">Type</Label>
                          <Select
                            value={dataSource.sourceType}
                            onValueChange={(value) => updateDataSource(dataSource.id, { sourceType: value })}
                          >
                            <SelectTrigger id={`source-type-${dataSource.id}`} className="h-8">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {DATA_SOURCES.map((source) => (
                                <SelectItem key={source.value} value={source.value}>
                                  {source.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-1.5">
                          <Label htmlFor={`alias-${dataSource.id}`} className="text-xs">Nom (optionnel)</Label>
                          <Input
                            id={`alias-${dataSource.id}`}
                            value={dataSource.alias || ""}
                            onChange={(e) => updateDataSource(dataSource.id, { alias: e.target.value })}
                            placeholder="Ex: Tâches terminées"
                            className="h-8"
                          />
                        </div>
                      </div>
                      {dataSource.sourceType === "custom" && (
                        <div className="space-y-1.5">
                          <Label htmlFor={`custom-query-${dataSource.id}`} className="text-xs">Requête personnalisée</Label>
                          <Select
                            value={dataSource.customQuery || ""}
                            onValueChange={(value) => updateDataSource(dataSource.id, { customQuery: value })}
                          >
                            <SelectTrigger id={`custom-query-${dataSource.id}`} className="h-8">
                              <SelectValue placeholder="Sélectionner une requête" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="top_categories_by_xp">Top catégories par XP</SelectItem>
                              <SelectItem value="weekly_task_summary">Résumé hebdomadaire</SelectItem>
                              <SelectItem value="transaction_summary_by_type">Transactions par type</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      )}

                      {/* Dynamic Filters Section */}
                      {["tasks", "medications", "wallet_transactions", "calendar_events", "debts"].includes(dataSource.sourceType) && (
                        <div className="border-t pt-2 mt-2 space-y-2">
                          <Label className="text-xs font-semibold text-muted-foreground">🔍 Filtres (optionnels)</Label>
                          
                          {/* Point Type Filter (Tasks, Medications, Wallet Transactions) */}
                          {["tasks", "medications"].includes(dataSource.sourceType) && (
                            <div className="space-y-1.5">
                              <Label htmlFor={`filter-pointType-${dataSource.id}`} className="text-xs">Type de point</Label>
                              <Select
                                value={dataSource.filters?.pointType || "all"}
                                onValueChange={(value) => {
                                  const newFilters = { ...dataSource.filters };
                                  if (value === "all") {
                                    delete newFilters.pointType;
                                  } else {
                                    newFilters.pointType = value as "ticket" | "coin";
                                  }
                                  updateDataSource(dataSource.id, { filters: newFilters });
                                }}
                              >
                                <SelectTrigger id={`filter-pointType-${dataSource.id}`} className="h-8">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="all">Tous</SelectItem>
                                  <SelectItem value="ticket">🎟️ Tickets uniquement</SelectItem>
                                  <SelectItem value="coin">🪙 Coins uniquement</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          )}

                          {/* Medication Type Filter (Medications) */}
                          {dataSource.sourceType === "medications" && (
                            <div className="space-y-1.5">
                              <Label htmlFor={`filter-medicationType-${dataSource.id}`} className="text-xs">Type de médicament</Label>
                              <Select
                                value={dataSource.filters?.medicationTypeId || "all"}
                                onValueChange={(value) => {
                                  const newFilters = { ...dataSource.filters };
                                  if (value === "all") {
                                    delete newFilters.medicationTypeId;
                                  } else {
                                    newFilters.medicationTypeId = value;
                                  }
                                  updateDataSource(dataSource.id, { filters: newFilters });
                                }}
                              >
                                <SelectTrigger id={`filter-medicationType-${dataSource.id}`} className="h-8">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="all">Tous</SelectItem>
                                  {medicationTypes.map((type) => (
                                    <SelectItem key={type.id} value={type.id}>
                                      {type.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          )}

                          {/* Status Filter (Tasks) */}
                          {dataSource.sourceType === "tasks" && (
                            <>
                              <div className="space-y-1.5">
                                <Label htmlFor={`filter-status-${dataSource.id}`} className="text-xs">Statut</Label>
                                <Select
                                  value={dataSource.filters?.status || "all"}
                                  onValueChange={(value) => {
                                    const newFilters = { ...dataSource.filters };
                                    if (value === "all") {
                                      delete newFilters.status;
                                    } else {
                                      newFilters.status = value;
                                    }
                                    updateDataSource(dataSource.id, { filters: newFilters });
                                  }}
                                >
                                  <SelectTrigger id={`filter-status-${dataSource.id}`} className="h-8">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="all">Tous</SelectItem>
                                    <SelectItem value="completed">✅ Complétés</SelectItem>
                                    <SelectItem value="pending">⏳ En cours</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>

                              {/* Category Filter (Tasks) */}
                              <div className="space-y-1.5">
                                <Label htmlFor={`filter-category-${dataSource.id}`} className="text-xs">Catégorie</Label>
                                <Select
                                  value={dataSource.filters?.categoryId || "all"}
                                  onValueChange={(value) => {
                                    const newFilters = { ...dataSource.filters };
                                    if (value === "all") {
                                      delete newFilters.categoryId;
                                    } else {
                                      newFilters.categoryId = value;
                                    }
                                    updateDataSource(dataSource.id, { filters: newFilters });
                                  }}
                                >
                                  <SelectTrigger id={`filter-category-${dataSource.id}`} className="h-8">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="all">Toutes</SelectItem>
                                    {categories.map((cat) => (
                                      <SelectItem key={cat.id} value={cat.id}>
                                        {cat.emoji ? `${cat.emoji} ` : ""}{cat.name}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                            </>
                          )}

                          {/* Transaction Type Filter (Wallet Transactions) */}
                          {dataSource.sourceType === "wallet_transactions" && (
                            <>
                              <div className="space-y-1.5">
                                <Label htmlFor={`filter-pointType-${dataSource.id}`} className="text-xs">Type de point</Label>
                                <Select
                                  value={dataSource.filters?.pointType || "all"}
                                  onValueChange={(value) => {
                                    const newFilters = { ...dataSource.filters };
                                    if (value === "all") {
                                      delete newFilters.pointType;
                                    } else {
                                      newFilters.pointType = value as "ticket" | "coin";
                                    }
                                    updateDataSource(dataSource.id, { filters: newFilters });
                                  }}
                                >
                                  <SelectTrigger id={`filter-pointType-${dataSource.id}`} className="h-8">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="all">Tous</SelectItem>
                                    <SelectItem value="ticket">🎟️ Tickets</SelectItem>
                                    <SelectItem value="coin">🪙 Coins</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                              <div className="space-y-1.5">
                                <Label htmlFor={`filter-transactionType-${dataSource.id}`} className="text-xs">Type de transaction</Label>
                                <Select
                                  value={dataSource.filters?.transactionType || "all"}
                                  onValueChange={(value) => {
                                    const newFilters = { ...dataSource.filters };
                                    if (value === "all") {
                                      delete newFilters.transactionType;
                                    } else {
                                      newFilters.transactionType = value as "earn" | "spend";
                                    }
                                    updateDataSource(dataSource.id, { filters: newFilters });
                                  }}
                                >
                                  <SelectTrigger id={`filter-transactionType-${dataSource.id}`} className="h-8">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="all">Tous</SelectItem>
                                    <SelectItem value="earn">💰 Gains</SelectItem>
                                    <SelectItem value="spend">💸 Dépenses</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                            </>
                          )}

                          {/* Debt Type Filter (Debts) */}
                          {dataSource.sourceType === "debts" && (
                            <div className="space-y-1.5">
                              <Label htmlFor={`filter-debtType-${dataSource.id}`} className="text-xs">Type de dette</Label>
                              <Select
                                value={dataSource.filters?.debtType || "all"}
                                onValueChange={(value) => {
                                  const newFilters = { ...dataSource.filters };
                                  if (value === "all") {
                                    delete newFilters.debtType;
                                  } else {
                                    newFilters.debtType = value as "owed" | "lent";
                                  }
                                  updateDataSource(dataSource.id, { filters: newFilters });
                                }}
                              >
                                <SelectTrigger id={`filter-debtType-${dataSource.id}`} className="h-8">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="all">Tous</SelectItem>
                                  <SelectItem value="owed">💳 Dettes (je dois)</SelectItem>
                                  <SelectItem value="lent">💵 Prêts (on me doit)</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          )}

                          {/* Completed Filter (Calendar Events) */}
                          {dataSource.sourceType === "calendar_events" && (
                            <div className="space-y-1.5">
                              <Label htmlFor={`filter-completed-${dataSource.id}`} className="text-xs">État</Label>
                              <Select
                                value={dataSource.filters?.completed === undefined ? "all" : dataSource.filters.completed ? "completed" : "pending"}
                                onValueChange={(value) => {
                                  const newFilters = { ...dataSource.filters };
                                  if (value === "all") {
                                    delete newFilters.completed;
                                  } else {
                                    newFilters.completed = value === "completed";
                                  }
                                  updateDataSource(dataSource.id, { filters: newFilters });
                                }}
                              >
                                <SelectTrigger id={`filter-completed-${dataSource.id}`} className="h-8">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="all">Tous</SelectItem>
                                  <SelectItem value="completed">✅ Complétés</SelectItem>
                                  <SelectItem value="pending">⏳ À faire</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="border-t pt-4 space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-base">Configuration des champs ({fieldMappings.length})</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addFieldMapping}
                  className="gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Ajouter un mapping
                </Button>
              </div>
              <div className="space-y-3">
                {fieldMappings.map((mapping, index) => {
                  // Get the source and its available fields
                  const selectedSource = dataSources.find(ds => ds.sourceKey === mapping.sourceKey);
                  const availableFields = selectedSource 
                    ? AVAILABLE_FIELDS[selectedSource.sourceType] || []
                    : [];
                  
                  // Get available parameters for the current chart type
                  const availableParams = CHART_PARAMETERS[chartType] || [];

                  return (
                    <div key={index} className="grid grid-cols-[1fr,1fr,1fr,auto] gap-2 p-3 border rounded-md items-end">
                      <div className="space-y-2">
                        <Label className="text-xs">Paramètre</Label>
                        <Select
                          value={mapping.parameter}
                          onValueChange={(value) => updateFieldMapping(index, { parameter: value })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Sélectionner..." />
                          </SelectTrigger>
                          <SelectContent>
                            {availableParams.map((param) => (
                              <SelectItem key={param.value} value={param.value}>
                                {param.label} {param.required && "*"}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs">Source</Label>
                        <Select
                          value={mapping.sourceKey}
                          onValueChange={(value) => {
                            const newSource = dataSources.find(ds => ds.sourceKey === value);
                            if (newSource) {
                              const defaultField = getDefaultFieldForParam(mapping.parameter, newSource.sourceType);
                              updateFieldMapping(index, { sourceKey: value, bindingExpression: defaultField });
                            }
                          }}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Sélectionner..." />
                          </SelectTrigger>
                          <SelectContent>
                            {dataSources.map((ds) => {
                              const typeLabel = DATA_SOURCES.find(s => s.value === ds.sourceType)?.label || ds.sourceType;
                              const displayLabel = ds.alias ? `${typeLabel} (${ds.alias})` : typeLabel;
                              return (
                                <SelectItem key={ds.id} value={ds.sourceKey}>
                                  {displayLabel}
                                </SelectItem>
                              );
                            })}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs">Champ</Label>
                        <Select
                          value={mapping.bindingExpression}
                          onValueChange={(value) => updateFieldMapping(index, { bindingExpression: value })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Sélectionner..." />
                          </SelectTrigger>
                          <SelectContent>
                            {availableFields.length > 0 ? (
                              availableFields.map((field) => (
                                <SelectItem key={field.value} value={field.value}>
                                  {field.label}
                                </SelectItem>
                              ))
                            ) : (
                              <SelectItem value="none" disabled>
                                Aucun champ disponible
                              </SelectItem>
                            )}
                          </SelectContent>
                        </Select>
                      </div>
                      {fieldMappings.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeFieldMapping(index)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
              <p className="text-xs text-muted-foreground">
                Les champs marqués avec * sont obligatoires pour ce type de graphique.
              </p>
            </div>
          </TabsContent>

          <TabsContent value="preview" className="space-y-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Prévisualisez votre graphique avant de le créer
                </p>
                <Button
                  onClick={loadPreview}
                  disabled={previewLoading || !name || fieldMappings.some(fm => !fm.bindingExpression)}
                  size="sm"
                >
                  {previewLoading ? "Chargement..." : "Charger l'aperçu"}
                </Button>
              </div>

              {previewError && (
                <div className="p-4 border border-destructive rounded-md bg-destructive/10">
                  <p className="text-sm text-destructive font-medium">Erreur de chargement</p>
                  <p className="text-xs text-destructive/80 mt-1">{previewError}</p>
                </div>
              )}

              {previewLoading && (
                <div className="flex items-center justify-center p-12 border rounded-md bg-muted/20">
                  <div className="text-center space-y-2">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                    <p className="text-sm text-muted-foreground">Chargement de l'aperçu...</p>
                  </div>
                </div>
              )}

              {!previewLoading && !previewError && previewData && (
                <div className="border rounded-md p-4 bg-background">
                  <DynamicChart
                    previewData={previewData}
                    chartTitle={name || "Aperçu"}
                  />
                </div>
              )}

              {!previewLoading && !previewError && !previewData && (
                <div className="flex items-center justify-center p-12 border rounded-md bg-muted/20">
                  <p className="text-sm text-muted-foreground">
                    Cliquez sur "Charger l'aperçu" pour voir le rendu du graphique
                  </p>
                </div>
              )}
            </div>
          </TabsContent>

        </Tabs>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button onClick={handleCreate} disabled={createMutation.isPending}>
            {createMutation.isPending ? "Création..." : "Créer le graphique"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
