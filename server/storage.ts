import { db } from "./db";
import { eq, desc, and, sql, gte, lte, isNull, isNotNull } from "drizzle-orm";
import {
  categories,
  subcategories,
  tasks,
  savedTasks,
  savedTaskSubtasks,
  calendarEvents,
  rewards,
  walletTransactions,
  settings,
  wheelItems,
  wheelSpins,
  activeRewards,
  xpStats,
  evolutionStages,
  notes,
  appSections,
  dashboardCharts,
  subtasks,
  subtaskNotes,
  debts,
  debtPayments,
  medicationTypes,
  doseOptions,
  medicationTypeDoses,
  medications,
  sleepSessions,
  backups,
  type InsertCategory,
  type Category,
  type InsertSubcategory,
  type Subcategory,
  type InsertTask,
  type Task,
  type InsertSavedTask,
  type SavedTask,
  type InsertSavedTaskSubtask,
  type SavedTaskSubtask,
  type InsertCalendarEvent,
  type CalendarEvent,
  type InsertReward,
  type Reward,
  type InsertWalletTransaction,
  type WalletTransaction,
  type InsertSetting,
  type Setting,
  type InsertWheelItem,
  type WheelItem,
  type InsertWheelSpin,
  type WheelSpin,
  type InsertActiveReward,
  type ActiveReward,
  type InsertXpStats,
  type XpStats,
  type InsertEvolutionStage,
  type EvolutionStage,
  type InsertNote,
  type Note,
  type InsertAppSection,
  type AppSection,
  type InsertDashboardChart,
  type DashboardChart,
  type InsertSubtask,
  type Subtask,
  type InsertSubtaskNote,
  type SubtaskNote,
  type InsertDebt,
  type Debt,
  type InsertDebtPayment,
  type DebtPayment,
  type InsertMedicationType,
  type MedicationType,
  type InsertDoseOption,
  type DoseOption,
  type InsertMedicationTypeDose,
  type MedicationTypeDose,
  type InsertMedication,
  type Medication,
  type InsertSleepSession,
  type SleepSession,
  type InsertBackup,
  type Backup,
} from "@shared/schema";

export interface IStorage {
  // Categories
  getCategories(): Promise<Category[]>;
  getCategory(id: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;
  updateCategory(id: string, category: Partial<InsertCategory>): Promise<Category | undefined>;
  deleteCategory(id: string): Promise<void>;

  // Subcategories
  getSubcategories(categoryId?: string): Promise<Subcategory[]>;
  getSubcategory(id: string): Promise<Subcategory | undefined>;
  createSubcategory(subcategory: InsertSubcategory): Promise<Subcategory>;
  updateSubcategory(id: string, subcategory: Partial<InsertSubcategory>): Promise<Subcategory | undefined>;
  deleteSubcategory(id: string): Promise<void>;

  // Tasks
  getTasks(status?: string): Promise<Task[]>;
  getTask(id: string): Promise<Task | undefined>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: string, task: Partial<InsertTask>): Promise<Task | undefined>;
  deleteTask(id: string): Promise<void>;
  transferTaskToCalendar(taskId: string, eventData: InsertCalendarEvent): Promise<CalendarEvent>;

  // Subtasks
  getSubtasks(parentTaskId?: string): Promise<Subtask[]>;
  getSubtask(id: string): Promise<Subtask | undefined>;
  createSubtask(subtask: InsertSubtask): Promise<Subtask>;
  updateSubtask(id: string, subtask: Partial<InsertSubtask>): Promise<Subtask | undefined>;
  deleteSubtask(id: string): Promise<void>;

  // Subtask Notes
  getSubtaskNotes(subtaskId: string): Promise<SubtaskNote[]>;
  getSubtaskNote(id: string): Promise<SubtaskNote | undefined>;
  createSubtaskNote(note: InsertSubtaskNote): Promise<SubtaskNote>;
  updateSubtaskNote(id: string, note: Partial<InsertSubtaskNote>): Promise<SubtaskNote | undefined>;
  deleteSubtaskNote(id: string): Promise<void>;

  // Saved Tasks
  getSavedTasks(): Promise<SavedTask[]>;
  getSavedTask(id: string): Promise<SavedTask | undefined>;
  createSavedTask(task: InsertSavedTask): Promise<SavedTask>;
  updateSavedTask(id: string, task: Partial<InsertSavedTask>): Promise<SavedTask | undefined>;
  deleteSavedTask(id: string): Promise<void>;

  // Saved Task Subtasks
  getSavedTaskSubtasks(savedTaskId?: string): Promise<SavedTaskSubtask[]>;
  getSavedTaskSubtask(id: string): Promise<SavedTaskSubtask | undefined>;
  createSavedTaskSubtask(subtask: InsertSavedTaskSubtask): Promise<SavedTaskSubtask>;
  updateSavedTaskSubtask(id: string, subtask: Partial<InsertSavedTaskSubtask>): Promise<SavedTaskSubtask | undefined>;
  deleteSavedTaskSubtask(id: string): Promise<void>;

  // Calendar Events
  getCalendarEvents(): Promise<CalendarEvent[]>;
  getCalendarEvent(id: string): Promise<CalendarEvent | undefined>;
  createCalendarEvent(event: InsertCalendarEvent): Promise<CalendarEvent>;
  updateCalendarEvent(id: string, event: Partial<InsertCalendarEvent>): Promise<CalendarEvent | undefined>;
  deleteCalendarEvent(id: string): Promise<void>;
  cleanupExpiredCalendarEvents(): Promise<{ movedCount: number; movedEvents: string[] }>;

  // Rewards
  getRewards(active?: boolean): Promise<Reward[]>;
  getReward(id: string): Promise<Reward | undefined>;
  createReward(reward: InsertReward): Promise<Reward>;
  updateReward(id: string, reward: Partial<InsertReward>): Promise<Reward | undefined>;
  deleteReward(id: string): Promise<void>;

  // Wallet Transactions
  getWalletTransactions(): Promise<WalletTransaction[]>;
  createWalletTransaction(transaction: InsertWalletTransaction): Promise<WalletTransaction>;
  getWalletBalance(): Promise<{ ticketBalance: number; coinBalance: number }>;

  // Settings
  getSetting(key: string): Promise<Setting | undefined>;
  setSetting(setting: InsertSetting): Promise<Setting>;

  // Wheel Items
  getWheelItems(): Promise<WheelItem[]>;
  getWheelItem(id: string): Promise<WheelItem | undefined>;
  createWheelItem(item: InsertWheelItem): Promise<WheelItem>;
  updateWheelItem(id: string, item: Partial<InsertWheelItem>): Promise<WheelItem | undefined>;
  deleteWheelItem(id: string): Promise<void>;

  // Wheel Spins
  getWheelSpins(status?: string, period?: string): Promise<WheelSpin[]>;
  getWheelSpin(id: string): Promise<WheelSpin | undefined>;
  createWheelSpin(spin: InsertWheelSpin): Promise<WheelSpin>;
  updateWheelSpin(id: string, spin: Partial<InsertWheelSpin>): Promise<WheelSpin | undefined>;
  deleteWheelSpin(id: string): Promise<void>;
  getWheelSpinMetrics(period?: string): Promise<{ count: number }>;

  // Active Rewards
  getActiveRewards(): Promise<ActiveReward[]>;
  getActiveReward(id: string): Promise<ActiveReward | undefined>;
  createActiveReward(reward: InsertActiveReward): Promise<ActiveReward>;
  updateActiveReward(id: string, reward: Partial<InsertActiveReward>): Promise<ActiveReward | undefined>;
  deleteActiveReward(id: string): Promise<void>;

  // XP Stats
  getXpStats(): Promise<XpStats | undefined>;
  updateXpStats(stats: Partial<InsertXpStats>): Promise<XpStats>;
  addXp(amount: number): Promise<XpStats>;

  // Evolution Stages
  getEvolutionStages(): Promise<EvolutionStage[]>;
  getEvolutionStage(id: string): Promise<EvolutionStage | undefined>;
  createEvolutionStage(stage: InsertEvolutionStage): Promise<EvolutionStage>;
  updateEvolutionStage(id: string, stage: Partial<InsertEvolutionStage>): Promise<EvolutionStage | undefined>;
  deleteEvolutionStage(id: string): Promise<void>;

  // Notes
  getNotes(includeArchived?: boolean): Promise<Note[]>;
  getNote(id: string): Promise<Note | undefined>;
  createNote(note: InsertNote): Promise<Note>;
  updateNote(id: string, note: Partial<InsertNote>): Promise<Note | undefined>;
  archiveNote(id: string): Promise<Note | undefined>;
  restoreNote(id: string): Promise<Note | undefined>;
  deleteNote(id: string): Promise<void>;
  toggleFavoriteNote(id: string): Promise<Note | undefined>;
  duplicateNote(id: string): Promise<Note>;

  // App Sections
  getAppSections(): Promise<AppSection[]>;
  getAppSection(id: string): Promise<AppSection | undefined>;
  createAppSection(section: InsertAppSection): Promise<AppSection>;
  updateAppSection(id: string, section: Partial<InsertAppSection>): Promise<AppSection | undefined>;
  deleteAppSection(id: string): Promise<void>;
  initializeDefaultSections(): Promise<void>;

  // Dashboard Charts
  getDashboardCharts(): Promise<DashboardChart[]>;
  getDashboardChart(id: string): Promise<DashboardChart | undefined>;
  createDashboardChart(chart: InsertDashboardChart): Promise<DashboardChart>;
  updateDashboardChart(id: string, chart: Partial<InsertDashboardChart>): Promise<DashboardChart | undefined>;
  deleteDashboardChart(id: string): Promise<void>;
  initializeDefaultCharts(): Promise<void>;

  // Debts
  getDebts(): Promise<Debt[]>;
  getDebt(id: string): Promise<Debt | undefined>;
  createDebt(debt: InsertDebt): Promise<Debt>;
  updateDebt(id: string, debt: Partial<InsertDebt>): Promise<Debt | undefined>;
  deleteDebt(id: string): Promise<void>;

  // Debt Payments
  getDebtPayments(debtId: string): Promise<DebtPayment[]>;
  createDebtPayment(debtId: string, payment: Omit<InsertDebtPayment, 'debtId'>): Promise<DebtPayment>;
  deleteDebtPayment(id: string): Promise<void>;

  // Medications
  getMedications(): Promise<Medication[]>;
  getMedication(id: string): Promise<Medication | undefined>;
  createMedication(medication: InsertMedication): Promise<Medication>;
  updateMedication(id: string, medication: Partial<InsertMedication>): Promise<Medication | undefined>;
  deleteMedication(id: string): Promise<void>;

  // Sleep Sessions
  getSleepSessions(): Promise<SleepSession[]>;
  getSleepSession(id: string): Promise<SleepSession | undefined>;
  createSleepSession(session: InsertSleepSession): Promise<SleepSession>;
  updateSleepSession(id: string, session: Partial<InsertSleepSession>): Promise<SleepSession | undefined>;
  deleteSleepSession(id: string): Promise<void>;

  // Backups
  getBackups(): Promise<Backup[]>;
  getBackup(id: string): Promise<Backup | undefined>;
  createBackup(backup: InsertBackup): Promise<Backup>;
  deleteBackup(id: string): Promise<void>;
  getBackupCount(): Promise<number>;
  getOldestBackup(): Promise<Backup | undefined>;
}

export class DbStorage implements IStorage {
  // Categories
  async getCategories(): Promise<Category[]> {
    return db.select().from(categories).orderBy(categories.name);
  }

  async getCategory(id: string): Promise<Category | undefined> {
    const result = await db.select().from(categories).where(eq(categories.id, id)).limit(1);
    return result[0];
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    const result = await db.insert(categories).values(category).returning();
    return result[0];
  }

  async updateCategory(id: string, category: Partial<InsertCategory>): Promise<Category | undefined> {
    const result = await db.update(categories).set(category).where(eq(categories.id, id)).returning();
    return result[0];
  }

  async deleteCategory(id: string): Promise<void> {
    await db.delete(categories).where(eq(categories.id, id));
  }

  // Subcategories
  async getSubcategories(categoryId?: string): Promise<Subcategory[]> {
    if (categoryId) {
      return db.select().from(subcategories).where(eq(subcategories.categoryId, categoryId)).orderBy(subcategories.name);
    }
    return db.select().from(subcategories).orderBy(subcategories.name);
  }

  async getSubcategory(id: string): Promise<Subcategory | undefined> {
    const result = await db.select().from(subcategories).where(eq(subcategories.id, id)).limit(1);
    return result[0];
  }

  async createSubcategory(subcategory: InsertSubcategory): Promise<Subcategory> {
    const result = await db.insert(subcategories).values(subcategory).returning();
    return result[0];
  }

  async updateSubcategory(id: string, subcategory: Partial<InsertSubcategory>): Promise<Subcategory | undefined> {
    const result = await db.update(subcategories).set(subcategory).where(eq(subcategories.id, id)).returning();
    return result[0];
  }

  async deleteSubcategory(id: string): Promise<void> {
    await db.delete(subcategories).where(eq(subcategories.id, id));
  }

  // Tasks
  async getTasks(status?: string): Promise<Task[]> {
    if (status) {
      return db.select().from(tasks).where(eq(tasks.status, status)).orderBy(desc(tasks.createdAt));
    }
    return db.select().from(tasks).orderBy(desc(tasks.createdAt));
  }

  async getTask(id: string): Promise<Task | undefined> {
    const result = await db.select().from(tasks).where(eq(tasks.id, id)).limit(1);
    return result[0];
  }

  async createTask(task: InsertTask): Promise<Task> {
    const result = await db.insert(tasks).values(task).returning();
    return result[0];
  }

  async updateTask(id: string, task: Partial<InsertTask>): Promise<Task | undefined> {
    const result = await db.update(tasks).set(task).where(eq(tasks.id, id)).returning();
    return result[0];
  }

  async deleteTask(id: string): Promise<void> {
    await db.delete(tasks).where(eq(tasks.id, id));
  }

  async transferTaskToCalendar(taskId: string, eventData: InsertCalendarEvent): Promise<CalendarEvent> {
    return await db.transaction(async (tx) => {
      const taskResult = await tx.select().from(tasks).where(eq(tasks.id, taskId)).limit(1);
      const task = taskResult[0];
      
      if (!task) {
        throw new Error("Task not found");
      }
      
      const mergedEventData: InsertCalendarEvent = {
        ...eventData,
        title: task.title,
        categoryId: task.categoryId,
        subcategoryId: task.subcategoryId,
        pointType: task.pointType,
        points: task.points,
        xp: task.xp,
        completed: task.status === 'completed',
        timerStatus: task.timerStatus,
        timerElapsedSeconds: task.timerElapsedSeconds,
        timerStartedAt: task.timerStartedAt,
        completedAt: task.completedAt,
      };
      
      const newEvent = await tx.insert(calendarEvents).values(mergedEventData).returning();
      const event = newEvent[0];
      
      if (!event) {
        throw new Error("Failed to create calendar event");
      }
      
      await tx.update(subtasks)
        .set({ parentTaskId: event.id })
        .where(eq(subtasks.parentTaskId, taskId));
      
      await tx.delete(tasks).where(eq(tasks.id, taskId));
      
      return event;
    });
  }

  // Subtasks
  async getSubtasks(parentTaskId?: string): Promise<Subtask[]> {
    if (parentTaskId) {
      return db.select().from(subtasks).where(eq(subtasks.parentTaskId, parentTaskId)).orderBy(subtasks.displayOrder, desc(subtasks.createdAt));
    }
    return db.select().from(subtasks).orderBy(desc(subtasks.createdAt));
  }

  async getSubtask(id: string): Promise<Subtask | undefined> {
    const result = await db.select().from(subtasks).where(eq(subtasks.id, id)).limit(1);
    return result[0];
  }

  async createSubtask(subtask: InsertSubtask): Promise<Subtask> {
    const result = await db.insert(subtasks).values(subtask).returning();
    return result[0];
  }

  async updateSubtask(id: string, subtask: Partial<InsertSubtask>): Promise<Subtask | undefined> {
    const result = await db.update(subtasks).set(subtask).where(eq(subtasks.id, id)).returning();
    return result[0];
  }

  async deleteSubtask(id: string): Promise<void> {
    await db.delete(subtasks).where(eq(subtasks.id, id));
  }

  // Subtask Notes
  async getSubtaskNotes(subtaskId: string): Promise<SubtaskNote[]> {
    return db.select().from(subtaskNotes).where(eq(subtaskNotes.subtaskId, subtaskId)).orderBy(desc(subtaskNotes.createdAt));
  }

  async getSubtaskNote(id: string): Promise<SubtaskNote | undefined> {
    const result = await db.select().from(subtaskNotes).where(eq(subtaskNotes.id, id)).limit(1);
    return result[0];
  }

  async createSubtaskNote(note: InsertSubtaskNote): Promise<SubtaskNote> {
    const result = await db.insert(subtaskNotes).values(note).returning();
    return result[0];
  }

  async updateSubtaskNote(id: string, note: Partial<InsertSubtaskNote>): Promise<SubtaskNote | undefined> {
    const updatedAt = new Date();
    const result = await db.update(subtaskNotes).set({ ...note, updatedAt }).where(eq(subtaskNotes.id, id)).returning();
    return result[0];
  }

  async deleteSubtaskNote(id: string): Promise<void> {
    await db.delete(subtaskNotes).where(eq(subtaskNotes.id, id));
  }

  // Saved Tasks
  async getSavedTasks(): Promise<SavedTask[]> {
    return db.select().from(savedTasks).orderBy(desc(savedTasks.createdAt));
  }

  async getSavedTask(id: string): Promise<SavedTask | undefined> {
    const result = await db.select().from(savedTasks).where(eq(savedTasks.id, id)).limit(1);
    return result[0];
  }

  async createSavedTask(task: InsertSavedTask): Promise<SavedTask> {
    const result = await db.insert(savedTasks).values(task).returning();
    return result[0];
  }

  async updateSavedTask(id: string, task: Partial<InsertSavedTask>): Promise<SavedTask | undefined> {
    const result = await db.update(savedTasks).set(task).where(eq(savedTasks.id, id)).returning();
    return result[0];
  }

  async deleteSavedTask(id: string): Promise<void> {
    await db.delete(savedTasks).where(eq(savedTasks.id, id));
  }

  // Saved Task Subtasks
  async getSavedTaskSubtasks(savedTaskId?: string): Promise<SavedTaskSubtask[]> {
    if (savedTaskId) {
      return db.select().from(savedTaskSubtasks).where(eq(savedTaskSubtasks.savedTaskId, savedTaskId)).orderBy(savedTaskSubtasks.displayOrder, desc(savedTaskSubtasks.createdAt));
    }
    return db.select().from(savedTaskSubtasks).orderBy(desc(savedTaskSubtasks.createdAt));
  }

  async getSavedTaskSubtask(id: string): Promise<SavedTaskSubtask | undefined> {
    const result = await db.select().from(savedTaskSubtasks).where(eq(savedTaskSubtasks.id, id)).limit(1);
    return result[0];
  }

  async createSavedTaskSubtask(subtask: InsertSavedTaskSubtask): Promise<SavedTaskSubtask> {
    const result = await db.insert(savedTaskSubtasks).values(subtask).returning();
    return result[0];
  }

  async updateSavedTaskSubtask(id: string, subtask: Partial<InsertSavedTaskSubtask>): Promise<SavedTaskSubtask | undefined> {
    const result = await db.update(savedTaskSubtasks).set(subtask).where(eq(savedTaskSubtasks.id, id)).returning();
    return result[0];
  }

  async deleteSavedTaskSubtask(id: string): Promise<void> {
    await db.delete(savedTaskSubtasks).where(eq(savedTaskSubtasks.id, id));
  }

  // Calendar Events
  async getCalendarEvents(): Promise<CalendarEvent[]> {
    return db.select().from(calendarEvents).orderBy(calendarEvents.date);
  }

  async getCalendarEvent(id: string): Promise<CalendarEvent | undefined> {
    const result = await db.select().from(calendarEvents).where(eq(calendarEvents.id, id)).limit(1);
    return result[0];
  }

  async createCalendarEvent(event: InsertCalendarEvent): Promise<CalendarEvent> {
    const result = await db.insert(calendarEvents).values(event).returning();
    return result[0];
  }

  async updateCalendarEvent(id: string, event: Partial<InsertCalendarEvent>): Promise<CalendarEvent | undefined> {
    const result = await db.update(calendarEvents).set(event).where(eq(calendarEvents.id, id)).returning();
    return result[0];
  }

  async deleteCalendarEvent(id: string): Promise<void> {
    await db.delete(calendarEvents).where(eq(calendarEvents.id, id));
  }

  async cleanupExpiredCalendarEvents(): Promise<{ movedCount: number; movedEvents: string[] }> {
    const now = new Date();
    const movedEvents: string[] = [];

    // Find all non-completed events
    const allEvents = await db
      .select()
      .from(calendarEvents)
      .where(eq(calendarEvents.completed, false));

    // Filter events by datetime (date + time) older than 24 hours
    const expiredEvents = allEvents.filter(event => {
      // Skip events with null time to avoid errors
      if (!event.time) {
        return false;
      }
      
      const eventDate = new Date(event.date);
      const [hours, minutes] = event.time.split(':').map(Number);
      eventDate.setHours(hours, minutes, 0, 0);
      
      const timeDiff = now.getTime() - eventDate.getTime();
      return timeDiff > 24 * 60 * 60 * 1000;
    });

    // Move each expired event to the to-do list with per-event error handling
    for (const event of expiredEvents) {
      try {
        // Create a task from the event
        await this.createTask({
          title: event.title,
          categoryId: event.categoryId,
          subcategoryId: event.subcategoryId,
          pointType: event.pointType as 'ticket' | 'coin',
          points: event.points,
          xp: event.xp,
          timerStatus: event.timerStatus as 'idle' | 'running' | 'paused',
          timerElapsedSeconds: event.timerElapsedSeconds,
          timerStartedAt: event.timerStartedAt,
        });

        // Delete the event from calendar
        await this.deleteCalendarEvent(event.id);
        
        movedEvents.push(event.id);
      } catch (error) {
        console.error(`Failed to migrate event ${event.id}:`, error);
        // Continue with next event even if one fails
      }
    }

    return {
      movedCount: movedEvents.length,
      movedEvents,
    };
  }

  // Rewards
  async getRewards(active?: boolean): Promise<Reward[]> {
    if (active !== undefined) {
      return db.select().from(rewards).where(eq(rewards.isActive, active)).orderBy(rewards.name);
    }
    return db.select().from(rewards).orderBy(rewards.name);
  }

  async getReward(id: string): Promise<Reward | undefined> {
    const result = await db.select().from(rewards).where(eq(rewards.id, id)).limit(1);
    return result[0];
  }

  async createReward(reward: InsertReward): Promise<Reward> {
    const result = await db.insert(rewards).values(reward).returning();
    return result[0];
  }

  async updateReward(id: string, reward: Partial<InsertReward>): Promise<Reward | undefined> {
    const result = await db.update(rewards).set(reward).where(eq(rewards.id, id)).returning();
    return result[0];
  }

  async deleteReward(id: string): Promise<void> {
    await db.delete(rewards).where(eq(rewards.id, id));
  }

  // Wallet Transactions
  async getWalletTransactions(): Promise<WalletTransaction[]> {
    return db.select().from(walletTransactions).orderBy(desc(walletTransactions.createdAt));
  }

  async createWalletTransaction(transaction: InsertWalletTransaction): Promise<WalletTransaction> {
    const result = await db.insert(walletTransactions).values(transaction).returning();
    return result[0];
  }

  async getWalletBalance(): Promise<{ ticketBalance: number; coinBalance: number }> {
    const transactions = await this.getWalletTransactions();
    
    let ticketBalance = 0;
    let coinBalance = 0;

    transactions.forEach(tx => {
      const amount = tx.type === 'earn' ? tx.amount : -tx.amount;
      if (tx.pointType === 'ticket') {
        ticketBalance += amount;
      } else if (tx.pointType === 'coin') {
        coinBalance += amount;
      }
    });

    return { ticketBalance, coinBalance };
  }

  // Settings
  async getSetting(key: string): Promise<Setting | undefined> {
    const result = await db.select().from(settings).where(eq(settings.key, key)).limit(1);
    return result[0];
  }

  async setSetting(setting: InsertSetting): Promise<Setting> {
    const existing = await this.getSetting(setting.key);
    if (existing) {
      const result = await db.update(settings).set({ value: setting.value }).where(eq(settings.key, setting.key)).returning();
      return result[0];
    }
    const result = await db.insert(settings).values(setting).returning();
    return result[0];
  }

  async getAllSettings(): Promise<Setting[]> {
    return db.select().from(settings);
  }

  // Wheel Items
  async getWheelItems(): Promise<WheelItem[]> {
    return db.select().from(wheelItems).where(eq(wheelItems.isActive, true)).orderBy(wheelItems.name);
  }

  async getWheelItem(id: string): Promise<WheelItem | undefined> {
    const result = await db.select().from(wheelItems).where(eq(wheelItems.id, id)).limit(1);
    return result[0];
  }

  async createWheelItem(item: InsertWheelItem): Promise<WheelItem> {
    const result = await db.insert(wheelItems).values(item).returning();
    return result[0];
  }

  async updateWheelItem(id: string, item: Partial<InsertWheelItem>): Promise<WheelItem | undefined> {
    const result = await db.update(wheelItems).set(item).where(eq(wheelItems.id, id)).returning();
    return result[0];
  }

  async deleteWheelItem(id: string): Promise<void> {
    await db.delete(wheelItems).where(eq(wheelItems.id, id));
  }

  // Wheel Spins
  async getWheelSpins(status?: string, period?: string): Promise<WheelSpin[]> {
    const conditions = [];
    
    if (status) {
      conditions.push(eq(wheelSpins.status, status));
    }
    
    if (period) {
      const now = new Date();
      let startDate: Date;
      
      switch (period) {
        case 'day':
          startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          break;
        case 'week':
          const dayOfWeek = now.getDay();
          startDate = new Date(now.getTime() - dayOfWeek * 24 * 60 * 60 * 1000);
          startDate.setHours(0, 0, 0, 0);
          break;
        case 'month':
          startDate = new Date(now.getFullYear(), now.getMonth(), 1);
          break;
        default:
          startDate = new Date(0);
      }
      
      conditions.push(gte(wheelSpins.createdAt, startDate));
    }
    
    if (conditions.length > 0) {
      const results = await db
        .select({
          id: wheelSpins.id,
          wheelItemId: wheelSpins.wheelItemId,
          multiplier: wheelSpins.multiplier,
          status: wheelSpins.status,
          createdAt: wheelSpins.createdAt,
          consumedAt: wheelSpins.consumedAt,
          wheelItem: wheelItems,
        })
        .from(wheelSpins)
        .leftJoin(wheelItems, eq(wheelSpins.wheelItemId, wheelItems.id))
        .where(and(...conditions))
        .orderBy(desc(wheelSpins.createdAt));
      
      return results as any;
    }
    
    const results = await db
      .select({
        id: wheelSpins.id,
        wheelItemId: wheelSpins.wheelItemId,
        multiplier: wheelSpins.multiplier,
        status: wheelSpins.status,
        createdAt: wheelSpins.createdAt,
        consumedAt: wheelSpins.consumedAt,
        wheelItem: wheelItems,
      })
      .from(wheelSpins)
      .leftJoin(wheelItems, eq(wheelSpins.wheelItemId, wheelItems.id))
      .orderBy(desc(wheelSpins.createdAt));
    
    return results as any;
  }

  async getWheelSpin(id: string): Promise<WheelSpin | undefined> {
    const result = await db.select().from(wheelSpins).where(eq(wheelSpins.id, id)).limit(1);
    return result[0];
  }

  async createWheelSpin(spin: InsertWheelSpin): Promise<WheelSpin> {
    const result = await db.insert(wheelSpins).values(spin).returning();
    return result[0];
  }

  async updateWheelSpin(id: string, spin: Partial<InsertWheelSpin>): Promise<WheelSpin | undefined> {
    const result = await db.update(wheelSpins).set(spin).where(eq(wheelSpins.id, id)).returning();
    return result[0];
  }

  async deleteWheelSpin(id: string): Promise<void> {
    await db.delete(wheelSpins).where(eq(wheelSpins.id, id));
  }

  async getWheelSpinMetrics(period?: string): Promise<{ count: number }> {
    if (period) {
      const now = new Date();
      let startDate: Date;
      
      switch (period) {
        case 'day':
          startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          break;
        case 'week':
          const dayOfWeek = now.getDay();
          startDate = new Date(now.getTime() - dayOfWeek * 24 * 60 * 60 * 1000);
          startDate.setHours(0, 0, 0, 0);
          break;
        case 'month':
          startDate = new Date(now.getFullYear(), now.getMonth(), 1);
          break;
        default:
          startDate = new Date(0);
      }
      
      const result = await db.select({ count: sql<number>`count(*)::int` })
        .from(wheelSpins)
        .where(gte(wheelSpins.createdAt, startDate));
      return { count: result[0]?.count || 0 };
    }
    
    const result = await db.select({ count: sql<number>`count(*)::int` }).from(wheelSpins);
    return { count: result[0]?.count || 0 };
  }

  // Active Rewards
  async getActiveRewards(): Promise<ActiveReward[]> {
    return db.select().from(activeRewards)
      .where(eq(activeRewards.isExpired, false))
      .orderBy(desc(activeRewards.displayPriority), desc(activeRewards.activatedAt));
  }

  async getActiveReward(id: string): Promise<ActiveReward | undefined> {
    const result = await db.select().from(activeRewards).where(eq(activeRewards.id, id)).limit(1);
    return result[0];
  }

  async createActiveReward(reward: InsertActiveReward): Promise<ActiveReward> {
    const result = await db.insert(activeRewards).values(reward).returning();
    return result[0];
  }

  async updateActiveReward(id: string, reward: Partial<InsertActiveReward>): Promise<ActiveReward | undefined> {
    const result = await db.update(activeRewards).set(reward).where(eq(activeRewards.id, id)).returning();
    return result[0];
  }

  async deleteActiveReward(id: string): Promise<void> {
    await db.delete(activeRewards).where(eq(activeRewards.id, id));
  }

  // XP Stats
  async getXpStats(): Promise<XpStats | undefined> {
    const result = await db.select().from(xpStats).limit(1);
    if (result.length === 0) {
      const newStats = await db.insert(xpStats).values({ totalXp: 0, currentLevel: 0 }).returning();
      return newStats[0];
    }
    return result[0];
  }

  async updateXpStats(stats: Partial<InsertXpStats>): Promise<XpStats> {
    const current = await this.getXpStats();
    if (!current) {
      const newStats = await db.insert(xpStats).values(stats).returning();
      return newStats[0];
    }
    const result = await db.update(xpStats).set({ ...stats, updatedAt: new Date() }).where(eq(xpStats.id, current.id)).returning();
    return result[0];
  }

  async addXp(amount: number): Promise<XpStats> {
    const current = await this.getXpStats();
    if (!current) {
      const newStats = await db.insert(xpStats).values({ totalXp: amount, currentLevel: 0 }).returning();
      return newStats[0];
    }
    const newTotalXp = current.totalXp + amount;
    
    const stages = await this.getEvolutionStages();
    const sortedStages = [...stages].sort((a, b) => a.xpThreshold - b.xpThreshold);
    
    let newStageId = current.currentStageId;
    let newLevel = current.currentLevel;
    
    for (const stage of sortedStages) {
      if (newTotalXp >= stage.xpThreshold) {
        newStageId = stage.id;
        newLevel = stage.order;
      }
    }
    
    const result = await db.update(xpStats).set({ 
      totalXp: newTotalXp, 
      currentLevel: newLevel, 
      currentStageId: newStageId,
      updatedAt: new Date()
    }).where(eq(xpStats.id, current.id)).returning();
    return result[0];
  }

  // Evolution Stages
  async getEvolutionStages(): Promise<EvolutionStage[]> {
    return db.select().from(evolutionStages).orderBy(evolutionStages.order);
  }

  async getEvolutionStage(id: string): Promise<EvolutionStage | undefined> {
    const result = await db.select().from(evolutionStages).where(eq(evolutionStages.id, id)).limit(1);
    return result[0];
  }

  async createEvolutionStage(stage: InsertEvolutionStage): Promise<EvolutionStage> {
    const result = await db.insert(evolutionStages).values(stage).returning();
    return result[0];
  }

  async updateEvolutionStage(id: string, stage: Partial<InsertEvolutionStage>): Promise<EvolutionStage | undefined> {
    // Filter out undefined values to avoid Drizzle errors
    const cleanStage = Object.fromEntries(
      Object.entries(stage).filter(([_, value]) => value !== undefined)
    ) as Partial<InsertEvolutionStage>;
    
    const result = await db.update(evolutionStages).set(cleanStage).where(eq(evolutionStages.id, id)).returning();
    return result[0];
  }

  async deleteEvolutionStage(id: string): Promise<void> {
    await db.delete(evolutionStages).where(eq(evolutionStages.id, id));
  }

  // Notes
  async getNotes(includeArchived = false): Promise<Note[]> {
    if (includeArchived) {
      return db.select().from(notes).where(isNotNull(notes.archivedAt)).orderBy(desc(notes.updatedAt));
    }
    return db.select().from(notes).where(isNull(notes.archivedAt)).orderBy(desc(notes.updatedAt));
  }

  async getNote(id: string): Promise<Note | undefined> {
    const result = await db.select().from(notes).where(eq(notes.id, id)).limit(1);
    return result[0];
  }

  async createNote(note: InsertNote): Promise<Note> {
    const result = await db.insert(notes).values(note).returning();
    return result[0];
  }

  async updateNote(id: string, note: Partial<InsertNote>): Promise<Note | undefined> {
    const cleanNote = Object.fromEntries(
      Object.entries(note).filter(([_, value]) => value !== undefined)
    ) as Partial<InsertNote>;
    
    const result = await db.update(notes).set({
      ...cleanNote,
      updatedAt: new Date()
    }).where(eq(notes.id, id)).returning();
    return result[0];
  }

  async archiveNote(id: string): Promise<Note | undefined> {
    const result = await db.update(notes).set({
      archivedAt: new Date(),
      updatedAt: new Date()
    }).where(eq(notes.id, id)).returning();
    return result[0];
  }

  async restoreNote(id: string): Promise<Note | undefined> {
    const result = await db.update(notes).set({
      archivedAt: null,
      updatedAt: new Date()
    }).where(eq(notes.id, id)).returning();
    return result[0];
  }

  async deleteNote(id: string): Promise<void> {
    await db.delete(notes).where(eq(notes.id, id));
  }

  async toggleFavoriteNote(id: string): Promise<Note | undefined> {
    const note = await this.getNote(id);
    if (!note) return undefined;
    
    const result = await db.update(notes).set({
      isFavorite: !note.isFavorite,
      updatedAt: new Date()
    }).where(eq(notes.id, id)).returning();
    return result[0];
  }

  async duplicateNote(id: string): Promise<Note> {
    const original = await this.getNote(id);
    if (!original) throw new Error('Note not found');
    
    const { id: _, createdAt, updatedAt, ...noteData } = original;
    const result = await db.insert(notes).values({
      ...noteData,
      title: `${noteData.title} (copie)`,
    }).returning();
    return result[0];
  }

  // App Sections
  async getAppSections(): Promise<AppSection[]> {
    return db.select().from(appSections).orderBy(appSections.displayOrder);
  }

  async getAppSection(id: string): Promise<AppSection | undefined> {
    const result = await db.select().from(appSections).where(eq(appSections.id, id)).limit(1);
    return result[0];
  }

  async createAppSection(section: InsertAppSection): Promise<AppSection> {
    const result = await db.insert(appSections).values(section).returning();
    return result[0];
  }

  async updateAppSection(id: string, section: Partial<InsertAppSection>): Promise<AppSection | undefined> {
    const cleanSection = Object.fromEntries(
      Object.entries(section).filter(([_, value]) => value !== undefined)
    ) as Partial<InsertAppSection>;
    
    const result = await db.update(appSections).set(cleanSection).where(eq(appSections.id, id)).returning();
    return result[0];
  }

  async deleteAppSection(id: string): Promise<void> {
    await db.delete(appSections).where(eq(appSections.id, id));
  }

  async initializeDefaultSections(): Promise<void> {
    const existing = await this.getAppSections();

    const defaultSections: InsertAppSection[] = [
      { key: 'todo', title: 'To-Do List', url: '/', icon: 'CheckSquare', isVisible: true, displayOrder: 0, canHide: true },
      { key: 'calendar', title: 'Calendar', url: '/calendar', icon: 'Calendar', isVisible: true, displayOrder: 1, canHide: true },
      { key: 'saved-tasks', title: 'Save Tasks', url: '/saved-tasks', icon: 'Save', isVisible: true, displayOrder: 2, canHide: true },
      { key: 'tasks-over', title: 'Tasks Over', url: '/tasks-over', icon: 'Skull', isVisible: true, displayOrder: 3, canHide: true },
      { key: 'wallet', title: 'Dashboard', url: '/wallet', icon: 'TrendingUp', isVisible: true, displayOrder: 4, canHide: true },
      { key: 'rewards', title: 'Rewards', url: '/rewards', icon: 'Trophy', isVisible: true, displayOrder: 5, canHide: true },
      { key: 'rewards-won', title: 'Win Prize', url: '/rewards-won', icon: 'PartyPopper', isVisible: true, displayOrder: 6, canHide: true },
      { key: 'notes', title: 'Notes', url: '/notes', icon: 'MessageSquare', isVisible: true, displayOrder: 7, canHide: true },
      { key: 'debts', title: 'Dettes', url: '/debts', icon: 'DollarSign', isVisible: true, displayOrder: 8, canHide: true },
      { key: 'pils', title: 'Santé', url: '/pils', icon: 'Cross', isVisible: true, displayOrder: 9, canHide: true },
      { key: 'settings', title: 'Settings', url: '/settings', icon: 'Settings', isVisible: true, displayOrder: 10, canHide: false },
    ];

    // For new databases, create all sections
    if (existing.length === 0) {
      for (const section of defaultSections) {
        await this.createAppSection(section);
      }
      return;
    }

    // For existing databases, check if migration is needed
    const migrationKey = 'sections_migration_v2_complete';
    const migrationSetting = await this.getSetting(migrationKey);
    
    if (!migrationSetting) {
      // Handle deprecated dashboard section -> wallet migration
      const dashboardSection = existing.find(s => s.key === 'dashboard');
      let dashboardPreferences = { displayOrder: 4, isVisible: true }; // defaults
      
      if (dashboardSection) {
        // Save user preferences before deletion
        dashboardPreferences = {
          displayOrder: dashboardSection.displayOrder,
          isVisible: dashboardSection.isVisible
        };
        await this.deleteAppSection(dashboardSection.id);
      }

      // Add missing sections and update deprecated ones
      for (const section of defaultSections) {
        const existingSection = existing.find(s => s.key === section.key);
        
        if (!existingSection) {
          // Create new section
          if (section.key === 'wallet') {
            // Use saved dashboard preferences for wallet
            await this.createAppSection({
              ...section,
              displayOrder: dashboardPreferences.displayOrder,
              isVisible: dashboardPreferences.isVisible,
            });
          } else {
            // Create with defaults
            await this.createAppSection(section);
          }
        } else if (section.key === 'pils') {
          // Update only the pils section to Santé (keep user's order/visibility)
          await this.updateAppSection(existingSection.id, {
            title: section.title,
            icon: section.icon,
          });
        }
      }

      // Mark migration as complete
      await this.setSetting({ key: migrationKey, value: true });
    }

    // Icon update migration v3
    const migrationKeyV3 = 'sections_migration_v3_icons_complete';
    const migrationSettingV3 = await this.getSetting(migrationKeyV3);
    
    if (!migrationSettingV3) {
      // Update icons for existing sections (keep user's order/visibility)
      const iconUpdates = [
        { key: 'tasks-over', icon: 'Skull' },
        { key: 'rewards', icon: 'Trophy' },
        { key: 'rewards-won', icon: 'PartyPopper', title: 'Win Prize' },
        { key: 'pils', icon: 'Cross' }
      ];

      for (const update of iconUpdates) {
        const existingSection = existing.find(s => s.key === update.key);
        if (existingSection) {
          await this.updateAppSection(existingSection.id, {
            icon: update.icon,
            ...(update.title ? { title: update.title } : {})
          });
        }
      }

      // Mark migration as complete
      await this.setSetting({ key: migrationKeyV3, value: true });
    }
  }

  // Dashboard Charts
  async getDashboardCharts(): Promise<DashboardChart[]> {
    return db.select().from(dashboardCharts).orderBy(dashboardCharts.displayOrder);
  }

  async getDashboardChart(id: string): Promise<DashboardChart | undefined> {
    const result = await db.select().from(dashboardCharts).where(eq(dashboardCharts.id, id)).limit(1);
    return result[0];
  }

  async createDashboardChart(chart: InsertDashboardChart): Promise<DashboardChart> {
    const result = await db.insert(dashboardCharts).values(chart).returning();
    return result[0];
  }

  async updateDashboardChart(id: string, chart: Partial<InsertDashboardChart>): Promise<DashboardChart | undefined> {
    const cleanChart = Object.fromEntries(
      Object.entries(chart).filter(([_, value]) => value !== undefined)
    ) as Partial<InsertDashboardChart>;
    
    const result = await db.update(dashboardCharts).set(cleanChart).where(eq(dashboardCharts.id, id)).returning();
    return result[0];
  }

  async deleteDashboardChart(id: string): Promise<void> {
    await db.delete(dashboardCharts).where(eq(dashboardCharts.id, id));
  }

  async initializeDefaultCharts(): Promise<void> {
    const existing = await this.getDashboardCharts();

    const defaultCharts: InsertDashboardChart[] = [
      { key: 'fear-greed', title: 'Fear & Greed Gauge', isVisible: true, displayOrder: 0, canHide: true },
      { key: 'spaghetti', title: 'Graphique Spaghetti', isVisible: true, displayOrder: 1, canHide: true },
      { key: 'bar-chart', title: 'Graphique en barres', isVisible: true, displayOrder: 2, canHide: true },
      { key: 'camembert', title: 'Graphique Camembert', isVisible: true, displayOrder: 3, canHide: true },
      { key: 'sleep-analysis', title: 'Analyse du sommeil', isVisible: true, displayOrder: 4, canHide: true },
      { key: 'drug-interactions', title: 'Interactions médicamenteuses', isVisible: true, displayOrder: 5, canHide: true },
      { key: 'drug-interactions-daily', title: 'Prises quotidiennes', isVisible: true, displayOrder: 6, canHide: true },
      { key: 'pill-organizer', title: 'Pilulier', isVisible: true, displayOrder: 7, canHide: true },
      { key: 'stay-awake', title: 'Temps éveillé', isVisible: true, displayOrder: 8, canHide: true },
    ];

    // For new databases, create all charts
    if (existing.length === 0) {
      for (const chart of defaultCharts) {
        await this.createDashboardChart(chart);
      }
      return;
    }

    // For existing databases, add any missing charts
    for (const chart of defaultCharts) {
      const existingChart = existing.find(c => c.key === chart.key);
      if (!existingChart) {
        await this.createDashboardChart(chart);
      }
    }
  }

  // Debts
  async getDebts(): Promise<Debt[]> {
    return db.select().from(debts).orderBy(desc(debts.date));
  }

  async getDebt(id: string): Promise<Debt | undefined> {
    const result = await db.select().from(debts).where(eq(debts.id, id)).limit(1);
    return result[0];
  }

  async createDebt(debt: InsertDebt): Promise<Debt> {
    const result = await db.insert(debts).values(debt).returning();
    return result[0];
  }

  async updateDebt(id: string, debt: Partial<InsertDebt>): Promise<Debt | undefined> {
    const result = await db.update(debts).set(debt).where(eq(debts.id, id)).returning();
    return result[0];
  }

  async deleteDebt(id: string): Promise<void> {
    await db.delete(debts).where(eq(debts.id, id));
  }

  // Debt Payments
  async getDebtPayments(debtId: string): Promise<DebtPayment[]> {
    return db.select().from(debtPayments)
      .where(eq(debtPayments.debtId, debtId))
      .orderBy(desc(debtPayments.paymentDate));
  }

  async createDebtPayment(debtId: string, payment: Omit<InsertDebtPayment, 'debtId'>): Promise<DebtPayment> {
    const result = await db.insert(debtPayments).values({
      ...payment,
      debtId
    }).returning();

    // Update total paid in debt
    const debt = await this.getDebt(debtId);
    if (debt) {
      const newTotalPaid = debt.totalPaid + payment.amount;
      await db.update(debts).set({ 
        totalPaid: newTotalPaid,
        status: newTotalPaid >= debt.amount ? 'paid' : 'pending'
      }).where(eq(debts.id, debtId));
    }

    return result[0];
  }

  async deleteDebtPayment(id: string): Promise<void> {
    const payment = await db.select().from(debtPayments).where(eq(debtPayments.id, id)).limit(1);
    if (payment[0]) {
      const debt = await this.getDebt(payment[0].debtId);
      if (debt) {
        const newTotalPaid = Math.max(0, debt.totalPaid - payment[0].amount);
        await db.update(debts).set({ 
          totalPaid: newTotalPaid,
          status: newTotalPaid >= debt.amount ? 'paid' : 'pending'
        }).where(eq(debts.id, payment[0].debtId));
      }
    }
    await db.delete(debtPayments).where(eq(debtPayments.id, id));
  }

  // Medication Types
  async getMedicationTypes(): Promise<MedicationType[]> {
    return db.select().from(medicationTypes).orderBy(medicationTypes.displayOrder);
  }

  async getMedicationType(id: string): Promise<MedicationType | undefined> {
    const result = await db.select().from(medicationTypes).where(eq(medicationTypes.id, id)).limit(1);
    return result[0];
  }

  async createMedicationType(medicationType: InsertMedicationType): Promise<MedicationType> {
    const result = await db.insert(medicationTypes).values(medicationType).returning();
    return result[0];
  }

  async updateMedicationType(id: string, medicationType: Partial<InsertMedicationType>): Promise<MedicationType | undefined> {
    const result = await db.update(medicationTypes).set(medicationType).where(eq(medicationTypes.id, id)).returning();
    return result[0];
  }

  async deleteMedicationType(id: string): Promise<void> {
    await db.delete(medicationTypes).where(eq(medicationTypes.id, id));
  }

  // Dose Options
  async getDoseOptions(): Promise<DoseOption[]> {
    return db.select().from(doseOptions).orderBy(doseOptions.displayOrder);
  }

  async getDoseOption(id: string): Promise<DoseOption | undefined> {
    const result = await db.select().from(doseOptions).where(eq(doseOptions.id, id)).limit(1);
    return result[0];
  }

  async createDoseOption(doseOption: InsertDoseOption): Promise<DoseOption> {
    const result = await db.insert(doseOptions).values(doseOption).returning();
    return result[0];
  }

  async updateDoseOption(id: string, doseOption: Partial<InsertDoseOption>): Promise<DoseOption | undefined> {
    const result = await db.update(doseOptions).set(doseOption).where(eq(doseOptions.id, id)).returning();
    return result[0];
  }

  async deleteDoseOption(id: string): Promise<void> {
    await db.delete(doseOptions).where(eq(doseOptions.id, id));
  }

  // Medication Type Doses (relation)
  async getMedicationTypeDoses(medicationTypeId: string): Promise<DoseOption[]> {
    const result = await db
      .select({
        id: doseOptions.id,
        name: doseOptions.name,
        displayOrder: doseOptions.displayOrder,
        createdAt: doseOptions.createdAt,
      })
      .from(medicationTypeDoses)
      .innerJoin(doseOptions, eq(medicationTypeDoses.doseOptionId, doseOptions.id))
      .where(eq(medicationTypeDoses.medicationTypeId, medicationTypeId))
      .orderBy(doseOptions.displayOrder);
    return result as DoseOption[];
  }

  async addMedicationTypeDose(medicationTypeId: string, doseOptionId: string): Promise<MedicationTypeDose> {
    const result = await db.insert(medicationTypeDoses).values({
      medicationTypeId,
      doseOptionId,
    }).returning();
    return result[0];
  }

  async removeMedicationTypeDose(medicationTypeId: string, doseOptionId: string): Promise<void> {
    await db.delete(medicationTypeDoses)
      .where(
        and(
          eq(medicationTypeDoses.medicationTypeId, medicationTypeId),
          eq(medicationTypeDoses.doseOptionId, doseOptionId)
        )
      );
  }

  async setMedicationTypeDoses(medicationTypeId: string, doseOptionIds: string[]): Promise<void> {
    await db.delete(medicationTypeDoses).where(eq(medicationTypeDoses.medicationTypeId, medicationTypeId));
    
    if (doseOptionIds.length > 0) {
      await db.insert(medicationTypeDoses).values(
        doseOptionIds.map(doseOptionId => ({
          medicationTypeId,
          doseOptionId,
        }))
      );
    }
  }

  // Medications
  async getMedications(): Promise<any[]> {
    const result = await db
      .select({
        id: medications.id,
        medicationDate: medications.medicationDate,
        medicationTypeId: medications.medicationTypeId,
        dose: medications.dose,
        notes: medications.notes,
        createdAt: medications.createdAt,
        medicationType: medicationTypes.name,
        medicationTypeColor: medicationTypes.color,
        medicationTypeImageUrl: medicationTypes.imageUrl,
      })
      .from(medications)
      .leftJoin(medicationTypes, eq(medications.medicationTypeId, medicationTypes.id))
      .orderBy(desc(medications.medicationDate));
    
    return result;
  }

  async getMedication(id: string): Promise<Medication | undefined> {
    const result = await db.select().from(medications).where(eq(medications.id, id)).limit(1);
    return result[0];
  }

  async createMedication(medication: InsertMedication): Promise<Medication> {
    const result = await db.insert(medications).values(medication).returning();
    return result[0];
  }

  async updateMedication(id: string, medication: Partial<InsertMedication>): Promise<Medication | undefined> {
    const result = await db.update(medications).set(medication).where(eq(medications.id, id)).returning();
    return result[0];
  }

  async deleteMedication(id: string): Promise<void> {
    await db.delete(medications).where(eq(medications.id, id));
  }

  // Sleep Sessions
  async getSleepSessions(): Promise<SleepSession[]> {
    return db.select().from(sleepSessions).orderBy(desc(sleepSessions.sleepDate));
  }

  async getSleepSession(id: string): Promise<SleepSession | undefined> {
    const result = await db.select().from(sleepSessions).where(eq(sleepSessions.id, id)).limit(1);
    return result[0];
  }

  async createSleepSession(session: InsertSleepSession): Promise<SleepSession> {
    const result = await db.insert(sleepSessions).values(session).returning();
    return result[0];
  }

  async updateSleepSession(id: string, session: Partial<InsertSleepSession>): Promise<SleepSession | undefined> {
    const result = await db.update(sleepSessions).set(session).where(eq(sleepSessions.id, id)).returning();
    return result[0];
  }

  async deleteSleepSession(id: string): Promise<void> {
    await db.delete(sleepSessions).where(eq(sleepSessions.id, id));
  }

  // Backups
  async getBackups(): Promise<Backup[]> {
    return db.select().from(backups).orderBy(desc(backups.createdAt));
  }

  async getBackup(id: string): Promise<Backup | undefined> {
    const result = await db.select().from(backups).where(eq(backups.id, id)).limit(1);
    return result[0];
  }

  async createBackup(backup: InsertBackup): Promise<Backup> {
    const result = await db.insert(backups).values(backup).returning();
    return result[0];
  }

  async deleteBackup(id: string): Promise<void> {
    await db.delete(backups).where(eq(backups.id, id));
  }

  async getBackupCount(): Promise<number> {
    const result = await db.select({ count: sql<number>`count(*)` }).from(backups);
    return Number(result[0].count);
  }

  async getOldestBackup(): Promise<Backup | undefined> {
    const result = await db.select().from(backups).orderBy(backups.createdAt).limit(1);
    return result[0];
  }
}

export const storage = new DbStorage();
