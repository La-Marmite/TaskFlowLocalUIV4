import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, jsonb, real, unique } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const categories = pgTable("categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  emoji: text("emoji"),
  imageUrl: text("image_url"),
  color: text("color").notNull(),
  defaultXp: real("default_xp").notNull().default(10),
});

export const subcategories = pgTable("subcategories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  categoryId: varchar("category_id").notNull().references(() => categories.id, { onDelete: 'cascade' }),
  emoji: text("emoji"),
  imageUrl: text("image_url"),
  color: text("color").notNull(),
  defaultXp: real("default_xp").notNull().default(10),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const tasks = pgTable("tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  categoryId: varchar("category_id").references(() => categories.id, { onDelete: 'cascade' }),
  subcategoryId: varchar("subcategory_id").references(() => subcategories.id, { onDelete: 'set null' }),
  pointType: text("point_type").notNull(), // 'ticket' or 'coin'
  points: integer("points").notNull().default(1),
  xp: real("xp").notNull().default(10),
  status: text("status").notNull().default('pending'), // 'pending', 'scheduled', 'completed'
  hasTimer: boolean("has_timer").notNull().default(true), // Whether task has a timer
  timerStatus: text("timer_status").notNull().default('idle'), // 'idle', 'running', 'paused'
  timerElapsedSeconds: integer("timer_elapsed_seconds").notNull().default(0),
  timerStartedAt: timestamp("timer_started_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  completedAt: timestamp("completed_at"),
});

export const savedTasks = pgTable("saved_tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  categoryId: varchar("category_id").references(() => categories.id, { onDelete: 'cascade' }),
  subcategoryId: varchar("subcategory_id").references(() => subcategories.id, { onDelete: 'set null' }),
  pointType: text("point_type").notNull(), // 'ticket' or 'coin'
  points: integer("points").notNull().default(1),
  xp: real("xp").notNull().default(10),
  hasTimer: boolean("has_timer").notNull().default(true), // Whether task has a timer
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const savedTaskSubtasks = pgTable("saved_task_subtasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  savedTaskId: varchar("saved_task_id").notNull().references(() => savedTasks.id, { onDelete: 'cascade' }),
  title: text("title").notNull(),
  categoryId: varchar("category_id").references(() => categories.id, { onDelete: 'cascade' }),
  subcategoryId: varchar("subcategory_id").references(() => subcategories.id, { onDelete: 'set null' }),
  pointType: text("point_type").notNull(), // 'ticket' or 'coin'
  points: integer("points").notNull().default(1),
  xp: real("xp").notNull().default(10),
  hasTimer: boolean("has_timer").notNull().default(true), // Whether subtask has a timer
  displayOrder: integer("display_order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const calendarEvents = pgTable("calendar_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  date: timestamp("date").notNull(),
  time: text("time").notNull(),
  categoryId: varchar("category_id").references(() => categories.id, { onDelete: 'cascade' }),
  subcategoryId: varchar("subcategory_id").references(() => subcategories.id, { onDelete: 'set null' }),
  pointType: text("point_type").notNull(),
  points: integer("points").notNull().default(1),
  xp: real("xp").notNull().default(10),
  completed: boolean("completed").notNull().default(false),
  hasTimer: boolean("has_timer").notNull().default(true), // Whether event has a timer
  timerStatus: text("timer_status").notNull().default('idle'), // 'idle', 'running', 'paused'
  timerElapsedSeconds: integer("timer_elapsed_seconds").notNull().default(0),
  timerStartedAt: timestamp("timer_started_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  completedAt: timestamp("completed_at"),
  eventType: text("event_type").notNull().default('task'), // 'task' or 'prise'
  medicationId: varchar("medication_id"),
  medicationTypeId: varchar("medication_type_id"),
  medicationDose: text("medication_dose"),
});

export const rewards = pgTable("rewards", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  emoji: text("emoji"),
  imageUrl: text("image_url"),
  name: text("name").notNull(),
  cost: integer("cost").notNull(),
  pointType: text("point_type").notNull(),
  color: text("color").notNull(),
  xp: real("xp").notNull().default(5),
  isInfinite: boolean("is_infinite").notNull().default(false),
  maxQuantity: integer("max_quantity"),
  currentQuantity: integer("current_quantity"),
  progress: integer("progress").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  isProgressionEnabled: boolean("is_progression_enabled").notNull().default(false),
  progressionCurrent: integer("progression_current").notNull().default(0),
  progressionGoal: integer("progression_goal"),
  progressionColor1: text("progression_color_1").default("#3b82f6"),
  progressionColor2: text("progression_color_2").default("#8b5cf6"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const walletTransactions = pgTable("wallet_transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: text("type").notNull(), // 'earn' or 'spend'
  pointType: text("point_type").notNull(),
  amount: integer("amount").notNull(),
  source: text("source").notNull(), // 'task', 'event', 'reward'
  sourceId: varchar("source_id"),
  categoryId: varchar("category_id").references(() => categories.id, { onDelete: 'set null' }),
  subcategoryId: varchar("subcategory_id").references(() => subcategories.id, { onDelete: 'set null' }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const settings = pgTable("settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  key: text("key").notNull().unique(),
  value: jsonb("value").notNull(),
});

export const wheelItems = pgTable("wheel_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  emoji: text("emoji"),
  imageUrl: text("image_url"),
  color: text("color").notNull(),
  effect: text("effect"),
  xp: real("xp").notNull().default(3),
  rarityName: text("rarity_name"),
  percentage: real("percentage").notNull().default(10),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const wheelSpins = pgTable("wheel_spins", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  wheelItemId: varchar("wheel_item_id").notNull().references(() => wheelItems.id, { onDelete: 'cascade' }),
  outcomeLabel: text("outcome_label").notNull(),
  outcomeEmoji: text("outcome_emoji"),
  outcomeImageUrl: text("outcome_image_url"),
  outcomeColor: text("outcome_color").notNull(),
  outcomeRarity: text("outcome_rarity").notNull().default('common'),
  multiplier: integer("multiplier").notNull().default(1),
  status: text("status").notNull().default('pending'), // 'pending', 'stored', 'consumed'
  createdAt: timestamp("created_at").notNull().defaultNow(),
  storedAt: timestamp("stored_at"),
  consumedAt: timestamp("consumed_at"),
  metadata: jsonb("metadata"),
});

export const activeRewards = pgTable("active_rewards", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  spinId: varchar("spin_id").notNull().references(() => wheelSpins.id, { onDelete: 'cascade' }),
  rewardLabel: text("reward_label").notNull(),
  rewardEmoji: text("reward_emoji"),
  rewardImageUrl: text("reward_image_url"),
  rewardEffect: text("reward_effect"),
  activatedAt: timestamp("activated_at").notNull().defaultNow(),
  expiresAt: timestamp("expires_at"),
  isExpired: boolean("is_expired").notNull().default(false),
  displayPriority: integer("display_priority").notNull().default(0),
});

export const xpStats = pgTable("xp_stats", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  totalXp: real("total_xp").notNull().default(0),
  currentLevel: integer("current_level").notNull().default(0),
  currentStageId: varchar("current_stage_id"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const notes = pgTable("notes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  content: text("content").notNull(),
  categoryId: varchar("category_id").references(() => categories.id, { onDelete: 'set null' }),
  subcategoryId: varchar("subcategory_id").references(() => subcategories.id, { onDelete: 'set null' }),
  isFavorite: boolean("is_favorite").notNull().default(false),
  timeSpent: integer("time_spent").notNull().default(0), // in seconds
  archivedAt: timestamp("archived_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const appSections = pgTable("app_sections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  key: text("key").notNull().unique(),
  title: text("title").notNull(),
  url: text("url").notNull(),
  icon: text("icon").notNull(),
  customIconUrl: text("custom_icon_url"),
  isVisible: boolean("is_visible").notNull().default(true),
  displayOrder: integer("display_order").notNull(),
  canHide: boolean("can_hide").notNull().default(true),
  hasSeparatorAfter: boolean("has_separator_after").notNull().default(false),
});

export const dashboardCharts = pgTable("dashboard_charts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  key: text("key").notNull().unique(),
  title: text("title").notNull(),
  isVisible: boolean("is_visible").notNull().default(true),
  displayOrder: integer("display_order").notNull(),
  canHide: boolean("can_hide").notNull().default(true),
});

export const chartConfigs = pgTable("chart_configs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  key: text("key").notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  chartType: text("chart_type").notNull(), // 'bar', 'line', 'pie', 'area', 'scatter', 'gauge'
  layout: jsonb("layout").notNull(), // Chart layout settings (legend, axes, grid, etc.)
  isVisible: boolean("is_visible").notNull().default(true),
  displayOrder: integer("display_order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const chartSeries = pgTable("chart_series", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  chartId: varchar("chart_id").notNull().references(() => chartConfigs.id, { onDelete: 'cascade' }),
  dataSourceId: varchar("data_source_id").references(() => chartDataSources.id, { onDelete: 'cascade' }), // Link series to specific data source
  seriesKey: text("series_key").notNull(),
  label: text("label").notNull(),
  rendererOptions: jsonb("renderer_options"), // Color, style, strokeWidth, etc.
  displayOrder: integer("display_order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const chartDataSources = pgTable("chart_data_sources", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  chartId: varchar("chart_id").notNull().references(() => chartConfigs.id, { onDelete: 'cascade' }),
  sourceKey: text("source_key").notNull(),
  sourceType: text("source_type").notNull(), // 'tasks', 'wallet_transactions', 'sleep_sessions', 'medications', 'rewards', 'notes', 'debts', 'calendar_events', 'xp_stats', 'categories', 'custom'
  queryParams: jsonb("query_params"), // Filter parameters (status, dateRange, etc.)
  transformPipeline: jsonb("transform_pipeline"), // Array of transformation steps (groupBy, sum, etc.)
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const chartFieldMappings = pgTable("chart_field_mappings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  chartId: varchar("chart_id").notNull().references(() => chartConfigs.id, { onDelete: 'cascade' }), // Always link to chart
  seriesId: varchar("series_id").references(() => chartSeries.id, { onDelete: 'cascade' }), // Nullable: for series-level mappings
  dataSourceId: varchar("data_source_id").references(() => chartDataSources.id, { onDelete: 'cascade' }), // Nullable: for explicit source binding
  parameter: text("parameter").notNull(), // 'x', 'y', 'value', 'label', 'color', 'size', 'tooltip', 'xAxis', 'yAxis', etc.
  bindingExpression: text("binding_expression").notNull(), // Field path like "completedAt", "xp", "category.name"
  aggregation: text("aggregation").default('none'), // 'sum', 'count', 'avg', 'min', 'max', 'none'
  formatter: text("formatter"), // 'date', 'currency', 'percentage', 'number', etc.
  filterCondition: jsonb("filter_condition"), // Optional filter like {"pointType": "coin"}
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const evolutionStages = pgTable("evolution_stages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  imageUrl: text("image_url"),
  portraitUrl: text("portrait_url"),
  emoji: text("emoji"),
  xpThreshold: real("xp_threshold").notNull(),
  order: integer("order").notNull(),
  customFontUrl: text("custom_font_url"),
  gradientColor1: text("gradient_color1").default("#9333ea"),
  gradientColor2: text("gradient_color2").default("#06b6d4"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const subtasks = pgTable("subtasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  parentTaskId: varchar("parent_task_id").notNull(), // Can reference either tasks.id or calendarEvents.id
  title: text("title").notNull(),
  categoryId: varchar("category_id").references(() => categories.id, { onDelete: 'cascade' }),
  subcategoryId: varchar("subcategory_id").references(() => subcategories.id, { onDelete: 'set null' }),
  pointType: text("point_type").notNull(), // 'ticket' or 'coin'
  points: integer("points").notNull().default(1),
  xp: real("xp").notNull().default(10),
  status: text("status").notNull().default('pending'), // 'pending', 'completed'
  hasTimer: boolean("has_timer").notNull().default(true), // Whether subtask has a timer
  timerStatus: text("timer_status").notNull().default('idle'), // 'idle', 'running', 'paused'
  timerElapsedSeconds: integer("timer_elapsed_seconds").notNull().default(0),
  timerStartedAt: timestamp("timer_started_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  completedAt: timestamp("completed_at"),
  displayOrder: integer("display_order").notNull().default(0),
});

export const subtaskNotes = pgTable("subtask_notes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  subtaskId: varchar("subtask_id").notNull().references(() => subtasks.id, { onDelete: 'cascade' }),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const debts = pgTable("debts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  amount: real("amount").notNull(),
  object: text("object").notNull(),
  date: timestamp("date").notNull(),
  totalPaid: real("total_paid").notNull().default(0),
  status: text("status").notNull().default('pending'), // 'pending', 'paid'
  currency: text("currency").notNull().default('€'), // '€', '$', etc.
  type: text("type").notNull().default('owed'), // 'owed' = je dois, 'lent' = on me doit
  progressColorStart: text("progress_color_start").notNull().default('#10b981'),
  progressColorEnd: text("progress_color_end").notNull().default('#3b82f6'),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const debtPayments = pgTable("debt_payments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  debtId: varchar("debt_id").notNull().references(() => debts.id, { onDelete: 'cascade' }),
  amount: real("amount").notNull(),
  paymentDate: timestamp("payment_date").notNull(),
  note: text("note"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const medicationTypes = pgTable("medication_types", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  imageUrl: text("image_url"),
  color: text("color").default("#10b981"),
  composition: text("composition"),
  prescription: text("prescription"),
  referenceDoses: text("reference_doses"),
  intakeTracking: text("intake_tracking"),
  additionalDetails: text("additional_details"),
  displayOrder: integer("display_order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const doseOptions = pgTable("dose_options", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  displayOrder: integer("display_order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const medicationTypeDoses = pgTable("medication_type_doses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  medicationTypeId: varchar("medication_type_id").notNull().references(() => medicationTypes.id, { onDelete: 'cascade' }),
  doseOptionId: varchar("dose_option_id").notNull().references(() => doseOptions.id, { onDelete: 'cascade' }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => ({
  uniqueMedicationDose: unique().on(table.medicationTypeId, table.doseOptionId),
}));

export const medications = pgTable("medications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  medicationDate: timestamp("medication_date").notNull(),
  medicationTypeId: varchar("medication_type_id").notNull(),
  dose: text("dose").notNull(),
  notes: text("notes"),
  categoryId: varchar("category_id").references(() => categories.id, { onDelete: 'set null' }),
  subcategoryId: varchar("subcategory_id").references(() => subcategories.id, { onDelete: 'set null' }),
  pointType: text("point_type").notNull().default('ticket'),
  points: integer("points").notNull().default(1),
  xp: real("xp").notNull().default(5),
  hasTimer: boolean("has_timer").notNull().default(false), // Medications don't have timer by default
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const sleepSessions = pgTable("sleep_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sleepDate: timestamp("sleep_date").notNull(),
  startTime: text("start_time").notNull(),
  endTime: text("end_time").notNull(),
  sleepQuality: integer("sleep_quality").notNull(),
  wakeQuality: integer("wake_quality").notNull(),
  dayEnergy: integer("day_energy").notNull(),
  timeToFallAsleep: integer("time_to_fall_asleep"),
  timeToWakeUp: integer("time_to_wake_up"),
  drowsinessLevel: integer("drowsiness_level"),
  notes: text("notes"),
  pointType: text("point_type").notNull().default('ticket'),
  points: integer("points").notNull().default(1),
  xp: real("xp").notNull().default(5),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const backups = pgTable("backups", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  csvContent: text("csv_content").notNull(),
  fileSize: integer("file_size").notNull(),
  isAutoBackup: boolean("is_auto_backup").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Insert schemas
export const insertCategorySchema = createInsertSchema(categories).omit({
  id: true,
}).extend({
  defaultXp: z.number().min(0),
});

export const insertSubcategorySchema = createInsertSchema(subcategories).omit({
  id: true,
  createdAt: true,
}).extend({
  defaultXp: z.number().min(0),
});

export const insertTaskSchema = createInsertSchema(tasks).omit({
  id: true,
  createdAt: true,
  status: true,
});

export const insertSavedTaskSchema = createInsertSchema(savedTasks).omit({
  id: true,
  createdAt: true,
});

export const insertSavedTaskSubtaskSchema = createInsertSchema(savedTaskSubtasks).omit({
  id: true,
  createdAt: true,
});

export const insertCalendarEventSchema = createInsertSchema(calendarEvents).omit({
  id: true,
  createdAt: true,
  completed: true,
}).extend({
  date: z.union([z.date(), z.string().transform((str) => new Date(str))]),
});

export const insertRewardSchema = createInsertSchema(rewards).omit({
  id: true,
  createdAt: true,
  isActive: true,
});

export const insertWalletTransactionSchema = createInsertSchema(walletTransactions).omit({
  id: true,
}).extend({
  createdAt: z.union([z.date(), z.string().transform((str) => new Date(str))]).optional(),
});

export const insertSettingSchema = createInsertSchema(settings).omit({
  id: true,
});

export const insertWheelItemSchema = createInsertSchema(wheelItems).omit({
  id: true,
  createdAt: true,
});

export const insertWheelSpinSchema = createInsertSchema(wheelSpins).omit({
  id: true,
  createdAt: true,
});

export const insertActiveRewardSchema = createInsertSchema(activeRewards).omit({
  id: true,
  activatedAt: true,
});

export const insertXpStatsSchema = createInsertSchema(xpStats).omit({
  id: true,
  updatedAt: true,
});

export const insertEvolutionStageSchema = createInsertSchema(evolutionStages).omit({
  id: true,
  createdAt: true,
});


export const insertNoteSchema = createInsertSchema(notes).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAppSectionSchema = createInsertSchema(appSections).omit({
  id: true,
});

export const insertDashboardChartSchema = createInsertSchema(dashboardCharts).omit({
  id: true,
});

export const insertChartConfigSchema = createInsertSchema(chartConfigs).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertChartSeriesSchema = createInsertSchema(chartSeries).omit({
  id: true,
  createdAt: true,
});

export const insertChartDataSourceSchema = createInsertSchema(chartDataSources).omit({
  id: true,
  createdAt: true,
});

export const insertChartFieldMappingSchema = createInsertSchema(chartFieldMappings).omit({
  id: true,
  createdAt: true,
});

export const insertSubtaskSchema = createInsertSchema(subtasks).omit({
  id: true,
  createdAt: true,
  status: true,
});

export const insertSubtaskNoteSchema = createInsertSchema(subtaskNotes).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDebtSchema = createInsertSchema(debts).omit({
  id: true,
  createdAt: true,
  totalPaid: true,
  status: true,
}).extend({
  date: z.coerce.date(),
  currency: z.string().default('€'),
  type: z.enum(['owed', 'lent']).default('owed'),
  progressColorStart: z.string().default('#10b981'),
  progressColorEnd: z.string().default('#3b82f6'),
});

export const insertDebtPaymentSchema = createInsertSchema(debtPayments).omit({
  id: true,
  createdAt: true,
  debtId: true,
}).extend({
  paymentDate: z.coerce.date(),
});

export const insertMedicationTypeSchema = createInsertSchema(medicationTypes).omit({
  id: true,
  createdAt: true,
});

export const insertDoseOptionSchema = createInsertSchema(doseOptions).omit({
  id: true,
  createdAt: true,
});

export const insertMedicationTypeDoseSchema = createInsertSchema(medicationTypeDoses).omit({
  id: true,
  createdAt: true,
});

export const insertMedicationSchema = createInsertSchema(medications).omit({
  id: true,
  createdAt: true,
}).extend({
  medicationDate: z.coerce.date(),
});

export const insertSleepSessionSchema = createInsertSchema(sleepSessions).omit({
  id: true,
  createdAt: true,
}).extend({
  sleepDate: z.coerce.date(),
  sleepQuality: z.number().min(1).max(10),
  wakeQuality: z.number().min(1).max(10),
  dayEnergy: z.number().min(1).max(10),
  drowsinessLevel: z.number().min(1).max(10).optional(),
});

export const insertBackupSchema = createInsertSchema(backups).omit({
  id: true,
  createdAt: true,
});

// Types
export type InsertCategory = z.infer<typeof insertCategorySchema>;
export type Category = typeof categories.$inferSelect;

export type InsertSubcategory = z.infer<typeof insertSubcategorySchema>;
export type Subcategory = typeof subcategories.$inferSelect;

export type InsertTask = z.infer<typeof insertTaskSchema>;
export type Task = typeof tasks.$inferSelect;

export type InsertSavedTask = z.infer<typeof insertSavedTaskSchema>;
export type SavedTask = typeof savedTasks.$inferSelect;

export type InsertSavedTaskSubtask = z.infer<typeof insertSavedTaskSubtaskSchema>;
export type SavedTaskSubtask = typeof savedTaskSubtasks.$inferSelect;

export type InsertCalendarEvent = z.infer<typeof insertCalendarEventSchema>;
export type CalendarEvent = typeof calendarEvents.$inferSelect;

export type InsertReward = z.infer<typeof insertRewardSchema>;
export type Reward = typeof rewards.$inferSelect;

export type InsertWalletTransaction = z.infer<typeof insertWalletTransactionSchema>;
export type WalletTransaction = typeof walletTransactions.$inferSelect;

export type InsertSetting = z.infer<typeof insertSettingSchema>;
export type Setting = typeof settings.$inferSelect;

export type InsertWheelItem = z.infer<typeof insertWheelItemSchema>;
export type WheelItem = typeof wheelItems.$inferSelect;

export type InsertWheelSpin = z.infer<typeof insertWheelSpinSchema>;
export type WheelSpin = typeof wheelSpins.$inferSelect;

export type InsertActiveReward = z.infer<typeof insertActiveRewardSchema>;
export type ActiveReward = typeof activeRewards.$inferSelect;

export type InsertXpStats = z.infer<typeof insertXpStatsSchema>;
export type XpStats = typeof xpStats.$inferSelect;

export type InsertEvolutionStage = z.infer<typeof insertEvolutionStageSchema>;
export type EvolutionStage = typeof evolutionStages.$inferSelect;

export type InsertNote = z.infer<typeof insertNoteSchema>;
export type Note = typeof notes.$inferSelect;

export type InsertAppSection = z.infer<typeof insertAppSectionSchema>;
export type AppSection = typeof appSections.$inferSelect;

export type InsertDashboardChart = z.infer<typeof insertDashboardChartSchema>;
export type DashboardChart = typeof dashboardCharts.$inferSelect;

export type InsertChartConfig = z.infer<typeof insertChartConfigSchema>;
export type ChartConfig = typeof chartConfigs.$inferSelect;

export type InsertChartSeries = z.infer<typeof insertChartSeriesSchema>;
export type ChartSeries = typeof chartSeries.$inferSelect;

export type InsertChartDataSource = z.infer<typeof insertChartDataSourceSchema>;
export type ChartDataSource = typeof chartDataSources.$inferSelect;

export type InsertChartFieldMapping = z.infer<typeof insertChartFieldMappingSchema>;
export type ChartFieldMapping = typeof chartFieldMappings.$inferSelect;

export type InsertSubtask = z.infer<typeof insertSubtaskSchema>;
export type Subtask = typeof subtasks.$inferSelect;

export type InsertSubtaskNote = z.infer<typeof insertSubtaskNoteSchema>;
export type SubtaskNote = typeof subtaskNotes.$inferSelect;

export type InsertDebt = z.infer<typeof insertDebtSchema>;
export type Debt = typeof debts.$inferSelect;

export type InsertDebtPayment = z.infer<typeof insertDebtPaymentSchema>;
export type DebtPayment = typeof debtPayments.$inferSelect;

export type InsertMedicationType = z.infer<typeof insertMedicationTypeSchema>;
export type MedicationType = typeof medicationTypes.$inferSelect;

export type InsertDoseOption = z.infer<typeof insertDoseOptionSchema>;
export type DoseOption = typeof doseOptions.$inferSelect;

export type InsertMedicationTypeDose = z.infer<typeof insertMedicationTypeDoseSchema>;
export type MedicationTypeDose = typeof medicationTypeDoses.$inferSelect;

export type InsertMedication = z.infer<typeof insertMedicationSchema>;
export type Medication = typeof medications.$inferSelect;

export type InsertSleepSession = z.infer<typeof insertSleepSessionSchema>;
export type SleepSession = typeof sleepSessions.$inferSelect;

export type InsertBackup = z.infer<typeof insertBackupSchema>;
export type Backup = typeof backups.$inferSelect;

export const createChartWithRelationsSchema = insertChartConfigSchema.extend({
  dataSources: z.array(insertChartDataSourceSchema.omit({ chartId: true })),
  fieldMappings: z.array(
    insertChartFieldMappingSchema.omit({ chartId: true, dataSourceId: true }).extend({
      sourceKey: z.string().optional(), // Frontend sends sourceKey, backend maps to dataSourceId
    })
  ).optional(),
});

export type CreateChartWithRelations = z.infer<typeof createChartWithRelationsSchema>;
