import { useMemo } from "react";

interface CalendarEvent {
  date: string | Date | number;
  completed?: boolean;
  [key: string]: any;
}

// Helper function to get local date key (yyyy-MM-dd) without timezone conversion
function getLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function useCalendarColors(events: CalendarEvent[], colorsEnabled: boolean = true) {
  const getDayTaskStats = useMemo(() => {
    const statsMap = new Map<string, { completed: number; incomplete: number }>();
    
    events.forEach(event => {
      // Ignorer les événements sans date valide
      if (!event.date) return;
      
      // Convertir la date en objet Date selon son type
      let eventDate: Date;
      if (typeof event.date === 'string') {
        eventDate = new Date(event.date);
      } else if (typeof event.date === 'number') {
        eventDate = new Date(event.date);
      } else {
        eventDate = event.date;
      }
      
      // Vérifier que la date est valide
      if (!eventDate || Number.isNaN(eventDate.getTime())) return;
      
      // Utiliser la date locale au lieu de UTC pour éviter les décalages de timezone
      const dateKey = getLocalDateKey(eventDate);
      const stats = statsMap.get(dateKey) || { completed: 0, incomplete: 0 };
      
      if (event.completed) {
        stats.completed++;
      } else {
        stats.incomplete++;
      }
      
      statsMap.set(dateKey, stats);
    });
    
    return (date: Date): { completed: number; incomplete: number; total: number } => {
      // Utiliser la date locale au lieu de UTC pour éviter les décalages de timezone
      const dateKey = getLocalDateKey(date);
      const stats = statsMap.get(dateKey) || { completed: 0, incomplete: 0 };
      return {
        ...stats,
        total: stats.completed + stats.incomplete
      };
    };
  }, [events]);

  const getDayTaskCount = (date: Date): number => {
    const stats = getDayTaskStats(date);
    return stats.total;
  };

  const getDayColor = (date: Date): string => {
    if (!colorsEnabled) return 'bg-background';
    
    const stats = getDayTaskStats(date);
    
    if (stats.total === 0) return 'bg-background';
    
    // Calculer le pourcentage de tâches accomplies (0.0 à 1.0)
    const completedRatio = stats.completed / stats.total;
    
    // Convertir le ratio en palier (0-20) pour un dégradé quasi-continu
    // 20 paliers = 5% chaque → dégradé fluide sans compromettre la performance
    const bucket = Math.round(completedRatio * 20);
    
    // Retourner la classe CSS correspondante (définie dans index.css)
    return `calendar-heat-${bucket}`;
  };

  return {
    getDayTaskCount,
    getDayTaskStats,
    getDayColor,
  };
}
