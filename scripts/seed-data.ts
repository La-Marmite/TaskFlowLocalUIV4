import { db } from "../server/db";
import { 
  categories, subcategories, tasks, calendarEvents, walletTransactions,
  notes, debts, debtPayments, medications, medicationTypes, doseOptions,
  sleepSessions, xpStats, rewards, wheelItems, wheelSpins
} from "../shared/schema";
import { sql } from "drizzle-orm";

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFloat(min: number, max: number, decimals = 1): number {
  return parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
}

function randomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

function randomTime(): string {
  const hours = randomInt(6, 22).toString().padStart(2, '0');
  const minutes = ['00', '15', '30', '45'][randomInt(0, 3)];
  return `${hours}:${minutes}`;
}

function pickRandom<T>(arr: T[]): T {
  return arr[randomInt(0, arr.length - 1)];
}

async function seedData() {
  console.log("Starting data generation for 3 months...");

  const startDate = new Date('2025-09-01');
  const endDate = new Date('2025-12-01');

  // === 1. Get existing categories and subcategories ===
  const existingCategories = await db.select().from(categories);
  const existingSubcategories = await db.select().from(subcategories);
  const existingMedTypes = await db.select().from(medicationTypes);
  const existingDoseOpts = await db.select().from(doseOptions);
  const existingRewards = await db.select().from(rewards);

  console.log(`Found ${existingCategories.length} categories, ${existingSubcategories.length} subcategories`);

  // === 2. Add more categories if needed ===
  const newCategories = [
    { name: "Santé", color: "#22c55e", emoji: "💪", defaultXp: 15 },
    { name: "Sport", color: "#f97316", emoji: "🏃", defaultXp: 20 },
    { name: "Loisirs", color: "#a855f7", emoji: "🎮", defaultXp: 5 },
    { name: "Finances", color: "#eab308", emoji: "💰", defaultXp: 10 },
  ];

  const addedCategories: any[] = [];
  for (const cat of newCategories) {
    const exists = existingCategories.find(c => c.name.toLowerCase().includes(cat.name.toLowerCase()));
    if (!exists) {
      const [inserted] = await db.insert(categories).values(cat).returning();
      addedCategories.push(inserted);
      console.log(`Added category: ${cat.name}`);
    }
  }

  const allCategories = [...existingCategories, ...addedCategories];

  // === 3. Add subcategories for new categories ===
  const subcatDefs: { categoryName: string; subs: { name: string; color: string; emoji: string }[] }[] = [
    { categoryName: "Santé", subs: [
      { name: "Méditation", color: "#86efac", emoji: "🧘" },
      { name: "Vitamines", color: "#4ade80", emoji: "💊" },
      { name: "Hydratation", color: "#60a5fa", emoji: "💧" },
    ]},
    { categoryName: "Sport", subs: [
      { name: "Musculation", color: "#fb923c", emoji: "🏋️" },
      { name: "Cardio", color: "#f87171", emoji: "❤️" },
      { name: "Étirements", color: "#fbbf24", emoji: "🤸" },
    ]},
    { categoryName: "Loisirs", subs: [
      { name: "Lecture", color: "#c084fc", emoji: "📚" },
      { name: "Jeux", color: "#e879f9", emoji: "🎮" },
      { name: "Musique", color: "#f472b6", emoji: "🎵" },
    ]},
    { categoryName: "Finances", subs: [
      { name: "Budget", color: "#fde047", emoji: "📊" },
      { name: "Épargne", color: "#a3e635", emoji: "🏦" },
      { name: "Investissement", color: "#34d399", emoji: "📈" },
    ]},
  ];

  const addedSubcategories: any[] = [];
  for (const subcatDef of subcatDefs) {
    const parentCat = allCategories.find(c => c.name.toLowerCase().includes(subcatDef.categoryName.toLowerCase()));
    if (parentCat) {
      for (const sub of subcatDef.subs) {
        const exists = existingSubcategories.find(s => s.name.toLowerCase() === sub.name.toLowerCase());
        if (!exists) {
          const [inserted] = await db.insert(subcategories).values({
            ...sub,
            categoryId: parentCat.id,
            defaultXp: randomInt(5, 15),
          }).returning();
          addedSubcategories.push(inserted);
        }
      }
    }
  }

  const allSubcategories = [...existingSubcategories, ...addedSubcategories];
  console.log(`Total subcategories: ${allSubcategories.length}`);

  // === 4. Add medication types and dose options if missing ===
  if (existingMedTypes.length < 3) {
    const newMedTypes = [
      { name: "Vitamine D", color: "#fbbf24" },
      { name: "Omega 3", color: "#60a5fa" },
      { name: "Probiotiques", color: "#a3e635" },
    ];
    for (const mt of newMedTypes) {
      const exists = existingMedTypes.find(m => m.name === mt.name);
      if (!exists) {
        await db.insert(medicationTypes).values(mt);
        console.log(`Added medication type: ${mt.name}`);
      }
    }
  }

  if (existingDoseOpts.length < 3) {
    const newDoses = [
      { name: "1 comprimé", displayOrder: 1 },
      { name: "2 comprimés", displayOrder: 2 },
      { name: "1 gélule", displayOrder: 3 },
    ];
    for (const dose of newDoses) {
      const exists = existingDoseOpts.find(d => d.name === dose.name);
      if (!exists) {
        await db.insert(doseOptions).values(dose);
      }
    }
  }

  const allMedTypes = await db.select().from(medicationTypes);
  const allDoseOpts = await db.select().from(doseOptions);

  // === 5. Add rewards if needed ===
  if (existingRewards.length < 5) {
    const newRewards = [
      { name: "Film", cost: 10, pointType: "coin", color: "#6366f1", emoji: "🎬", xp: 5, isInfinite: true },
      { name: "Dessert", cost: 5, pointType: "ticket", color: "#ec4899", emoji: "🍰", xp: 3, isInfinite: true },
      { name: "Sieste", cost: 8, pointType: "ticket", color: "#8b5cf6", emoji: "😴", xp: 5, isInfinite: true },
    ];
    for (const reward of newRewards) {
      const exists = existingRewards.find(r => r.name === reward.name);
      if (!exists) {
        await db.insert(rewards).values(reward);
      }
    }
  }

  const allRewards = await db.select().from(rewards);

  // === 6. Add wheel items if empty ===
  const existingWheelItems = await db.select().from(wheelItems);
  if (existingWheelItems.length === 0) {
    const newWheelItems = [
      { name: "Bonus XP x2", color: "#fbbf24", emoji: "⭐", percentage: 15, xp: 10, rarityName: "Rare" },
      { name: "+5 Tickets", color: "#22c55e", emoji: "🎟️", percentage: 20, xp: 5, rarityName: "Common" },
      { name: "+3 Coins", color: "#eab308", emoji: "🪙", percentage: 20, xp: 5, rarityName: "Common" },
      { name: "Pause Bonus", color: "#60a5fa", emoji: "☕", percentage: 15, xp: 3, rarityName: "Uncommon" },
      { name: "Double Points", color: "#a855f7", emoji: "✨", percentage: 10, xp: 15, rarityName: "Epic" },
      { name: "Jackpot!", color: "#ef4444", emoji: "🎰", percentage: 5, xp: 50, rarityName: "Legendary" },
      { name: "+1 Ticket", color: "#84cc16", emoji: "🎫", percentage: 15, xp: 2, rarityName: "Common" },
    ];
    for (const item of newWheelItems) {
      await db.insert(wheelItems).values(item);
    }
    console.log("Added wheel items");
  }

  const allWheelItems = await db.select().from(wheelItems);

  // === 7. Generate Tasks (150+ tasks over 3 months) ===
  console.log("Generating tasks...");
  const taskTitles = [
    "Réviser le chapitre 3", "Faire les exercices", "Préparer la présentation",
    "Lire 30 minutes", "Méditer 10 min", "Faire du sport", "Ranger le bureau",
    "Répondre aux emails", "Planifier la semaine", "Faire les courses",
    "Appeler le médecin", "Payer les factures", "Mettre à jour le CV",
    "Écrire dans le journal", "Pratiquer l'anglais", "Réviser les flashcards",
    "Nettoyer l'appartement", "Cuisiner un repas sain", "Marcher 30 min",
    "Faire du stretching", "Organiser les fichiers", "Backup des données",
  ];

  const tasksToInsert: any[] = [];
  const transactionsFromTasks: any[] = [];
  
  for (let i = 0; i < 180; i++) {
    const date = randomDate(startDate, endDate);
    const isCompleted = Math.random() > 0.25;
    const cat = pickRandom(allCategories);
    const subcats = allSubcategories.filter(s => s.categoryId === cat.id);
    const subcat = subcats.length > 0 ? pickRandom(subcats) : null;
    const pointType = Math.random() > 0.5 ? 'ticket' : 'coin';
    const points = randomInt(1, 5);
    const xp = randomFloat(5, 25);

    tasksToInsert.push({
      title: pickRandom(taskTitles),
      categoryId: cat.id,
      subcategoryId: subcat?.id || null,
      pointType,
      points,
      xp,
      status: isCompleted ? 'completed' : 'pending',
      timerStatus: 'idle',
      timerElapsedSeconds: isCompleted ? randomInt(300, 3600) : 0,
      createdAt: date,
      completedAt: isCompleted ? new Date(date.getTime() + randomInt(1800000, 7200000)) : null,
    });

    if (isCompleted) {
      transactionsFromTasks.push({
        type: 'earn',
        pointType,
        amount: points,
        source: 'task',
        categoryId: cat.id,
        subcategoryId: subcat?.id || null,
        createdAt: new Date(date.getTime() + randomInt(1800000, 7200000)),
      });
    }
  }

  await db.insert(tasks).values(tasksToInsert);
  console.log(`Generated ${tasksToInsert.length} tasks`);

  // === 8. Generate Calendar Events (100+ events) ===
  console.log("Generating calendar events...");
  const eventTitles = [
    "Réunion d'équipe", "RDV médecin", "Cours de sport", "Séance de kiné",
    "Appel avec client", "Formation en ligne", "Révision examen",
    "Rendez-vous banque", "Entretien professionnel", "Cours de langue",
    "Session de coaching", "Webinaire", "Atelier créatif",
  ];

  const eventsToInsert: any[] = [];
  for (let i = 0; i < 120; i++) {
    const date = randomDate(startDate, endDate);
    const isCompleted = date < new Date() && Math.random() > 0.2;
    const cat = pickRandom(allCategories);
    const subcats = allSubcategories.filter(s => s.categoryId === cat.id);
    const subcat = subcats.length > 0 ? pickRandom(subcats) : null;
    const pointType = Math.random() > 0.5 ? 'ticket' : 'coin';
    const points = randomInt(1, 8);
    const xp = randomFloat(5, 30);

    eventsToInsert.push({
      title: pickRandom(eventTitles),
      date,
      time: randomTime(),
      categoryId: cat.id,
      subcategoryId: subcat?.id || null,
      pointType,
      points,
      xp,
      completed: isCompleted,
      timerStatus: 'idle',
      timerElapsedSeconds: isCompleted ? randomInt(600, 5400) : 0,
      createdAt: new Date(date.getTime() - randomInt(86400000, 604800000)),
      completedAt: isCompleted ? date : null,
    });

    if (isCompleted) {
      transactionsFromTasks.push({
        type: 'earn',
        pointType,
        amount: points,
        source: 'calendar',
        categoryId: cat.id,
        subcategoryId: subcat?.id || null,
        createdAt: date,
      });
    }
  }

  await db.insert(calendarEvents).values(eventsToInsert);
  console.log(`Generated ${eventsToInsert.length} calendar events`);

  // === 9. Generate Wallet Transactions (earnings + spending) ===
  console.log("Generating wallet transactions...");
  
  const spendTransactions: any[] = [];
  for (let i = 0; i < 60; i++) {
    const date = randomDate(startDate, endDate);
    const reward = pickRandom(allRewards);
    spendTransactions.push({
      type: 'spend',
      pointType: reward.pointType,
      amount: reward.cost,
      source: 'reward',
      sourceId: reward.id,
      categoryId: null,
      subcategoryId: null,
      createdAt: date,
    });
  }

  await db.insert(walletTransactions).values([...transactionsFromTasks, ...spendTransactions]);
  console.log(`Generated ${transactionsFromTasks.length + spendTransactions.length} wallet transactions`);

  // === 10. Generate Notes (40+ notes) ===
  console.log("Generating notes...");
  const noteTitles = [
    "Idées de projet", "Liste de lecture", "Objectifs du mois", "Notes de réunion",
    "Plan d'action", "Réflexions personnelles", "Recettes à essayer",
    "Citations inspirantes", "Apprentissages du jour", "Résumé de formation",
    "Plan de voyage", "Budget mensuel", "Idées cadeaux", "Check-list déménagement",
  ];

  const noteContents = [
    "<p>Voici quelques idées importantes à développer cette semaine.</p><ul><li>Point 1: Organisation</li><li>Point 2: Productivité</li><li>Point 3: Bien-être</li></ul>",
    "<p>Notes de la réunion d'aujourd'hui:</p><p>Discussion sur les objectifs trimestriels et la répartition des tâches.</p>",
    "<p><strong>Objectif principal:</strong> Améliorer ma routine quotidienne</p><p>Actions à prendre:</p><ol><li>Se lever plus tôt</li><li>Méditer chaque matin</li><li>Planifier la journée</li></ol>",
    "<p>Résumé des apprentissages de la formation:</p><p>Très intéressant, plusieurs concepts à approfondir.</p>",
  ];

  const notesToInsert: any[] = [];
  for (let i = 0; i < 45; i++) {
    const date = randomDate(startDate, endDate);
    const cat = Math.random() > 0.3 ? pickRandom(allCategories) : null;
    const subcats = cat ? allSubcategories.filter(s => s.categoryId === cat.id) : [];
    const subcat = subcats.length > 0 && Math.random() > 0.5 ? pickRandom(subcats) : null;

    notesToInsert.push({
      title: pickRandom(noteTitles),
      content: pickRandom(noteContents),
      categoryId: cat?.id || null,
      subcategoryId: subcat?.id || null,
      isFavorite: Math.random() > 0.8,
      timeSpent: randomInt(60, 1800),
      createdAt: date,
      updatedAt: new Date(date.getTime() + randomInt(0, 86400000)),
    });
  }

  await db.insert(notes).values(notesToInsert);
  console.log(`Generated ${notesToInsert.length} notes`);

  // === 11. Generate Debts and Payments ===
  console.log("Generating debts...");
  const debtNames = ["Pierre", "Marie", "Lucas", "Sophie", "Thomas", "Emma", "Restaurant", "Boutique"];
  const debtObjects = ["Repas partagé", "Prêt d'argent", "Achat commun", "Cadeau", "Remboursement", "Avance"];

  const debtsToInsert: any[] = [];
  const paymentsToInsert: any[] = [];

  for (let i = 0; i < 12; i++) {
    const date = randomDate(startDate, endDate);
    const amount = randomFloat(10, 200, 2);
    const isPaid = Math.random() > 0.6;
    const totalPaid = isPaid ? amount : randomFloat(0, amount * 0.7, 2);

    const debtData = {
      name: pickRandom(debtNames),
      amount,
      object: pickRandom(debtObjects),
      date,
      totalPaid,
      status: totalPaid >= amount ? 'paid' : 'pending',
      currency: '€',
      type: Math.random() > 0.5 ? 'owed' : 'lent',
    };

    debtsToInsert.push(debtData);
  }

  const insertedDebts = await db.insert(debts).values(debtsToInsert).returning();

  for (const debt of insertedDebts) {
    if (debt.totalPaid > 0) {
      const numPayments = randomInt(1, 3);
      let remaining = debt.totalPaid;
      
      for (let j = 0; j < numPayments && remaining > 0; j++) {
        const paymentAmount = j === numPayments - 1 ? remaining : randomFloat(10, remaining * 0.6, 2);
        remaining -= paymentAmount;
        
        paymentsToInsert.push({
          debtId: debt.id,
          amount: paymentAmount,
          paymentDate: randomDate(new Date(debt.date), new Date()),
          note: Math.random() > 0.5 ? "Paiement partiel" : null,
        });
      }
    }
  }

  if (paymentsToInsert.length > 0) {
    await db.insert(debtPayments).values(paymentsToInsert);
  }
  console.log(`Generated ${insertedDebts.length} debts with ${paymentsToInsert.length} payments`);

  // === 12. Generate Medications (90 days of data) ===
  console.log("Generating medications...");
  const medicationsToInsert: any[] = [];
  
  for (let dayOffset = 0; dayOffset < 90; dayOffset++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + dayOffset);
    
    if (Math.random() > 0.15) {
      const medType = pickRandom(allMedTypes);
      const doseOpt = allDoseOpts.length > 0 ? pickRandom(allDoseOpts) : null;
      
      medicationsToInsert.push({
        medicationDate: date,
        medicationTypeId: medType.id,
        dose: doseOpt?.name || "1 dose",
        notes: Math.random() > 0.7 ? "Pris avec le petit-déjeuner" : null,
        pointType: 'ticket',
        points: 1,
        xp: 5,
        createdAt: date,
      });
    }
  }

  await db.insert(medications).values(medicationsToInsert);
  console.log(`Generated ${medicationsToInsert.length} medication entries`);

  // === 13. Generate Sleep Sessions (90 days) ===
  console.log("Generating sleep sessions...");
  const sleepToInsert: any[] = [];

  for (let dayOffset = 0; dayOffset < 90; dayOffset++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + dayOffset);
    
    if (Math.random() > 0.1) {
      const sleepHour = randomInt(21, 24);
      const wakeHour = randomInt(6, 9);
      
      sleepToInsert.push({
        sleepDate: date,
        startTime: `${sleepHour.toString().padStart(2, '0')}:${['00', '15', '30', '45'][randomInt(0, 3)]}`,
        endTime: `${wakeHour.toString().padStart(2, '0')}:${['00', '15', '30', '45'][randomInt(0, 3)]}`,
        sleepQuality: randomInt(1, 5),
        wakeQuality: randomInt(1, 5),
        dayEnergy: randomInt(1, 5),
        timeToFallAsleep: randomInt(5, 45),
        timeToWakeUp: randomInt(5, 30),
        drowsinessLevel: randomInt(1, 5),
        notes: Math.random() > 0.8 ? "Bien dormi" : null,
        pointType: 'ticket',
        points: 1,
        xp: 5,
        createdAt: date,
      });
    }
  }

  await db.insert(sleepSessions).values(sleepToInsert);
  console.log(`Generated ${sleepToInsert.length} sleep sessions`);

  // === 14. Generate Wheel Spins ===
  console.log("Generating wheel spins...");
  const spinsToInsert: any[] = [];

  for (let i = 0; i < 50; i++) {
    const date = randomDate(startDate, endDate);
    const wheelItem = pickRandom(allWheelItems);
    const status = pickRandom(['pending', 'stored', 'consumed']);

    spinsToInsert.push({
      wheelItemId: wheelItem.id,
      outcomeLabel: wheelItem.name,
      outcomeEmoji: wheelItem.emoji,
      outcomeColor: wheelItem.color,
      outcomeRarity: wheelItem.rarityName || 'common',
      multiplier: randomInt(1, 3),
      status,
      createdAt: date,
      storedAt: status !== 'pending' ? new Date(date.getTime() + 60000) : null,
      consumedAt: status === 'consumed' ? new Date(date.getTime() + 3600000) : null,
    });
  }

  await db.insert(wheelSpins).values(spinsToInsert);
  console.log(`Generated ${spinsToInsert.length} wheel spins`);

  // === 15. Update XP Stats ===
  console.log("Updating XP stats...");
  const totalTaskXp = tasksToInsert.filter(t => t.status === 'completed').reduce((sum, t) => sum + t.xp, 0);
  const totalEventXp = eventsToInsert.filter(e => e.completed).reduce((sum, e) => sum + e.xp, 0);
  const totalMedXp = medicationsToInsert.reduce((sum, m) => sum + m.xp, 0);
  const totalSleepXp = sleepToInsert.reduce((sum, s) => sum + s.xp, 0);
  const totalXp = totalTaskXp + totalEventXp + totalMedXp + totalSleepXp;
  const level = Math.floor(totalXp / 100);

  const existingXpStats = await db.select().from(xpStats);
  if (existingXpStats.length > 0) {
    await db.update(xpStats).set({ totalXp, currentLevel: level, updatedAt: new Date() });
  } else {
    await db.insert(xpStats).values({ totalXp, currentLevel: level });
  }
  console.log(`Total XP: ${totalXp.toFixed(1)}, Level: ${level}`);

  console.log("\n✅ Data generation complete!");
  console.log("Summary:");
  console.log(`- Categories: ${allCategories.length}`);
  console.log(`- Subcategories: ${allSubcategories.length}`);
  console.log(`- Tasks: ${tasksToInsert.length}`);
  console.log(`- Calendar Events: ${eventsToInsert.length}`);
  console.log(`- Wallet Transactions: ${transactionsFromTasks.length + spendTransactions.length}`);
  console.log(`- Notes: ${notesToInsert.length}`);
  console.log(`- Debts: ${insertedDebts.length}`);
  console.log(`- Medications: ${medicationsToInsert.length}`);
  console.log(`- Sleep Sessions: ${sleepToInsert.length}`);
  console.log(`- Wheel Spins: ${spinsToInsert.length}`);

  process.exit(0);
}

seedData().catch(err => {
  console.error("Error generating data:", err);
  process.exit(1);
});
