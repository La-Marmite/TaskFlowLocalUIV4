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

interface DynamicChartProps {
  chartKey?: string;
  chartTitle?: string;
  className?: string;
  previewData?: {
    config: any;
    dataset: any[];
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
  
  const months = ['Jan', 'Fev', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Aout', 'Sept', 'Oct', 'Nov', 'Dec'];
  const str = String(dateStr);
  
  try {
    // Handle ISO week format: "2025-W48" or "2025-W08"
    const weekMatch = str.match(/^(\d{4})-W(\d{1,2})$/);
    if (weekMatch) {
      const year = weekMatch[1].slice(-2);
      const week = parseInt(weekMatch[2], 10);
      return `S${week} ${year}`;
    }
    
    // Handle ISO month format: "2025-01" or "2025-11"
    const monthMatch = str.match(/^(\d{4})-(\d{2})$/);
    if (monthMatch) {
      const year = monthMatch[1].slice(-2);
      const monthIndex = parseInt(monthMatch[2], 10) - 1;
      if (monthIndex >= 0 && monthIndex < 12) {
        return `${months[monthIndex]} ${year}`;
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
          return `S${weekNum} ${date.getFullYear().toString().slice(-2)}`;
        case 'month':
          return `${months[date.getMonth()]} ${date.getFullYear().toString().slice(-2)}`;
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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (previewData) {
      setConfig(previewData.config || {});
      setData(previewData.dataset || []);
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
    
    const getFieldName = (parameter: string): string => {
      const mapping = (fieldMappings as FieldMapping[]).find(m => m.parameter === parameter);
      return mapping?.bindingExpression || parameter;
    };

    const xField = getFieldName('xField');
    const yField = getFieldName('yField');
    const nameField = getFieldName('nameField');
    const valueField = getFieldName('valueField');
    
    const getParam = (key: string) => {
      const param = parameters[key];
      return param?.binding || param;
    };

    const getValue = (item: any, field: string) => {
      return item[field] ?? item[field.toLowerCase()] ?? null;
    };

    const baseOptions: any = {
      tooltip: { trigger: 'item' },
      animation: true,
      animationDuration: 500,
    };

    switch (chartType) {
      case 'line':
      case 'bar':
      case 'area': {
        const isHorizontal = echartsConfig.orientation === 'horizontal';
        const isStacked = echartsConfig.stacked;
        const isSmooth = echartsConfig.smooth !== false;
        const timeInterval = echartsConfig.timeInterval;
        const yAxisLabel = echartsConfig.yAxisLabel || '';
        const yAxisUnit = echartsConfig.yAxisUnit || '';
        
        const xValues = data.map(d => {
          const rawValue = getValue(d, xField) || '';
          return timeInterval ? formatDateByInterval(String(rawValue), timeInterval) : rawValue;
        });
        const yValues = data.map(d => getValue(d, yField) || 0);
        
        const seriesName = yAxisLabel || getParam('label') || 'Valeur';
        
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
          legend: { show: echartsConfig.showLegend !== false },
          grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
          xAxis: {
            type: isHorizontal ? 'value' : 'category',
            data: isHorizontal ? undefined : xValues,
            axisLabel: { 
              rotate: echartsConfig.rotateLabels || 0,
              fontSize: 11
            }
          },
          yAxis: {
            type: isHorizontal ? 'category' : 'value',
            data: isHorizontal ? xValues : undefined,
            name: isHorizontal ? '' : yAxisLabel,
            nameLocation: 'middle',
            nameGap: 40,
            axisLabel: {
              formatter: (value: number) => yAxisUnit ? `${value} ${yAxisUnit}` : value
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
              show: echartsConfig.showValues,
              position: chartType === 'bar' ? (isHorizontal ? 'right' : 'top') : 'top',
              formatter: (params: any) => formatValue(params.value, yAxisUnit)
            }
          }]
        };
      }

      case 'pie':
      case 'donut': {
        const isDonut = chartType === 'donut';
        return {
          ...baseOptions,
          legend: { 
            show: echartsConfig.showLegend !== false,
            orient: 'vertical',
            left: 'left'
          },
          series: [{
            name: getParam('label') || 'Repartition',
            type: 'pie',
            radius: isDonut ? ['40%', '70%'] : '70%',
            center: ['50%', '50%'],
            data: data.map((d, i) => ({
              name: getValue(d, nameField) || getValue(d, xField) || `Item ${i + 1}`,
              value: getValue(d, valueField) || getValue(d, yField) || 0,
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
        return {
          ...baseOptions,
          tooltip: { trigger: 'item' },
          xAxis: { 
            type: 'value',
            name: echartsConfig.xAxisLabel || ''
          },
          yAxis: { 
            type: 'value',
            name: echartsConfig.yAxisLabel || ''
          },
          series: [{
            name: getParam('label') || 'Donnees',
            type: 'scatter',
            symbolSize: echartsConfig.symbolSize || 10,
            data: data.map(d => [getValue(d, xField), getValue(d, yField)]),
            itemStyle: { color: echartsConfig.color || CHART_COLORS[0] }
          }]
        };
      }

      case 'gauge': {
        const value = getValue(data[0], valueField) || getValue(data[0], yField) || 0;
        const max = echartsConfig.max || 100;
        const min = echartsConfig.min || 0;
        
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
              name: getParam('label') || '',
              itemStyle: { color: echartsConfig.color || CHART_COLORS[0] }
            }]
          }]
        };
      }

      case 'radar': {
        const names = data.map((d, i) => getValue(d, nameField) || getValue(d, xField) || `Dim ${i + 1}`);
        const values = data.map(d => getValue(d, valueField) || getValue(d, yField) || 0);
        const maxValue = Math.max(...values, 100);
        
        const indicators = names.map(name => ({ name, max: maxValue }));
        
        return {
          ...baseOptions,
          legend: { show: echartsConfig.showLegend !== false },
          radar: {
            indicator: indicators,
            shape: echartsConfig.shape || 'polygon'
          },
          series: [{
            type: 'radar',
            data: [{
              value: values,
              name: getParam('label') || 'Donnees',
              areaStyle: echartsConfig.fillArea ? { opacity: 0.3 } : undefined
            }],
            itemStyle: { color: echartsConfig.color || CHART_COLORS[0] }
          }]
        };
      }

      case 'heatmap': {
        const xCategories = Array.from(new Set(data.map(d => getValue(d, xField)))).filter(Boolean);
        const yCategories = Array.from(new Set(data.map(d => getValue(d, yField)))).filter(Boolean);
        const maxVal = Math.max(...data.map(d => getValue(d, valueField) || 0), 1);
        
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
              xCategories.indexOf(getValue(d, xField)),
              yCategories.indexOf(getValue(d, yField)),
              getValue(d, valueField) || 0
            ]),
            label: { show: echartsConfig.showValues },
            emphasis: {
              itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0, 0, 0, 0.5)' }
            }
          }]
        };
      }

      case 'funnel': {
        return {
          ...baseOptions,
          legend: { show: echartsConfig.showLegend !== false },
          series: [{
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
              name: getValue(d, nameField) || getValue(d, xField) || `Etape ${i + 1}`,
              value: getValue(d, valueField) || getValue(d, yField) || 0,
              itemStyle: { color: CHART_COLORS[i % CHART_COLORS.length] }
            }))
          }]
        };
      }

      case 'treemap': {
        return {
          ...baseOptions,
          series: [{
            type: 'treemap',
            roam: false,
            data: data.map((d, i) => ({
              name: getValue(d, nameField) || getValue(d, xField) || `Item ${i + 1}`,
              value: getValue(d, valueField) || getValue(d, yField) || 0,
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
        return {
          ...baseOptions,
          series: [{
            type: 'sunburst',
            radius: ['15%', '80%'],
            data: data.map((d, i) => ({
              name: getValue(d, nameField) || getValue(d, xField) || `Item ${i + 1}`,
              value: getValue(d, valueField) || getValue(d, yField) || 0,
              itemStyle: { color: CHART_COLORS[i % CHART_COLORS.length] }
            })),
            label: {
              show: echartsConfig.showLabels !== false,
              rotate: 'radial'
            }
          }]
        };
      }

      default:
        return null;
    }
  }, [config, data]);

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
