import { db } from "../db";
import { 
  chartConfigs, 
  chartSeries, 
  chartDataSources, 
  chartFieldMappings,
  tasks,
  walletTransactions,
  sleepSessions,
  medications,
  rewards,
  notes,
  debts,
  calendarEvents,
  xpStats,
  categories,
  subcategories,
  wheelSpins,
  activeRewards,
  medicationTypes,
  doseOptions
} from "../../shared/schema";
import { eq, and, gte, lte, sql, desc, count } from "drizzle-orm";
import { Parser } from 'expr-eval';

interface ChartConfigWithRelations {
  config: any;
  series: any[];
  dataSources: any[];
  fieldMappings: any[];
}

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

interface ResolvedChartData {
  config: any;
  dataset: any[];
  metadata: {
    totalRecords: number;
    resolvedAt: string;
    resolvedLookups?: ResolvedLookups;
  };
}

export class ChartResolver {
  
  async getChartConfig(chartKey: string): Promise<ChartConfigWithRelations | null> {
    const config = await db.query.chartConfigs.findFirst({
      where: eq(chartConfigs.key, chartKey),
    });

    if (!config) return null;

    const [seriesList, dataSourcesList, mappingsList] = await Promise.all([
      db.query.chartSeries.findMany({
        where: eq(chartSeries.chartId, config.id),
        orderBy: (series: any, { asc }: any) => [asc(series.displayOrder)],
      }),
      db.query.chartDataSources.findMany({
        where: eq(chartDataSources.chartId, config.id),
      }),
      db.query.chartFieldMappings.findMany({
        where: eq(chartFieldMappings.chartId, config.id),
      }),
    ]);

    return {
      config,
      series: seriesList,
      dataSources: dataSourcesList,
      fieldMappings: mappingsList,
    };
  }

  async resolveChart(chartKey: string): Promise<ResolvedChartData | null> {
    const chartConfig = await this.getChartConfig(chartKey);
    if (!chartConfig) return null;

    const resolvedData = await this.resolveDataSources(chartConfig);
    const transformedData = await this.applyTransformations(resolvedData, chartConfig);
    const mappedData = await this.applyFieldMappings(transformedData, chartConfig);

    const parameters = this.buildParametersFromMappings(chartConfig.fieldMappings);
    
    const resolvedLookups = await this.fetchDynamicLookups(chartConfig);

    return {
      config: {
        ...chartConfig.config,
        parameters,
      },
      dataset: mappedData,
      metadata: {
        totalRecords: mappedData.length,
        resolvedAt: new Date().toISOString(),
        resolvedLookups,
      },
    };
  }

  // Preview mode: resolve chart from temporary config without DB persistence
  async resolveChartFromPreviewConfig(tempConfig: ChartConfigWithRelations): Promise<ResolvedChartData | null> {
    const resolvedData = await this.resolveDataSources(tempConfig);
    const transformedData = await this.applyTransformations(resolvedData, tempConfig);
    const mappedData = await this.applyFieldMappings(transformedData, tempConfig);

    const parameters = this.buildParametersFromMappings(tempConfig.fieldMappings);
    
    const resolvedLookups = await this.fetchDynamicLookups(tempConfig);

    return {
      config: {
        ...tempConfig.config,
        parameters,
      },
      dataset: mappedData,
      metadata: {
        totalRecords: mappedData.length,
        resolvedAt: new Date().toISOString(),
        resolvedLookups,
      },
    };
  }
  
  private async fetchDynamicLookups(chartConfig: ChartConfigWithRelations): Promise<ResolvedLookups> {
    const lookups: ResolvedLookups = {};
    const neededLookups = new Set<string>();
    
    for (const dataSource of chartConfig.dataSources) {
      const sourceType = dataSource.sourceType;
      if (['tasks', 'notes', 'subcategories', 'wallet_transactions', 'calendar_events', 'medications'].includes(sourceType)) {
        neededLookups.add('categories');
      }
      if (['tasks', 'notes', 'calendar_events', 'medications'].includes(sourceType)) {
        neededLookups.add('subcategories');
      }
      if (sourceType === 'medications') {
        neededLookups.add('medicationTypes');
        neededLookups.add('doseOptions');
      }
      if (sourceType === 'rewards_won') {
        neededLookups.add('rewards');
      }
    }
    
    const fetchPromises: Promise<void>[] = [];
    
    if (neededLookups.has('categories')) {
      fetchPromises.push(
        db.select({ id: categories.id, name: categories.name })
          .from(categories)
          .then(rows => {
            lookups.categories = {};
            for (const row of rows) {
              lookups.categories[row.id] = row.name;
            }
          })
      );
    }
    
    if (neededLookups.has('subcategories')) {
      fetchPromises.push(
        db.select({ id: subcategories.id, name: subcategories.name })
          .from(subcategories)
          .then(rows => {
            lookups.subcategories = {};
            for (const row of rows) {
              lookups.subcategories[row.id] = row.name;
            }
          })
      );
    }
    
    if (neededLookups.has('medicationTypes')) {
      fetchPromises.push(
        db.select({ id: medicationTypes.id, name: medicationTypes.name })
          .from(medicationTypes)
          .then(rows => {
            lookups.medicationTypes = {};
            for (const row of rows) {
              lookups.medicationTypes[row.id] = row.name;
            }
          })
      );
    }
    
    if (neededLookups.has('doseOptions')) {
      fetchPromises.push(
        db.select({ id: doseOptions.id, name: doseOptions.name })
          .from(doseOptions)
          .then(rows => {
            lookups.doseOptions = {};
            for (const row of rows) {
              lookups.doseOptions[row.id] = row.name;
            }
          })
      );
    }
    
    if (neededLookups.has('rewards')) {
      fetchPromises.push(
        db.select({ id: rewards.id, name: rewards.name })
          .from(rewards)
          .then(rows => {
            lookups.rewards = {};
            for (const row of rows) {
              lookups.rewards[row.id] = row.name;
            }
          })
      );
    }
    
    await Promise.all(fetchPromises);
    
    return lookups;
  }

  private buildParametersFromMappings(fieldMappings: any[]): Record<string, any> {
    const parameters: Record<string, any> = {};
    
    for (const mapping of fieldMappings) {
      parameters[mapping.parameter] = {
        key: mapping.parameter,
        binding: mapping.bindingExpression,
        formatter: mapping.formatter,
        aggregation: mapping.aggregation
      };
    }
    
    return parameters;
  }

  private async resolveDataSources(chartConfig: ChartConfigWithRelations): Promise<Map<string, any[]>> {
    const dataMap = new Map<string, any[]>();

    for (const dataSource of chartConfig.dataSources) {
      // Merge query params with filters for comprehensive filtering
      const params = {
        ...dataSource.queryParams || {},
        ...dataSource.filters || {}
      };
      
      const data = await this.fetchDataFromSource(
        dataSource.sourceType,
        params
      );
      dataMap.set(dataSource.id, data);
    }

    return dataMap;
  }

  private async fetchDataFromSource(sourceType: string, queryParams: any): Promise<any[]> {
    switch (sourceType) {
      case 'tasks':
        return this.fetchTasks(queryParams);
      case 'wallet_transactions':
        return this.fetchWalletTransactions(queryParams);
      case 'sleep_sessions':
        return this.fetchSleepSessions(queryParams);
      case 'medications':
        return this.fetchMedications(queryParams);
      case 'rewards':
        return this.fetchRewards(queryParams);
      case 'notes':
        return this.fetchNotes(queryParams);
      case 'debts':
        return this.fetchDebts(queryParams);
      case 'calendar_events':
        return this.fetchCalendarEvents(queryParams);
      case 'xp_stats':
        return this.fetchXpStats(queryParams);
      case 'categories':
        return this.fetchCategories(queryParams);
      case 'subcategories':
        return this.fetchSubcategories(queryParams);
      case 'wheel_spins':
        return this.fetchWheelSpins(queryParams);
      case 'active_rewards':
        return this.fetchActiveRewards(queryParams);
      case 'rewards_won':
        return this.fetchRewardsWon(queryParams);
      case 'custom':
        return this.fetchCustomData(queryParams);
      default:
        console.warn(`Unknown source type: ${sourceType}`);
        return [];
    }
  }

  private async fetchCustomData(params: any): Promise<any[]> {
    if (params.staticData) {
      return Array.isArray(params.staticData) ? params.staticData : [];
    }
    
    if (params.namedQuery) {
      return this.executeNamedQuery(params.namedQuery, params.queryParameters || {});
    }
    
    return [];
  }

  private async executeNamedQuery(queryName: string, parameters: any): Promise<any[]> {
    const namedQueries: Record<string, (params: any) => Promise<any[]>> = {
      'top_categories_by_xp': async (params) => {
        const limit = params.limit || 5;
        const result = await db
          .select({
            categoryId: tasks.categoryId,
            totalXp: sql<number>`SUM(${tasks.xp})`.as('total_xp'),
            taskCount: count(tasks.id).as('task_count'),
          })
          .from(tasks)
          .where(eq(tasks.status, 'completed'))
          .groupBy(tasks.categoryId)
          .orderBy(desc(sql`SUM(${tasks.xp})`))
          .limit(limit);
        return result as any[];
      },
      
      'weekly_task_summary': async (params) => {
        const weeks = params.weeks || 6;
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - (weeks * 7));
        
        const result = await db
          .select({
            week: sql<string>`DATE_TRUNC('week', ${tasks.completedAt})`.as('week'),
            totalTasks: count(tasks.id).as('total_tasks'),
            totalXp: sql<number>`SUM(${tasks.xp})`.as('total_xp'),
          })
          .from(tasks)
          .where(and(
            eq(tasks.status, 'completed'),
            gte(tasks.completedAt, startDate)
          ))
          .groupBy(sql`DATE_TRUNC('week', ${tasks.completedAt})`)
          .orderBy(sql`DATE_TRUNC('week', ${tasks.completedAt})`);
        return result as any[];
      },
      
      'transaction_summary_by_type': async (params) => {
        const result = await db
          .select({
            type: walletTransactions.type,
            pointType: walletTransactions.pointType,
            total: sql<number>`SUM(${walletTransactions.amount})`.as('total'),
            count: count(walletTransactions.id).as('count'),
          })
          .from(walletTransactions)
          .groupBy(walletTransactions.type, walletTransactions.pointType);
        return result as any[];
      },
    };

    const queryFn = namedQueries[queryName];
    if (!queryFn) {
      console.warn(`Unknown named query: ${queryName}`);
      return [];
    }

    try {
      return await queryFn(parameters);
    } catch (error) {
      console.error(`Named query execution failed: ${queryName}`, error);
      return [];
    }
  }

  private async fetchTasks(params: any): Promise<any[]> {
    const conditions: any[] = [];
    
    // Status filter
    if (params.status) {
      conditions.push(eq(tasks.status, params.status));
    }
    
    // Point type filter
    if (params.pointType) {
      conditions.push(eq(tasks.pointType, params.pointType));
    }
    
    // Category filter
    if (params.categoryId) {
      conditions.push(eq(tasks.categoryId, params.categoryId));
    }
    
    // Date range filter
    if (params.dateFrom || params.dateTo) {
      if (params.dateFrom) {
        conditions.push(gte(tasks.createdAt, new Date(params.dateFrom)));
      }
      if (params.dateTo) {
        conditions.push(lte(tasks.createdAt, new Date(params.dateTo)));
      }
    }
    
    if (params.dateRange) {
      const range = this.parseDateRange(params.dateRange);
      if (range.start && range.end) {
        conditions.push(gte(tasks.createdAt, range.start));
        conditions.push(lte(tasks.createdAt, range.end));
      }
    }

    let query = db.select().from(tasks);
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }

    return await query;
  }

  private async fetchWalletTransactions(params: any): Promise<any[]> {
    const conditions: any[] = [];
    
    // Transaction type filter (earn/spend)
    if (params.transactionType) {
      conditions.push(eq(walletTransactions.type, params.transactionType));
    }
    
    // Legacy support for "type" parameter
    if (params.type) {
      conditions.push(eq(walletTransactions.type, params.type));
    }
    
    // Point type filter (ticket/coin)
    if (params.pointType) {
      conditions.push(eq(walletTransactions.pointType, params.pointType));
    }

    // Date range filter
    if (params.dateFrom || params.dateTo) {
      if (params.dateFrom) {
        conditions.push(gte(walletTransactions.createdAt, new Date(params.dateFrom)));
      }
      if (params.dateTo) {
        conditions.push(lte(walletTransactions.createdAt, new Date(params.dateTo)));
      }
    }
    
    if (params.dateRange) {
      const range = this.parseDateRange(params.dateRange);
      if (range.start && range.end) {
        conditions.push(gte(walletTransactions.createdAt, range.start));
        conditions.push(lte(walletTransactions.createdAt, range.end));
      }
    }

    let query = db.select().from(walletTransactions);
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }

    return await query;
  }

  private async fetchSleepSessions(params: any): Promise<any[]> {
    let query = db.select().from(sleepSessions);
    
    if (params.dateRange) {
      const range = this.parseDateRange(params.dateRange);
      if (range.start && range.end) {
        query = query.where(
          and(
            gte(sleepSessions.sleepDate, range.start),
            lte(sleepSessions.sleepDate, range.end)
          )
        ) as any;
      }
    }

    return await query;
  }

  private async fetchMedications(params: any): Promise<any[]> {
    const conditions: any[] = [];
    
    // Medication type filter
    if (params.medicationTypeId) {
      conditions.push(eq(medications.medicationTypeId, params.medicationTypeId));
    }
    
    // Point type filter
    if (params.pointType) {
      conditions.push(eq(medications.pointType, params.pointType));
    }
    
    // Date range filter
    if (params.dateFrom || params.dateTo) {
      if (params.dateFrom) {
        conditions.push(gte(medications.medicationDate, new Date(params.dateFrom)));
      }
      if (params.dateTo) {
        conditions.push(lte(medications.medicationDate, new Date(params.dateTo)));
      }
    }
    
    if (params.dateRange) {
      const range = this.parseDateRange(params.dateRange);
      if (range.start && range.end) {
        conditions.push(gte(medications.medicationDate, range.start));
        conditions.push(lte(medications.medicationDate, range.end));
      }
    }

    let query = db.select().from(medications);
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }

    return await query;
  }

  private async fetchRewards(params: any): Promise<any[]> {
    let query = db.select().from(rewards);
    
    if (params.isActive !== undefined) {
      query = query.where(eq(rewards.isActive, params.isActive)) as any;
    }

    return await query;
  }

  private async fetchNotes(params: any): Promise<any[]> {
    let query = db.select().from(notes);
    
    if (params.isFavorite !== undefined) {
      query = query.where(eq(notes.isFavorite, params.isFavorite)) as any;
    }

    return await query;
  }

  private async fetchDebts(params: any): Promise<any[]> {
    const conditions: any[] = [];
    
    // Debt type filter (owed/lent)
    if (params.debtType) {
      conditions.push(eq(debts.type, params.debtType));
    }
    
    // Status filter
    if (params.status) {
      conditions.push(eq(debts.status, params.status));
    }
    
    // Date range filter
    if (params.dateFrom || params.dateTo) {
      if (params.dateFrom) {
        conditions.push(gte(debts.date, new Date(params.dateFrom)));
      }
      if (params.dateTo) {
        conditions.push(lte(debts.date, new Date(params.dateTo)));
      }
    }

    let query = db.select().from(debts);
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }

    return await query;
  }

  private async fetchCalendarEvents(params: any): Promise<any[]> {
    let query = db.select().from(calendarEvents);
    
    if (params.completed !== undefined) {
      query = query.where(eq(calendarEvents.completed, params.completed)) as any;
    }

    return await query;
  }

  private async fetchXpStats(params: any): Promise<any[]> {
    return await db.select().from(xpStats);
  }

  private async fetchCategories(params: any): Promise<any[]> {
    return await db.select().from(categories);
  }

  private async fetchSubcategories(params: any): Promise<any[]> {
    const conditions: any[] = [];
    
    if (params.categoryId) {
      conditions.push(eq(subcategories.categoryId, params.categoryId));
    }

    let query = db.select().from(subcategories);
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }

    return await query;
  }

  private async fetchWheelSpins(params: any): Promise<any[]> {
    const conditions: any[] = [];
    
    if (params.status) {
      conditions.push(eq(wheelSpins.status, params.status));
    }
    
    if (params.outcomeRarity) {
      conditions.push(eq(wheelSpins.outcomeRarity, params.outcomeRarity));
    }
    
    if (params.dateRange) {
      const range = this.parseDateRange(params.dateRange);
      if (range.start && range.end) {
        conditions.push(gte(wheelSpins.createdAt, range.start));
        conditions.push(lte(wheelSpins.createdAt, range.end));
      }
    }

    let query = db.select().from(wheelSpins);
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }

    return await query;
  }

  private async fetchActiveRewards(params: any): Promise<any[]> {
    const conditions: any[] = [];
    
    if (params.isExpired !== undefined) {
      conditions.push(eq(activeRewards.isExpired, params.isExpired));
    }
    
    if (params.dateRange) {
      const range = this.parseDateRange(params.dateRange);
      if (range.start && range.end) {
        conditions.push(gte(activeRewards.activatedAt, range.start));
        conditions.push(lte(activeRewards.activatedAt, range.end));
      }
    }

    let query = db.select().from(activeRewards);
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }

    return await query;
  }

  private async fetchRewardsWon(params: any): Promise<any[]> {
    const conditions: any[] = [
      eq(walletTransactions.type, 'spend'),
      eq(walletTransactions.source, 'reward')
    ];
    
    if (params.pointType) {
      conditions.push(eq(walletTransactions.pointType, params.pointType));
    }
    
    if (params.rewardId || params.sourceId) {
      conditions.push(eq(walletTransactions.sourceId, params.rewardId || params.sourceId));
    }
    
    if (params.dateRange) {
      const range = this.parseDateRange(params.dateRange);
      if (range.start && range.end) {
        conditions.push(gte(walletTransactions.createdAt, range.start));
        conditions.push(lte(walletTransactions.createdAt, range.end));
      }
    }

    const transactions = await db.select({
      id: walletTransactions.id,
      amount: walletTransactions.amount,
      pointType: walletTransactions.pointType,
      sourceId: walletTransactions.sourceId,
      createdAt: walletTransactions.createdAt,
    })
    .from(walletTransactions)
    .where(and(...conditions));

    const allRewards = await db.select({
      id: rewards.id,
      name: rewards.name,
      cost: rewards.cost,
      pointType: rewards.pointType,
    }).from(rewards);
    
    const rewardsMap = new Map(allRewards.map(r => [r.id, r]));

    return transactions.map(tx => {
      const reward = rewardsMap.get(tx.sourceId || '');
      return {
        ...tx,
        rewardName: reward?.name || 'Unknown',
        cost: reward?.cost || 0,
        ticketAmount: tx.pointType === 'ticket' ? tx.amount : 0,
        coinAmount: tx.pointType === 'coin' ? tx.amount : 0,
      };
    });
  }

  private parseDateRange(rangeConfig: any): { start: Date | null; end: Date | null } {
    const now = new Date();
    
    if (rangeConfig.period) {
      switch (rangeConfig.period) {
        case 'last_7_days':
          return {
            start: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
            end: now,
          };
        case 'last_30_days':
          return {
            start: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
            end: now,
          };
        case 'last_6_weeks':
          return {
            start: new Date(now.getTime() - 42 * 24 * 60 * 60 * 1000),
            end: now,
          };
        case 'last_90_days':
          return {
            start: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000),
            end: now,
          };
      }
    }
    
    if (rangeConfig.start && rangeConfig.end) {
      return {
        start: new Date(rangeConfig.start),
        end: new Date(rangeConfig.end),
      };
    }

    return { start: null, end: null };
  }

  private normalizePipeline(rawPipeline: any[], queryParams: any): any[] {
    const normalizedSteps: any[] = [];
    let pendingGroupBy: any = null;
    const dateField = queryParams?.dateField;
    const granularity = queryParams?.granularity;
    
    for (let i = 0; i < rawPipeline.length; i++) {
      const step = rawPipeline[i];
      
      if (step.groupBy) {
        if (step.groupBy === 'date' && dateField && granularity) {
          normalizedSteps.push({ op: 'bucket', field: dateField, interval: granularity });
          pendingGroupBy = { op: 'groupBy', by: 'bucket', aggregations: step.aggregations };
        } else {
          pendingGroupBy = { op: 'groupBy', by: step.groupBy, aggregations: step.aggregations };
        }
        
        const nextStep = rawPipeline[i + 1];
        if (nextStep && nextStep.aggregations && !step.aggregations) {
          pendingGroupBy.aggregations = nextStep.aggregations;
          i++;
        }
        
        normalizedSteps.push(pendingGroupBy);
        pendingGroupBy = null;
      } else if (step.aggregations && !pendingGroupBy) {
        normalizedSteps.push({ op: 'aggregations', aggregations: step.aggregations });
      } else if (step.op) {
        normalizedSteps.push(step);
      }
    }
    
    return normalizedSteps;
  }

  private async applyTransformations(
    dataMap: Map<string, any[]>,
    chartConfig: ChartConfigWithRelations
  ): Promise<Map<string, any[]>> {
    const transformedMap = new Map<string, any[]>();

    for (const dataSource of chartConfig.dataSources) {
      const data = dataMap.get(dataSource.id) || [];
      const rawPipeline = dataSource.transformPipeline || [];
      
      const pipeline = this.normalizePipeline(rawPipeline, dataSource.queryParams);
      
      let transformed = data;
      for (const step of pipeline) {
        transformed = await this.applyTransformationStep(transformed, step);
      }
      
      transformedMap.set(dataSource.id, transformed);
    }

    if (chartConfig.dataSources.length > 1) {
      const chartType = chartConfig.config.chartType;
      const needsNormalization = this.chartTypeNeedsNormalization(chartType);
      
      if (needsNormalization) {
        return this.applyMultiSourceNormalization(transformedMap, chartConfig);
      }
    }

    return transformedMap;
  }

  private chartTypeNeedsNormalization(chartType: string): boolean {
    const temporalCharts = ['line', 'area', 'themeRiver'];
    const comparativeCharts = ['radar', 'scatter'];
    return temporalCharts.includes(chartType) || comparativeCharts.includes(chartType);
  }

  private applyMultiSourceNormalization(
    dataMap: Map<string, any[]>,
    chartConfig: ChartConfigWithRelations
  ): Map<string, any[]> {
    const normalizedMap = new Map<string, any[]>();
    const numericFields = ['points', 'xp', 'amount', 'count', 'totalSpent', 'value', 'cost', 
                          'sleepQuality', 'wakeQuality', 'dayEnergy', 'timerElapsedSeconds',
                          'ticketsSpent', 'coinsSpent', 'totalXp', 'currentLevel'];
    
    const globalStats = new Map<string, { min: number; max: number }>();
    
    for (const [sourceId, data] of Array.from(dataMap.entries())) {
      for (const item of data) {
        for (const field of numericFields) {
          if (item[field] !== undefined && typeof item[field] === 'number') {
            const current = globalStats.get(field) || { min: Infinity, max: -Infinity };
            globalStats.set(field, {
              min: Math.min(current.min, item[field]),
              max: Math.max(current.max, item[field]),
            });
          }
        }
      }
    }

    for (const [sourceId, data] of Array.from(dataMap.entries())) {
      const normalizedData = data.map(item => {
        const normalized: any = { ...item };
        
        for (const field of numericFields) {
          if (item[field] !== undefined && typeof item[field] === 'number') {
            const stats = globalStats.get(field);
            if (stats && stats.max !== stats.min) {
              const range = stats.max - stats.min;
              if (range > 100) {
                normalized[`${field}_normalized`] = 
                  ((item[field] - stats.min) / range) * 100;
                normalized[`${field}_original`] = item[field];
              }
            }
          }
        }
        
        return normalized;
      });
      
      normalizedMap.set(sourceId, normalizedData);
    }

    return normalizedMap;
  }

  private async applyTransformationStep(data: any[], step: any): Promise<any[]> {
    const op = step.op || (step.groupBy ? 'groupBy' : null) || (step.aggregations ? 'aggregations' : null) || (step.filter ? 'filter' : null) || (step.sort ? 'sort' : null);
    
    switch (op) {
      case 'groupBy':
        const groupByField = step.by || step.groupBy;
        return this.groupBy(data, { by: groupByField, aggregations: step.aggregations });
      case 'aggregations':
        return this.applyAggregationsOnly(data, step.aggregations);
      case 'bucket':
        return this.bucket(data, step);
      case 'filter':
        return this.filter(data, step);
      case 'sort':
        return this.sort(data, step);
      default:
        return data;
    }
  }
  
  private applyAggregationsOnly(data: any[], aggregations: Record<string, string>): any[] {
    if (!aggregations || data.length === 0) return data;
    
    const aggregated: any = {};
    
    for (const [field, aggSpec] of Object.entries(aggregations)) {
      const aggSpecStr = aggSpec as string;
      
      if (aggSpecStr.includes(':')) {
        const [aggType, aggField] = aggSpecStr.split(':', 2);
        aggregated[field] = this.aggregate(data, aggField, aggType);
      } else {
        aggregated[field] = this.aggregate(data, field, aggSpecStr);
      }
    }
    
    return [aggregated];
  }

  private groupBy(data: any[], step: any): any[] {
    const grouped = new Map<string, any[]>();
    const groupByFields = Array.isArray(step.by) ? step.by : [step.by];
    
    for (const item of data) {
      const key = groupByFields.map((field: string) => item[field]).join('|');
      if (!grouped.has(key)) {
        grouped.set(key, []);
      }
      grouped.get(key)!.push(item);
    }

    const result: any[] = [];
    for (const [key, items] of Array.from(grouped.entries())) {
      const aggregated: any = {};
      
      groupByFields.forEach((field: string, index: number) => {
        aggregated[field] = key.split('|')[index];
      });

      if (step.aggregations) {
        for (const [field, aggSpec] of Object.entries(step.aggregations)) {
          const aggSpecStr = aggSpec as string;
          
          // Parse aggregation spec: "count:id", "sum:xp", etc.
          if (aggSpecStr.includes(':')) {
            const [aggType, aggField] = aggSpecStr.split(':', 2);
            aggregated[field] = this.aggregate(items, aggField, aggType);
          } else {
            // Legacy format without field specification
            aggregated[field] = this.aggregate(items, field, aggSpecStr);
          }
        }
      }
      
      result.push(aggregated);
    }

    return result;
  }

  private aggregate(items: any[], field: string, aggType: string): any {
    const values = items.map(item => item[field]).filter(v => v != null);
    
    switch (aggType) {
      case 'sum':
        return values.reduce((sum, val) => sum + Number(val), 0);
      case 'count':
        return values.length;
      case 'avg':
        return values.length > 0 ? values.reduce((sum, val) => sum + Number(val), 0) / values.length : 0;
      case 'min':
        return Math.min(...values.map(Number));
      case 'max':
        return Math.max(...values.map(Number));
      default:
        return values[0];
    }
  }

  private bucket(data: any[], step: any): any[] {
    return data.map(item => ({
      ...item,
      bucket: this.getBucketValue(item[step.field], step.interval),
    }));
  }

  private getBucketValue(date: any, interval: string): string {
    const d = new Date(date);
    
    switch (interval) {
      case 'day':
        return d.toISOString().split('T')[0];
      case 'week':
        const weekStart = new Date(d);
        weekStart.setDate(d.getDate() - d.getDay());
        return weekStart.toISOString().split('T')[0];
      case 'month':
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      case 'year':
        return String(d.getFullYear());
      default:
        return d.toISOString();
    }
  }

  private filter(data: any[], step: any): any[] {
    return data.filter(item => {
      for (const [key, value] of Object.entries(step.condition || {})) {
        if (item[key] !== value) return false;
      }
      return true;
    });
  }

  private sort(data: any[], step: any): any[] {
    const sortBy = step.by;
    return [...data].sort((a, b) => {
      const aVal = a[sortBy];
      const bVal = b[sortBy];
      return aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
    });
  }

  private async applyFieldMappings(
    dataMap: Map<string, any[]>,
    chartConfig: ChartConfigWithRelations
  ): Promise<any[]> {
    const result: any[] = [];
    
    if (chartConfig.series.length > 0) {
      for (const series of chartConfig.series) {
        const seriesMappings = chartConfig.fieldMappings.filter(
          m => m.seriesId === series.id
        );
        
        const sourceId = series.dataSourceId || chartConfig.dataSources[0]?.id;
        if (!sourceId) continue;
        
        const sourceData = dataMap.get(sourceId) || [];
        
        for (const dataItem of sourceData) {
          const mappedItem: any = {
            seriesKey: series.seriesKey,
            seriesLabel: series.label,
          };
          
          for (const mapping of seriesMappings) {
            const value = this.extractValue(dataItem, mapping.bindingExpression);
            mappedItem[mapping.parameter] = this.formatValue(value, mapping.formatter);
          }
          
          result.push(mappedItem);
        }
      }
    } else {
      const chartLevelMappings = chartConfig.fieldMappings.filter(
        m => !m.seriesId
      );
      
      // Group mappings by dataSourceId for multi-source support
      const mappingsBySource = new Map<string | null, typeof chartLevelMappings>();
      
      for (const mapping of chartLevelMappings) {
        const sourceId = mapping.dataSourceId || null;
        if (!mappingsBySource.has(sourceId)) {
          mappingsBySource.set(sourceId, []);
        }
        mappingsBySource.get(sourceId)!.push(mapping);
      }
      
      // If we have multiple sources with explicit dataSourceIds, process each separately
      if (chartConfig.dataSources.length > 1 && mappingsBySource.size > 1) {
        // Multi-source chart: process each source and tag with seriesKey
        for (const dataSource of chartConfig.dataSources) {
          const sourceMappings = mappingsBySource.get(dataSource.id) || chartLevelMappings;
          const sourceData = dataMap.get(dataSource.id) || [];
          
          // Find the source label from dataSource or use sourceType
          const seriesLabel = dataSource.seriesLabel || dataSource.sourceKey || dataSource.sourceType;
          
          for (const dataItem of sourceData) {
            const mappedItem: any = {
              seriesKey: dataSource.sourceKey || dataSource.id,
              seriesLabel: seriesLabel,
              _sourceId: dataSource.id,
            };
            
            for (const mapping of sourceMappings) {
              // Only apply mappings for this source or mappings without sourceId
              if (!mapping.dataSourceId || mapping.dataSourceId === dataSource.id) {
                const value = this.extractValue(dataItem, mapping.bindingExpression);
                mappedItem[mapping.parameter] = this.formatValue(value, mapping.formatter);
              }
            }
            
            result.push(mappedItem);
          }
        }
      } else {
        // Single source or fallback: use first source
        const sourceId = chartConfig.dataSources[0]?.id;
        if (!sourceId) return result;
        
        const sourceData = dataMap.get(sourceId) || [];
        
        for (const dataItem of sourceData) {
          const mappedItem: any = {};
          
          for (const mapping of chartLevelMappings) {
            const value = this.extractValue(dataItem, mapping.bindingExpression);
            mappedItem[mapping.parameter] = this.formatValue(value, mapping.formatter);
          }
          
          result.push(mappedItem);
        }
      }
    }

    return result;
  }

  private extractValue(data: any, expression: string): any {
    const evaluated = this.evaluateExpression(data, expression);
    if (evaluated !== null && evaluated !== undefined) {
      return evaluated;
    }
    
    let value = this.getFieldValue(data, expression);
    
    if (value === undefined && expression === 'date' && data.bucket !== undefined) {
      value = data.bucket;
    }
    
    return value;
  }

  private evaluateExpression(data: any, expression: string): any {
    try {
      const parser = new Parser();
      
      const exprEvalBuiltins = [
        'abs', 'acos', 'acosh', 'asin', 'asinh', 'atan', 'atan2', 'atanh',
        'cbrt', 'ceil', 'cos', 'cosh', 'exp', 'floor', 'log', 'log10', 'log2',
        'max', 'min', 'pow', 'random', 'round', 'sign', 'sin', 'sinh', 'sqrt',
        'tan', 'tanh', 'trunc',
        'if', 'not', 'or', 'and', 'in',
        'length', 'concat', 'join',
        'coalesce',
        'E', 'PI', 'true', 'false', 'null', 'undefined',
        'Math'
      ];
      
      parser.functions.coalesce = function(value: any, fallback: any) {
        return value != null ? value : fallback;
      };
      
      const variables: Record<string, any> = {
        Math: Math
      };
      
      const fieldPattern = /[a-zA-Z_][a-zA-Z0-9_.]*/g;
      const fields = expression.match(fieldPattern) || [];
      
      for (const field of fields) {
        if (!exprEvalBuiltins.includes(field) && !exprEvalBuiltins.includes(field.toLowerCase()) && !field.startsWith('Math.')) {
          const value = this.getFieldValue(data, field);
          variables[field.replace(/\./g, '_')] = value;
        }
      }
      
      const normalizedExpression = expression.replace(/([a-zA-Z_][a-zA-Z0-9_.]*)/g, (match) => {
        if (exprEvalBuiltins.includes(match) || exprEvalBuiltins.includes(match.toLowerCase()) || match.startsWith('Math.')) {
          return match;
        }
        return match.replace(/\./g, '_');
      });
      
      const result = parser.evaluate(normalizedExpression, variables);
      return result;
    } catch (error) {
      return null;
    }
  }

  private getFieldValue(data: any, field: string): any {
    const parts = field.split('.');
    let value = data;
    
    for (const part of parts) {
      if (value == null) return null;
      value = value[part];
    }
    
    return value;
  }


  private formatValue(value: any, formatter: string | null): any {
    if (!formatter || value == null) return value;
    
    switch (formatter) {
      case 'date':
        return new Date(value).toLocaleDateString();
      case 'datetime':
        return new Date(value).toLocaleString();
      case 'currency':
        return `${value}€`;
      case 'percentage':
        return `${value}%`;
      case 'number':
        return Number(value);
      default:
        return value;
    }
  }
}

export const chartResolver = new ChartResolver();
