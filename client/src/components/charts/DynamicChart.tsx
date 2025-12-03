import React, { useEffect, useState, useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Loader2, MoreVertical, Maximize2, Pencil, Trash2 } from 'lucide-react';
import { DATA_SOURCES } from '@shared/chartDataConfig';

interface EntityLookup {
  [id: string]: string;
}

interface ResolvedLookups {
  categories?: EntityLookup;
  subcategories?: EntityLookup;
  medicationTypes?: EntityLookup;
  doseOptions?: EntityLookup;
  rewards?: EntityLookup;
}

interface ChartMetadata {
  totalRecords?: number;
  resolvedAt?: string;
  resolvedLookups?: ResolvedLookups;
}

interface DynamicChartProps {
  chartKey?: string;
  chartTitle?: string;
  className?: string;
  previewData?: {
    config: any;
    dataset: any[];
    metadata?: ChartMetadata;
  };
  onEdit?: () => void;
  onDelete?: () => void;
  onExpand?: () => void;
}

interface FieldMapping {
  parameter: string;
  bindingExpression: string;
  sourceKey?: string;
}

const CHART_COLORS = [
  '#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de',
  '#3ba272', '#fc8452', '#9a60b4', '#ea7ccc', '#48b8d0'
];

const formatDateByInterval = (dateStr: string, interval?: string): string => {
  if (!dateStr) return '';
  
  const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sept', 'Oct', 'Nov', 'Déc'];
  const str = String(dateStr);
  
  try {
    // Handle ISO week format: "2025-W48" or "2025-W08"
    const weekMatch = str.match(/^(\d{4})-W(\d{1,2})$/);
    if (weekMatch) {
      const week = parseInt(weekMatch[2], 10);
      return `S${week}`;
    }
    
    // Handle ISO month format: "2025-01" or "2025-11"
    const monthMatch = str.match(/^(\d{4})-(\d{2})$/);
    if (monthMatch) {
      const monthIndex = parseInt(monthMatch[2], 10) - 1;
      if (monthIndex >= 0 && monthIndex < 12) {
        return months[monthIndex];
      }
    }
    
    // Handle year format: "2025"
    const yearMatch = str.match(/^(\d{4})$/);
    if (yearMatch) {
      return str;
    }
    
    // Handle standard date format: try to parse as Date
    const date = new Date(str);
    if (!isNaN(date.getTime())) {
      switch (interval) {
        case 'day':
          return `${date.getDate()} ${months[date.getMonth()]}`;
        case 'week':
          const weekNum = getWeekNumber(date);
          return `S${weekNum}`;
        case 'month':
          return months[date.getMonth()];
        case 'year':
          return date.getFullYear().toString();
        default:
          return `${date.getDate()} ${months[date.getMonth()]}`;
      }
    }
    
    // Fallback: return as-is
    return str;
  } catch {
    return str;
  }
};

const getWeekNumber = (date: Date): number => {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
};

const formatValue = (value: any, unit?: string): string => {
  if (value === null || value === undefined) return '';
  
  // Handle array values (for stacked/multi-series charts)
  const numValue = Array.isArray(value) ? value[value.length - 1] : value;
  
  if (typeof numValue !== 'number' || isNaN(numValue)) return String(value);
  
  const formatted = Number.isInteger(numValue) ? numValue.toString() : numValue.toFixed(1);
  return unit ? `${formatted} ${unit}` : formatted;
};

/**
 * Auto-dérive les labels et unités depuis chartDataConfig
 * basé sur le dataSource et le metric/aggregation du config
 */
const getMetadataFromConfig = (config: any): { yAxisLabel: string; yAxisUnit: string; xAxisLabel: string } => {
  if (!config) return { yAxisLabel: '', yAxisUnit: '', xAxisLabel: '' };
  
  const dataSourceKey = config.dataSources?.[0]?.sourceType || '';
  const dataSourceDef = DATA_SOURCES[dataSourceKey];
  
  if (!dataSourceDef) return { yAxisLabel: '', yAxisUnit: '', xAxisLabel: '' };
  
  // Extraire l'aggregation et le metric field du pipeline de transformation
  // Note: le pipeline utilise "op" et non "type" pour l'opération
  const transformPipeline = config.dataSources?.[0]?.transformPipeline || [];
  const aggregateStep = transformPipeline.find((t: any) => t.op === 'aggregate');
  
  let metricField = '';
  let aggregationType = 'count';
  
  if (aggregateStep?.measure) {
    const measure = aggregateStep.measure;
    // Format: "count:id", "sum:points", "avg:xp"
    const match = measure.match(/^(count|sum|avg|min|max):(.+)$/);
    if (match) {
      aggregationType = match[1];
      metricField = match[2];
    }
  }
  
  // Trouver la définition du metric
  const metricDef = dataSourceDef.metrics.find(m => m.field === metricField || m.key === metricField);
  
  // Construire le label de l'axe Y
  let yAxisLabel = '';
  let yAxisUnit = '';
  
  if (aggregationType === 'count') {
    // Pour count, pas d'unité spécifique (les valeurs sont des nombres entiers)
    yAxisLabel = `Nombre de ${dataSourceDef.label.toLowerCase()}`;
    yAxisUnit = ''; // Pas d'unité pour count - juste des nombres
  } else if (metricDef) {
    const aggLabels: Record<string, string> = {
      sum: 'Total',
      avg: 'Moyenne',
      min: 'Min',
      max: 'Max'
    };
    yAxisLabel = `${aggLabels[aggregationType] || ''} ${metricDef.label}`.trim();
    yAxisUnit = metricDef.unit || '';
  }
  
  return { 
    yAxisLabel, 
    yAxisUnit, 
    xAxisLabel: '' // L'axe X utilise généralement des dates ou catégories, pas besoin de label manuel
  };
};

/**
 * Auto-dérive le label d'un champ scatter depuis chartDataConfig
 */
const getScatterFieldLabel = (config: any, parameterName: string): string => {
  if (!config) return '';
  
  const dataSourceKey = config.dataSources?.[0]?.sourceType || '';
  const dataSourceDef = DATA_SOURCES[dataSourceKey];
  if (!dataSourceDef) return '';
  
  // Trouver le field mapping pour ce paramètre
  const fieldMappings = config.fieldMappings || [];
  const mapping = fieldMappings.find((m: any) => m.parameter === parameterName);
  if (!mapping) return '';
  
  const fieldName = mapping.bindingExpression;
  
  // Chercher le label dans les metrics
  const metricDef = dataSourceDef.metrics.find(m => m.field === fieldName || m.key === fieldName);
  if (metricDef) {
    return metricDef.unit ? `${metricDef.label} (${metricDef.unit})` : metricDef.label;
  }
  
  // Chercher dans les category fields
  const categoryDef = dataSourceDef.categoryFields.find(c => c.field === fieldName || c.key === fieldName);
  if (categoryDef) return categoryDef.label;
  
  return fieldName; // Fallback au nom du champ
};

export default function DynamicChart({ 
  chartKey, 
  chartTitle, 
  className, 
  previewData,
  onEdit,
  onDelete,
  onExpand,
}: DynamicChartProps) {
  const [config, setConfig] = useState<any>(null);
  const [data, setData] = useState<any[]>([]);
  const [metadata, setMetadata] = useState<ChartMetadata>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (previewData) {
      setConfig(previewData.config || {});
      setData(previewData.dataset || []);
      setMetadata(previewData.metadata || {});
      setLoading(false);
      return;
    }

    if (!chartKey) {
      setError("No chart key or preview data provided");
      setLoading(false);
      return;
    }

    async function loadChart() {
      try {
        setLoading(true);
        setError(null);

        const dataRes = await fetch(`/api/charts/${chartKey}/data`);
        if (!dataRes.ok) {
          const errorText = await dataRes.text();
          throw new Error(`Failed to load chart data: ${errorText}`);
        }
        
        const chartData = await dataRes.json();
        setConfig(chartData.config || {});
        setData(chartData.dataset || []);
        setMetadata(chartData.metadata || {});
      } catch (err) {
        console.error('Chart loading error:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    }

    loadChart();
  }, [chartKey, previewData]);

  const chartOptions = useMemo(() => {
    if (!config || !data.length) return null;

    const { chartType, parameters = {}, echartsConfig = {}, fieldMappings = [] } = config;
    
    // Obtenir le sourceType du premier dataSource pour les labels (définir en premier pour les fonctions suivantes)
    const primaryDataSource = config.dataSources?.[0]?.sourceType || '';
    const primaryDataSourceDef = DATA_SOURCES[primaryDataSource];
    
    // Récupère le nom du champ depuis fieldMappings (preview) ou parameters (charts sauvegardés)
    const getFieldName = (parameter: string): string => {
      // 1. Chercher dans fieldMappings (utilisé en mode preview)
      const mapping = (fieldMappings as FieldMapping[]).find(m => m.parameter === parameter);
      if (mapping?.bindingExpression) {
        return mapping.bindingExpression;
      }
      
      // 2. Chercher dans parameters (utilisé pour les charts sauvegardés depuis l'API)
      const param = parameters[parameter];
      if (param?.binding) {
        return param.binding;
      }
      
      // 3. Fallback au nom du paramètre
      return parameter;
    };
    
    // Récupère le label lisible pour un champ depuis chartDataConfig
    const getFieldLabel = (paramOrField: string, dataSourceKey?: string): string => {
      // Si c'est un paramètre (xField, yField, etc), résoudre d'abord le binding
      const fieldName = ['xField', 'yField', 'nameField', 'valueField'].includes(paramOrField) 
        ? getFieldName(paramOrField) 
        : paramOrField;
      
      const sourceKey = dataSourceKey || primaryDataSource;
      const dataSourceDef = DATA_SOURCES[sourceKey];
      if (!dataSourceDef) {
        // Fallback pour les champs agrégés sans source
        if (fieldName === 'bucket') return 'Période';
        if (fieldName === 'count') return 'Nombre';
        if (fieldName === 'sum') return 'Total';
        if (fieldName === 'avg') return 'Moyenne';
        return fieldName;
      }
      
      // Chercher dans les metrics
      const metricDef = dataSourceDef.metrics.find(m => m.field === fieldName || m.key === fieldName);
      if (metricDef) return metricDef.label;
      
      // Chercher dans les categoryFields
      const categoryDef = dataSourceDef.categoryFields.find(c => c.field === fieldName || c.key === fieldName);
      if (categoryDef) return categoryDef.label;
      
      // Cas spéciaux pour les champs agrégés
      if (fieldName === 'bucket') return 'Période';
      if (fieldName === 'count') return `Nombre de ${dataSourceDef.label.toLowerCase()}`;
      if (fieldName === 'sum') return 'Total';
      if (fieldName === 'avg') return 'Moyenne';
      
      return fieldName;
    };
    
    // Traduit une valeur brute (comme "completed" ou un UUID) vers son label humain
    // Utilise les resolvedLookups du backend pour les options dynamiques
    const translateValue = (rawValue: any, fieldName: string): string => {
      if (rawValue === null || rawValue === undefined) return '';
      
      // Gérer les booléens
      if (typeof rawValue === 'boolean') {
        return rawValue ? 'Oui' : 'Non';
      }
      
      // Coercer la valeur en string pour les comparaisons de lookup
      const strValue = String(rawValue).trim();
      if (!strValue) return '';
      
      const resolvedLookups = metadata?.resolvedLookups || {};
      
      // 1. Résoudre via les lookups dynamiques du backend (priorité haute)
      // Mapper les noms de champs (bindings) vers les types de lookup
      const fieldToLookupType: Record<string, keyof ResolvedLookups> = {
        'categoryId': 'categories',
        'category': 'categories',
        'subcategoryId': 'subcategories',
        'subcategory': 'subcategories',
        'medicationTypeId': 'medicationTypes',
        'medicationType': 'medicationTypes',
        'dose': 'doseOptions',
        'doseId': 'doseOptions',
        'rewardId': 'rewards',
        'reward': 'rewards',
        'name': 'rewards', // Pour rewards_won qui utilise 'name' comme binding vers reward.name
        'nameField': 'rewards' // Pour les pie/funnel charts avec rewards
      };
      
      const lookupType = fieldToLookupType[fieldName];
      if (lookupType) {
        const lookupMap = resolvedLookups[lookupType];
        if (lookupMap && typeof lookupMap === 'object') {
          const lookupValue = lookupMap[strValue];
          if (lookupValue) return String(lookupValue);
        }
      }
      
      // 1b. Essayer tous les lookups disponibles si le champ n'est pas mappé explicitement
      // (utile pour les IDs qui ne suivent pas la convention de nommage)
      for (const [, lookupMap] of Object.entries(resolvedLookups)) {
        if (lookupMap && typeof lookupMap === 'object') {
          const lookupValue = (lookupMap as EntityLookup)[strValue];
          if (lookupValue) return String(lookupValue);
        }
      }
      
      // 2. Chercher dans les filters statiques de chartDataConfig
      if (primaryDataSourceDef?.filters) {
        const filterDef = primaryDataSourceDef.filters.find(f => f.field === fieldName || f.key === fieldName);
        if (filterDef?.options) {
          const option = filterDef.options.find(o => String(o.value) === strValue);
          if (option) return option.label;
        }
      }
      
      // 3. Traductions communes pour les valeurs booléennes et statuts
      const commonTranslations: Record<string, string> = {
        'true': 'Oui',
        'false': 'Non',
        'pending': 'En attente',
        'completed': 'Terminé',
        'scheduled': 'Planifié',
        'coin': 'Coins',
        'ticket': 'Tickets',
        'earn': 'Gain',
        'spend': 'Dépense',
        'task': 'Tâche',
        'reward': 'Récompense',
        'calendar': 'Calendrier',
        'owed': 'Je dois',
        'lent': 'On me doit',
        'paid': 'Payé',
        'active': 'Actif',
        'inactive': 'Inactif'
      };
      
      const lowerValue = strValue.toLowerCase();
      if (commonTranslations[lowerValue]) {
        return commonTranslations[lowerValue];
      }
      
      // 4. Détecter les UUIDs non résolus et les tronquer
      if (strValue.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i)) {
        return `#${strValue.substring(0, 8)}`;
      }
      
      return strValue;
    };
    
    // Obtenir un label descriptif pour la série basé sur l'agrégation
    const getSeriesLabel = (): string => {
      const dataSourceDef = DATA_SOURCES[primaryDataSource];
      if (!dataSourceDef) return 'Valeur';
      
      // Extraire l'agrégation depuis le pipeline de transformation
      const transformPipeline = config.dataSources?.[0]?.transformPipeline || [];
      const aggregateStep = transformPipeline.find((t: any) => t.op === 'aggregate');
      
      if (aggregateStep?.measure) {
        const match = aggregateStep.measure.match(/^(count|sum|avg|min|max):(.+)$/);
        if (match) {
          const [, aggType, field] = match;
          const metricDef = dataSourceDef.metrics.find(m => m.field === field || m.key === field);
          
          if (aggType === 'count') {
            return `Nombre de ${dataSourceDef.label.toLowerCase()}`;
          } else if (metricDef) {
            const aggLabels: Record<string, string> = { sum: 'Total', avg: 'Moyenne', min: 'Min', max: 'Max' };
            return `${aggLabels[aggType] || ''} ${metricDef.label}`.trim();
          }
        }
      }
      
      return getFieldLabel('yField');
    };
    
    // Obtenir un nom d'item lisible pour les charts de type catégorie (pie, funnel, etc.)
    const getItemLabel = (dataItem: any, index: number): string => {
      const nameFieldBinding = getFieldName('nameField'); // e.g., "categoryId"
      const xFieldBinding = getFieldName('xField');
      
      // Les données API utilisent les noms de paramètres comme clés (nameField, xField, etc.)
      // mais nous devons connaître le binding pour la résolution des lookups
      
      let rawValue = null;
      let lookupField = ''; // Le nom du champ pour le lookup (e.g., "categoryId")
      
      // 1. Essayer 'category' directement (format standard du dataset)
      if (dataItem.category !== undefined) {
        if (dataItem.category === '' || dataItem.category === null) {
          return 'Non catégorisé';
        }
        rawValue = dataItem.category;
        lookupField = 'category';
      }
      // 2. Essayer nameField (données catégoriques comme pie, donut, funnel)
      else if (dataItem.nameField !== undefined) {
        rawValue = dataItem.nameField;
        lookupField = nameFieldBinding;
      }
      // 3. Essayer xField (données séries comme line, bar)
      else if (dataItem.xField !== undefined) {
        rawValue = dataItem.xField;
        lookupField = xFieldBinding;
      }
      // 4. Essayer les bindings directs (pour les données non-normalisées)
      else if (nameFieldBinding && nameFieldBinding !== 'nameField' && dataItem[nameFieldBinding] !== undefined) {
        rawValue = dataItem[nameFieldBinding];
        lookupField = nameFieldBinding;
      }
      else if (xFieldBinding && xFieldBinding !== 'xField' && dataItem[xFieldBinding] !== undefined) {
        rawValue = dataItem[xFieldBinding];
        lookupField = xFieldBinding;
      }
      // 5. Fallback: champs communs
      else if (dataItem.name !== undefined) {
        rawValue = dataItem.name;
        lookupField = 'name';
      }
      else if (dataItem.bucket !== undefined) {
        rawValue = dataItem.bucket;
        lookupField = 'bucket';
      }
      
      if (rawValue !== null && rawValue !== undefined && rawValue !== '') {
        // Pour les buckets (dates), formater plutôt que traduire
        if (lookupField === 'bucket' || (typeof rawValue === 'string' && rawValue.match(/^\d{4}-\d{2}/))) {
          const timeInterval = echartsConfig.timeInterval || 'month';
          return formatDateByInterval(String(rawValue), timeInterval);
        }
        
        // Traduire la valeur via les lookups (categoryId → categories lookup)
        const translated = translateValue(rawValue, lookupField);
        
        // Si la traduction n'a pas fonctionné et c'est une valeur vide ou un UUID non résolu
        if (translated === rawValue && String(rawValue).match(/^[0-9a-f]{8}-/i)) {
          // Fallback: chercher dans toutes les catégories de lookups disponibles
          return `#${String(rawValue).substring(0, 8)}`;
        }
        
        return translated;
      }
      
      // 6. Fallback: utiliser le label du champ depuis chartDataConfig
      if (primaryDataSourceDef?.categoryFields?.length > 0) {
        const firstCategoryField = primaryDataSourceDef.categoryFields[0];
        return `${firstCategoryField.label} ${index + 1}`;
      }
      
      return `${primaryDataSourceDef?.label || 'Élément'} ${index + 1}`;
    };

    const xField = getFieldName('xField') || getFieldName('xAxis');
    const yField = getFieldName('yField') || getFieldName('yAxis');
    const nameField = getFieldName('nameField') || getFieldName('name') || getFieldName('category');
    const valueField = getFieldName('valueField') || getFieldName('value');
    
    const getParam = (key: string) => {
      const param = parameters[key];
      return param?.binding || param;
    };

    // Helper pour récupérer une valeur du dataset
    // Les données API utilisent les noms de paramètres (xAxis, yAxis) ou (xField, yField) comme clés
    // Essaie plusieurs conventions de nommage pour compatibilité
    const getValue = (item: any, field: string) => {
      return item[field] ?? item[field.toLowerCase()] ?? null;
    };
    
    // Helper spécialisé pour les champs mappés
    // Ordre de priorité: xAxis/yAxis (nouveau format) > xField/yField (ancien) > binding
    const getFieldValue = (item: any, paramName: string, bindingName: string) => {
      // Nouveau format: xAxis, yAxis, category, value
      const axisMapping: Record<string, string> = {
        'xField': 'xAxis',
        'yField': 'yAxis',
        'nameField': 'category',
        'valueField': 'value'
      };
      const newKey = axisMapping[paramName];
      if (newKey && item[newKey] !== undefined) {
        return item[newKey];
      }
      // Ancien format: xField, yField, etc.
      if (item[paramName] !== undefined) {
        return item[paramName];
      }
      // Binding direct (bucket, date, categoryId, etc.)
      if (bindingName && item[bindingName] !== undefined) {
        return item[bindingName];
      }
      return null;
    };

    const baseOptions: any = {
      tooltip: { trigger: 'item' },
      animation: true,
      animationDuration: 500,
    };

    // Auto-dériver les labels et unités depuis chartDataConfig
    const autoMetadata = getMetadataFromConfig(config);

    switch (chartType) {
      case 'line':
      case 'bar':
      case 'area': {
        const isHorizontal = echartsConfig.orientation === 'horizontal';
        const isStacked = echartsConfig.stacked;
        const isSmooth = echartsConfig.smooth !== false;
        const timeInterval = echartsConfig.timeInterval;
        // Utiliser les métadonnées auto-dérivées, avec fallback vers les valeurs manuelles si présentes
        const yAxisLabel = echartsConfig.yAxisLabel || autoMetadata.yAxisLabel;
        const yAxisUnit = echartsConfig.yAxisUnit || autoMetadata.yAxisUnit;
        const xAxisLabel = echartsConfig.xAxisLabel || autoMetadata.xAxisLabel || 'Période';
        // showValues désactivé par défaut pour line/area, activé pour bar
        const showValues = echartsConfig.showValues !== undefined ? echartsConfig.showValues : (chartType === 'bar');
        const showLegend = echartsConfig.showLegend !== undefined ? echartsConfig.showLegend : true;
        
        // Détection multi-séries : data avec seriesKey ou seriesLabel
        const hasMultiSeries = data.some(d => d.seriesKey || d.seriesLabel);
        
        if (hasMultiSeries) {
          // Group data by series
          const seriesMap = new Map<string, { label: string; data: any[] }>();
          for (const item of data) {
            const key = item.seriesKey || 'default';
            const label = item.seriesLabel || `Serie ${key}`;
            if (!seriesMap.has(key)) {
              seriesMap.set(key, { label, data: [] });
            }
            seriesMap.get(key)!.data.push(item);
          }
          
          // Collect all unique X values across all series
          const allXValues = new Set<string>();
          Array.from(seriesMap.values()).forEach(seriesData => {
            for (const d of seriesData.data) {
              const rawX = getFieldValue(d, 'xField', xField) || '';
              const formattedX = timeInterval ? formatDateByInterval(String(rawX), timeInterval) : String(rawX);
              allXValues.add(formattedX);
            }
          });
          const sortedXValues = Array.from(allXValues).sort();
          
          // Build series for each group
          const echartsSeries = Array.from(seriesMap.entries()).map(([key, seriesData], idx) => {
            // Map X values to their corresponding Y values
            const xToY = new Map<string, number>();
            for (const d of seriesData.data) {
              const rawX = getFieldValue(d, 'xField', xField) || '';
              const formattedX = timeInterval ? formatDateByInterval(String(rawX), timeInterval) : String(rawX);
              xToY.set(formattedX, getFieldValue(d, 'yField', yField) || 0);
            }
            
            // Align data to sorted X values (fill nulls for missing)
            const alignedData = sortedXValues.map(x => xToY.get(x) ?? null);
            
            return {
              name: seriesData.label,
              type: chartType === 'area' ? 'line' : chartType,
              data: alignedData,
              smooth: isSmooth,
              stack: isStacked ? 'total' : undefined,
              areaStyle: chartType === 'area' ? { opacity: 0.6 } : undefined,
              itemStyle: { color: CHART_COLORS[idx % CHART_COLORS.length] },
              emphasis: { focus: 'series' },
              label: {
                show: showValues,
                position: chartType === 'bar' ? (isHorizontal ? 'right' : 'top') : 'top',
                formatter: (params: any) => formatValue(params.value, yAxisUnit)
              }
            };
          });
          
          return {
            ...baseOptions,
            tooltip: { 
              trigger: 'axis',
              formatter: (params: any) => {
                if (!Array.isArray(params) || params.length === 0) return '';
                const xLabel = params[0].name;
                let tooltip = `<strong>${xLabel}</strong>`;
                for (const p of params) {
                  if (p.value !== null) {
                    tooltip += `<br/>${p.marker} ${p.seriesName}: ${formatValue(p.value, yAxisUnit)}`;
                  }
                }
                return tooltip;
              }
            },
            legend: { 
              show: showLegend,
              bottom: 0,
              left: 'center',
              type: 'scroll'
            },
            grid: { left: '3%', right: '4%', bottom: '15%', top: '10%', containLabel: true },
            xAxis: {
              type: isHorizontal ? 'value' : 'category',
              data: isHorizontal ? undefined : sortedXValues,
              name: isHorizontal ? '' : xAxisLabel,
              nameLocation: 'middle',
              nameGap: 25,
              axisLabel: { 
                rotate: echartsConfig.rotateLabels || 0,
                fontSize: 11
              }
            },
            yAxis: {
              type: isHorizontal ? 'category' : 'value',
              data: isHorizontal ? sortedXValues : undefined,
              name: isHorizontal ? '' : (yAxisUnit ? `${yAxisLabel} (${yAxisUnit})` : yAxisLabel),
              nameLocation: 'middle',
              nameGap: 50,
              axisLabel: {
                formatter: (value: number) => value
              }
            },
            series: echartsSeries
          };
        }
        
        // Single series (fallback original behavior)
        const xValues = data.map(d => {
          const rawValue = getFieldValue(d, 'xField', xField) || '';
          return timeInterval ? formatDateByInterval(String(rawValue), timeInterval) : rawValue;
        });
        const yValues = data.map(d => getFieldValue(d, 'yField', yField) || 0);
        
        // Utiliser le label auto-dérivé basé sur l'agrégation et le dataSource
        const seriesName = yAxisLabel || getSeriesLabel();
        
        return {
          ...baseOptions,
          tooltip: { 
            trigger: 'axis',
            formatter: (params: any) => {
              if (!Array.isArray(params) || params.length === 0) return '';
              const p = params[0];
              const value = formatValue(p.value, yAxisUnit);
              return `<strong>${p.name}</strong><br/>${p.seriesName}: ${value}`;
            }
          },
          legend: { 
            show: showLegend,
            bottom: 0,
            left: 'center',
            type: 'scroll'
          },
          grid: { left: '3%', right: '4%', bottom: '15%', top: '10%', containLabel: true },
          xAxis: {
            type: isHorizontal ? 'value' : 'category',
            data: isHorizontal ? undefined : xValues,
            name: isHorizontal ? '' : xAxisLabel,
            nameLocation: 'middle',
            nameGap: 25,
            axisLabel: { 
              rotate: echartsConfig.rotateLabels || 0,
              fontSize: 11
            }
          },
          yAxis: {
            type: isHorizontal ? 'category' : 'value',
            data: isHorizontal ? xValues : undefined,
            name: isHorizontal ? '' : (yAxisUnit ? `${yAxisLabel} (${yAxisUnit})` : yAxisLabel),
            nameLocation: 'middle',
            nameGap: 50,
            axisLabel: {
              formatter: (value: number) => value
            }
          },
          series: [{
            name: seriesName,
            type: chartType === 'area' ? 'line' : chartType,
            data: yValues,
            smooth: isSmooth,
            stack: isStacked ? 'total' : undefined,
            areaStyle: chartType === 'area' ? { opacity: 0.6 } : undefined,
            itemStyle: { color: echartsConfig.color || CHART_COLORS[0] },
            emphasis: { focus: 'series' },
            label: {
              show: showValues,
              position: chartType === 'bar' ? (isHorizontal ? 'right' : 'top') : 'top',
              formatter: (params: any) => formatValue(params.value, yAxisUnit)
            }
          }]
        };
      }

      case 'pie':
      case 'donut': {
        const isDonut = chartType === 'donut';
        const pieShowLegend = echartsConfig.showLegend !== undefined ? echartsConfig.showLegend : true;
        
        // Obtenir le label de la série depuis le dataSource
        const pieSeriesLabel = primaryDataSourceDef 
          ? `Répartition des ${primaryDataSourceDef.label.toLowerCase()}`
          : getSeriesLabel();
        
        return {
          ...baseOptions,
          legend: { 
            show: pieShowLegend,
            orient: 'vertical',
            left: 'left'
          },
          series: [{
            name: pieSeriesLabel,
            type: 'pie',
            radius: isDonut ? ['40%', '70%'] : '70%',
            center: ['50%', '50%'],
            data: data.map((d, i) => ({
              name: getItemLabel(d, i),
              value: getFieldValue(d, 'valueField', valueField) || getFieldValue(d, 'yField', yField) || 0,
              itemStyle: { color: CHART_COLORS[i % CHART_COLORS.length] }
            })),
            emphasis: {
              itemStyle: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: 'rgba(0, 0, 0, 0.5)'
              }
            },
            label: {
              show: echartsConfig.showLabels !== false,
              formatter: echartsConfig.showPercentage ? '{b}: {d}%' : '{b}: {c}'
            },
            labelLine: { show: echartsConfig.showLabels !== false }
          }]
        };
      }

      case 'scatter': {
        // Auto-dériver labels pour scatter depuis les field mappings ou chartDataConfig
        const scatterXLabel = getScatterFieldLabel(config, 'xField') || getFieldLabel('xField');
        const scatterYLabel = getScatterFieldLabel(config, 'yField') || getFieldLabel('yField');
        const scatterShowLegend = echartsConfig.showLegend !== undefined ? echartsConfig.showLegend : true;
        
        // Label de série basé sur le dataSource
        const scatterSeriesLabel = primaryDataSourceDef 
          ? primaryDataSourceDef.label 
          : getSeriesLabel();
        
        return {
          ...baseOptions,
          tooltip: { 
            trigger: 'item',
            formatter: (params: any) => {
              return `<strong>${scatterSeriesLabel}</strong><br/>${scatterXLabel}: ${params.value[0]}<br/>${scatterYLabel}: ${params.value[1]}`;
            }
          },
          legend: { show: scatterShowLegend },
          xAxis: { 
            type: 'value',
            name: scatterXLabel,
            nameLocation: 'middle',
            nameGap: 30
          },
          yAxis: { 
            type: 'value',
            name: scatterYLabel,
            nameLocation: 'middle',
            nameGap: 40
          },
          series: [{
            name: scatterSeriesLabel,
            type: 'scatter',
            symbolSize: echartsConfig.symbolSize || 10,
            data: data.map(d => [getFieldValue(d, 'xField', xField), getFieldValue(d, 'yField', yField)]),
            itemStyle: { color: echartsConfig.color || CHART_COLORS[0] }
          }]
        };
      }

      case 'gauge': {
        const value = getFieldValue(data[0], 'valueField', valueField) || getFieldValue(data[0], 'yField', yField) || 0;
        const max = echartsConfig.max || 100;
        const min = echartsConfig.min || 0;
        
        // Label auto-dérivé depuis le dataSource
        const gaugeLabel = getSeriesLabel();
        
        return {
          ...baseOptions,
          series: [{
            type: 'gauge',
            min,
            max,
            progress: { show: true, width: 18 },
            axisLine: { lineStyle: { width: 18 } },
            axisTick: { show: false },
            splitLine: { length: 15, lineStyle: { width: 2, color: '#999' } },
            axisLabel: { distance: 25, color: '#999', fontSize: 12 },
            anchor: { show: true, size: 25, itemStyle: { borderWidth: 2 } },
            title: { show: true, offsetCenter: [0, '70%'], fontSize: 14 },
            detail: {
              valueAnimation: true,
              fontSize: 24,
              offsetCenter: [0, '40%'],
              formatter: echartsConfig.unit ? `{value} ${echartsConfig.unit}` : '{value}'
            },
            data: [{ 
              value,
              name: gaugeLabel,
              itemStyle: { color: echartsConfig.color || CHART_COLORS[0] }
            }]
          }]
        };
      }

      case 'radar': {
        const names = data.map((d, i) => getItemLabel(d, i));
        const values = data.map(d => getFieldValue(d, 'valueField', valueField) || getFieldValue(d, 'yField', yField) || 0);
        const maxValue = Math.max(...values, 100);
        
        const indicators = names.map(name => ({ name, max: maxValue }));
        const radarShowLegend = echartsConfig.showLegend !== undefined ? echartsConfig.showLegend : true;
        
        // Label auto-dérivé depuis le dataSource
        const radarLabel = getSeriesLabel();
        
        return {
          ...baseOptions,
          legend: { show: radarShowLegend },
          radar: {
            indicator: indicators,
            shape: echartsConfig.shape || 'polygon'
          },
          series: [{
            type: 'radar',
            data: [{
              value: values,
              name: radarLabel,
              areaStyle: echartsConfig.fillArea ? { opacity: 0.3 } : undefined
            }],
            itemStyle: { color: echartsConfig.color || CHART_COLORS[0] }
          }]
        };
      }

      case 'heatmap': {
        const xCategories = Array.from(new Set(data.map(d => getFieldValue(d, 'xField', xField)))).filter(Boolean);
        const yCategories = Array.from(new Set(data.map(d => getFieldValue(d, 'yField', yField)))).filter(Boolean);
        const maxVal = Math.max(...data.map(d => getFieldValue(d, 'valueField', valueField) || 0), 1);
        const heatmapShowValues = echartsConfig.showValues !== undefined ? echartsConfig.showValues : true;
        
        return {
          ...baseOptions,
          tooltip: { position: 'top' },
          grid: { height: '60%', top: '10%' },
          xAxis: {
            type: 'category',
            data: xCategories,
            splitArea: { show: true }
          },
          yAxis: {
            type: 'category',
            data: yCategories,
            splitArea: { show: true }
          },
          visualMap: {
            min: 0,
            max: maxVal,
            calculable: true,
            orient: 'horizontal',
            left: 'center',
            bottom: '5%',
            inRange: {
              color: echartsConfig.colors || ['#f5f5f5', '#5470c6']
            }
          },
          series: [{
            type: 'heatmap',
            data: data.map(d => [
              xCategories.indexOf(getFieldValue(d, 'xField', xField)),
              yCategories.indexOf(getFieldValue(d, 'yField', yField)),
              getFieldValue(d, 'valueField', valueField) || 0
            ]),
            label: { show: heatmapShowValues },
            emphasis: {
              itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0, 0, 0, 0.5)' }
            }
          }]
        };
      }

      case 'funnel': {
        const funnelShowLegend = echartsConfig.showLegend !== undefined ? echartsConfig.showLegend : true;
        
        // Label auto-dérivé depuis le dataSource
        const funnelSeriesName = primaryDataSourceDef 
          ? `Entonnoir des ${primaryDataSourceDef.label.toLowerCase()}`
          : getSeriesLabel();
        
        return {
          ...baseOptions,
          legend: { show: funnelShowLegend },
          series: [{
            name: funnelSeriesName,
            type: 'funnel',
            left: '10%',
            width: '80%',
            sort: echartsConfig.sort || 'descending',
            orient: echartsConfig.orientation || 'vertical',
            label: {
              show: true,
              position: 'inside',
              formatter: echartsConfig.showPercentage ? '{b}: {d}%' : '{b}'
            },
            data: data.map((d, i) => ({
              name: getItemLabel(d, i),
              value: getFieldValue(d, 'valueField', valueField) || getFieldValue(d, 'yField', yField) || 0,
              itemStyle: { color: CHART_COLORS[i % CHART_COLORS.length] }
            }))
          }]
        };
      }

      case 'treemap': {
        // Label auto-dérivé depuis le dataSource
        const treemapSeriesName = primaryDataSourceDef 
          ? primaryDataSourceDef.label 
          : getSeriesLabel();
        
        return {
          ...baseOptions,
          series: [{
            name: treemapSeriesName,
            type: 'treemap',
            roam: false,
            data: data.map((d, i) => ({
              name: getItemLabel(d, i),
              value: getFieldValue(d, 'valueField', valueField) || getFieldValue(d, 'yField', yField) || 0,
              itemStyle: { color: CHART_COLORS[i % CHART_COLORS.length] }
            })),
            label: {
              show: true,
              formatter: '{b}'
            },
            breadcrumb: { show: echartsConfig.showBreadcrumb !== false }
          }]
        };
      }

      case 'sunburst': {
        // Label auto-dérivé depuis le dataSource
        const sunburstSeriesName = primaryDataSourceDef 
          ? primaryDataSourceDef.label 
          : getSeriesLabel();
        
        return {
          ...baseOptions,
          series: [{
            name: sunburstSeriesName,
            type: 'sunburst',
            radius: ['15%', '80%'],
            data: data.map((d, i) => ({
              name: getItemLabel(d, i),
              value: getFieldValue(d, 'valueField', valueField) || getFieldValue(d, 'yField', yField) || 0,
              itemStyle: { color: CHART_COLORS[i % CHART_COLORS.length] }
            })),
            label: {
              show: echartsConfig.showLabels !== false,
              rotate: 'radial'
            }
          }]
        };
      }

      case 'effectScatter': {
        // Auto-dériver labels pour effectScatter depuis chartDataConfig
        const effectXLabel = getFieldLabel('xField');
        const effectYLabel = getFieldLabel('yField');
        const effectSeriesName = primaryDataSourceDef 
          ? primaryDataSourceDef.label 
          : getSeriesLabel();
        
        return {
          ...baseOptions,
          tooltip: { 
            trigger: 'item',
            formatter: (params: any) => {
              return `<strong>${effectSeriesName}</strong><br/>${effectXLabel}: ${params.value[0]}<br/>${effectYLabel}: ${params.value[1]}`;
            }
          },
          xAxis: { 
            type: 'value',
            name: effectXLabel,
            nameLocation: 'middle',
            nameGap: 30
          },
          yAxis: { 
            type: 'value',
            name: effectYLabel,
            nameLocation: 'middle',
            nameGap: 40
          },
          series: [{
            name: effectSeriesName,
            type: 'effectScatter',
            symbolSize: (val: any) => Math.min(Math.max(val[2] || 10, 5), 50),
            data: data.map(d => [
              getFieldValue(d, 'xField', xField) || 0,
              getFieldValue(d, 'yField', yField) || 0,
              getFieldValue(d, 'valueField', valueField) || 10
            ]),
            rippleEffect: {
              brushType: 'stroke',
              scale: 3
            },
            itemStyle: { 
              color: echartsConfig.color || CHART_COLORS[0],
              shadowBlur: 10,
              shadowColor: 'rgba(0, 0, 0, 0.3)'
            }
          }]
        };
      }

      case 'boxplot': {
        const categories = Array.from(new Set(data.map(d => getFieldValue(d, 'xField', xField) || getFieldValue(d, 'nameField', nameField))));
        const boxplotData = categories.map(cat => {
          const values = data
            .filter(d => (getFieldValue(d, 'xField', xField) || getFieldValue(d, 'nameField', nameField)) === cat)
            .map(d => getFieldValue(d, 'yField', yField) || getFieldValue(d, 'valueField', valueField) || 0)
            .sort((a, b) => a - b);
          
          if (values.length === 0) return [0, 0, 0, 0, 0];
          
          const min = values[0];
          const max = values[values.length - 1];
          const q1 = values[Math.floor(values.length * 0.25)];
          const median = values[Math.floor(values.length * 0.5)];
          const q3 = values[Math.floor(values.length * 0.75)];
          
          return [min, q1, median, q3, max];
        });

        return {
          ...baseOptions,
          tooltip: { trigger: 'item' },
          xAxis: {
            type: 'category',
            data: categories,
            axisLabel: { rotate: echartsConfig.rotateLabels || 0 }
          },
          yAxis: {
            type: 'value',
            name: echartsConfig.yAxisLabel || ''
          },
          series: [{
            name: getParam('label') || 'Distribution',
            type: 'boxplot',
            data: boxplotData,
            itemStyle: { color: echartsConfig.color || CHART_COLORS[0] }
          }]
        };
      }

      case 'candlestick': {
        const candleData = data.map(d => [
          getValue(d, 'open') || 0,
          getValue(d, 'close') || 0,
          getValue(d, 'low') || getValue(d, 'high') || 0,
          getValue(d, 'high') || getValue(d, 'low') || 0
        ]);
        const dates = data.map(d => getFieldValue(d, 'xField', xField) || getValue(d, 'date') || '');

        return {
          ...baseOptions,
          tooltip: { trigger: 'axis' },
          xAxis: {
            type: 'category',
            data: dates,
            axisLabel: { rotate: echartsConfig.rotateLabels || 45 }
          },
          yAxis: {
            type: 'value',
            scale: true
          },
          series: [{
            name: getParam('label') || 'OHLC',
            type: 'candlestick',
            data: candleData,
            itemStyle: {
              color: '#ec0000',
              color0: '#00da3c',
              borderColor: '#ec0000',
              borderColor0: '#00da3c'
            }
          }]
        };
      }

      case 'parallel': {
        const dimensions = Object.keys(data[0] || {}).filter(k => typeof data[0][k] === 'number');
        
        return {
          ...baseOptions,
          parallelAxis: dimensions.map((dim, i) => ({
            dim: i,
            name: dim,
            type: 'value'
          })),
          parallel: {
            left: '5%',
            right: '15%',
            parallelAxisDefault: {
              type: 'value',
              nameLocation: 'end',
              nameGap: 20
            }
          },
          series: [{
            type: 'parallel',
            lineStyle: {
              width: 1,
              opacity: 0.5
            },
            data: data.map((d, i) => ({
              value: dimensions.map(dim => getValue(d, dim) || 0),
              lineStyle: { color: CHART_COLORS[i % CHART_COLORS.length] }
            }))
          }]
        };
      }

      case 'sankey': {
        const nodes: { name: string }[] = [];
        const nodeSet = new Set<string>();
        
        data.forEach(d => {
          const source = getValue(d, 'source') || getFieldValue(d, 'xField', xField);
          const target = getValue(d, 'target') || getFieldValue(d, 'yField', yField);
          if (source && !nodeSet.has(source)) {
            nodeSet.add(source);
            nodes.push({ name: source });
          }
          if (target && !nodeSet.has(target)) {
            nodeSet.add(target);
            nodes.push({ name: target });
          }
        });

        const links = data.map(d => ({
          source: getValue(d, 'source') || getFieldValue(d, 'xField', xField) || '',
          target: getValue(d, 'target') || getFieldValue(d, 'yField', yField) || '',
          value: getFieldValue(d, 'valueField', valueField) || getValue(d, 'value') || 1
        })).filter(l => l.source && l.target);

        return {
          ...baseOptions,
          tooltip: { trigger: 'item' },
          series: [{
            type: 'sankey',
            layout: 'none',
            emphasis: { focus: 'adjacency' },
            data: nodes,
            links: links,
            lineStyle: { color: 'gradient', curveness: 0.5 }
          }]
        };
      }

      case 'graph': {
        const graphNodes = data.map((d, i) => ({
          id: String(getValue(d, 'id') || getFieldValue(d, 'nameField', nameField) || i),
          name: getFieldValue(d, 'nameField', nameField) || getValue(d, 'name') || `Node ${i + 1}`,
          value: getFieldValue(d, 'valueField', valueField) || 10,
          symbolSize: Math.min(Math.max(getFieldValue(d, 'valueField', valueField) || 20, 10), 50),
          itemStyle: { color: CHART_COLORS[i % CHART_COLORS.length] }
        }));

        const graphLinks = data
          .filter(d => getValue(d, 'source') && getValue(d, 'target'))
          .map(d => ({
            source: String(getValue(d, 'source')),
            target: String(getValue(d, 'target'))
          }));

        return {
          ...baseOptions,
          tooltip: {},
          series: [{
            type: 'graph',
            layout: echartsConfig.layout || 'force',
            roam: true,
            data: graphNodes,
            links: graphLinks,
            force: {
              repulsion: 100,
              edgeLength: 50
            },
            label: {
              show: true,
              position: 'right'
            },
            lineStyle: { 
              curveness: 0.3,
              opacity: 0.7
            }
          }]
        };
      }

      case 'pictorialBar': {
        const xValues = data.map(d => getFieldValue(d, 'xField', xField) || getFieldValue(d, 'nameField', nameField) || '');
        const yValues = data.map(d => getFieldValue(d, 'yField', yField) || getFieldValue(d, 'valueField', valueField) || 0);
        const maxVal = Math.max(...yValues, 1);

        return {
          ...baseOptions,
          tooltip: { trigger: 'axis' },
          xAxis: {
            type: 'category',
            data: xValues,
            axisLabel: { rotate: echartsConfig.rotateLabels || 0 }
          },
          yAxis: {
            type: 'value',
            name: echartsConfig.yAxisLabel || ''
          },
          series: [{
            name: getParam('label') || 'Données',
            type: 'pictorialBar',
            symbol: echartsConfig.symbol || 'roundRect',
            symbolRepeat: true,
            symbolSize: ['80%', 8],
            symbolMargin: 2,
            data: yValues.map((v, i) => ({
              value: v,
              symbolSize: ['80%', Math.max(6, (v / maxVal) * 10)],
              itemStyle: { color: CHART_COLORS[i % CHART_COLORS.length] }
            }))
          }]
        };
      }

      case 'themeRiver': {
        const themes = Array.from(new Set(data.map(d => getValue(d, 'theme') || getFieldValue(d, 'nameField', nameField))));
        const riverData = data.map(d => [
          getFieldValue(d, 'xField', xField) || getValue(d, 'date') || '',
          getFieldValue(d, 'valueField', valueField) || getFieldValue(d, 'yField', yField) || 0,
          getValue(d, 'theme') || getFieldValue(d, 'nameField', nameField) || ''
        ]);

        return {
          ...baseOptions,
          tooltip: { trigger: 'axis' },
          singleAxis: {
            type: 'time',
            left: '5%',
            right: '5%'
          },
          series: [{
            type: 'themeRiver',
            emphasis: { itemStyle: { shadowBlur: 20, shadowColor: 'rgba(0, 0, 0, 0.8)' } },
            data: riverData,
            label: { show: false }
          }]
        };
      }

      case 'tree': {
        const buildTree = (items: any[], parentId: any = null): any[] => {
          return items
            .filter(item => getValue(item, 'parentId') === parentId)
            .map((item, i) => ({
              name: getFieldValue(item, 'nameField', nameField) || getValue(item, 'name') || `Node ${i + 1}`,
              value: getFieldValue(item, 'valueField', valueField) || 1,
              children: buildTree(items, getValue(item, 'id'))
            }));
        };

        const treeData = data.length > 0 && getValue(data[0], 'parentId') !== undefined
          ? buildTree(data)
          : data.map((d, i) => ({
              name: getFieldValue(d, 'nameField', nameField) || getFieldValue(d, 'xField', xField) || `Node ${i + 1}`,
              value: getFieldValue(d, 'valueField', valueField) || getFieldValue(d, 'yField', yField) || 1,
              children: []
            }));

        return {
          ...baseOptions,
          tooltip: { trigger: 'item' },
          series: [{
            type: 'tree',
            data: treeData.length > 0 ? [{ name: 'Root', children: treeData }] : [],
            top: '5%',
            bottom: '5%',
            layout: 'orthogonal',
            symbol: 'emptyCircle',
            symbolSize: 8,
            orient: echartsConfig.orientation === 'vertical' ? 'TB' : 'LR',
            label: {
              position: 'left',
              rotate: 0,
              align: 'right',
              fontSize: 11
            },
            leaves: {
              label: { position: 'right', align: 'left' }
            },
            expandAndCollapse: true,
            animationDuration: 550,
            animationDurationUpdate: 750
          }]
        };
      }

      default:
        return null;
    }
  }, [config, data, metadata]);

  if (loading) {
    return (
      <Card className={className}>
        <CardContent className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className={className}>
        <CardContent className="flex items-center justify-center h-64">
          <p className="text-sm text-destructive">{error}</p>
        </CardContent>
      </Card>
    );
  }

  if (!config) {
    return null;
  }

  const title = chartTitle || config.name;
  const showControls = !previewData && (onEdit || onDelete || onExpand);

  return (
    <Card className={className}>
      {title && (
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">{title}</CardTitle>
            {showControls && (
              <div className="flex items-center gap-2">
                {onExpand && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={onExpand}
                  >
                    <Maximize2 className="h-4 w-4" />
                  </Button>
                )}
                {(onEdit || onDelete) && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {onEdit && (
                        <DropdownMenuItem onClick={onEdit}>
                          <Pencil className="h-4 w-4 mr-2" />
                          Modifier
                        </DropdownMenuItem>
                      )}
                      {onDelete && (
                        <DropdownMenuItem onClick={onDelete} className="text-destructive">
                          <Trash2 className="h-4 w-4 mr-2" />
                          Supprimer
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
            )}
          </div>
        </CardHeader>
      )}
      <CardContent className="h-64">
        {chartOptions ? (
          <ReactECharts
            option={chartOptions}
            style={{ height: '100%', width: '100%' }}
            opts={{ renderer: 'canvas' }}
            notMerge={true}
          />
        ) : (
          <div className="flex items-center justify-center h-full">
            <p className="text-sm text-muted-foreground">
              {data.length === 0 ? 'Aucune donnee disponible' : 'Type de graphique non supporte'}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
