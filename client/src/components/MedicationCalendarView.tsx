import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, addMonths, addWeeks, isSameMonth, isSameDay, parseISO, differenceInWeeks } from "date-fns";
import { fr } from "date-fns/locale";
import { MedicationCard } from "@/components/MedicationCard";

interface Medication {
  id: string;
  medicationDate: string;
  medicationType: string;
  dose: string;
  notes?: string | null;
}

interface MedicationCalendarViewProps {
  medications: Medication[];
  onDateClick?: (date: Date) => void;
  onEdit?: (medication: Medication) => void;
}

export function MedicationCalendarView({ medications, onDateClick, onEdit }: MedicationCalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<"month" | "week" | "day">("month");
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  const [selectedWeek, setSelectedWeek] = useState<Date | null>(null);

  const getScaleFactor = (itemCount: number) => {
    if (itemCount === 0) return 1;
    if (itemCount <= 3) return 1;
    if (itemCount <= 6) return 0.9;
    if (itemCount <= 10) return 0.8;
    return 0.7;
  };

  useEffect(() => {
    if (!selectedDay) {
      const today = new Date();
      setSelectedDay(today);
    }
  }, []);

  const getMedicationsForDate = (date: Date) => {
    return medications.filter(med => {
      const medDate = parseISO(med.medicationDate);
      return isSameDay(medDate, date);
    });
  };

  const getMedicationsForWeek = (weekStart: Date) => {
    const weekEnd = addDays(weekStart, 6);
    return medications.filter(med => {
      const medDate = parseISO(med.medicationDate);
      return medDate >= weekStart && medDate <= weekEnd;
    });
  };

  const handleDayClick = (day: Date) => {
    setSelectedDay(day);
    setCurrentDate(day);
    if (onDateClick) {
      onDateClick(day);
    }
  };

  const handleWeekClick = (weekStart: Date) => {
    const newWeek = selectedWeek && isSameDay(selectedWeek, weekStart) ? null : weekStart;
    setSelectedWeek(newWeek);
    if (newWeek) {
      setCurrentDate(newWeek);
    }
  };

  const getMedicationDotColor = (medCount: number) => {
    if (medCount < 3) return '#22c55e';
    if (medCount < 6) return '#f97316';
    return '#ef4444';
  };

  const renderMonthView = () => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const startDate = startOfWeek(monthStart, { locale: fr });
    const endDate = endOfWeek(monthEnd, { locale: fr });

    const rows = [];
    let days = [];
    let day = startDate;

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        const currentDay = day;
        const dayMeds = getMedicationsForDate(currentDay);
        const isCurrentMonth = isSameMonth(currentDay, currentDate);
        const isToday = isSameDay(currentDay, new Date());
        const isSelected = selectedDay && isSameDay(currentDay, selectedDay);
        const hasMedications = dayMeds.length > 0;
        const medCount = dayMeds.length;
        
        const dotColor = hasMedications ? getMedicationDotColor(medCount) : null;

        days.push(
          <div
            key={currentDay.toString()}
            onClick={() => handleDayClick(currentDay)}
            className={`min-h-10 md:min-h-14 border rounded-md p-0.5 md:p-1.5 cursor-pointer hover-elevate transition-all ${
              !isCurrentMonth && !isSelected ? 'bg-muted/50 text-muted-foreground' : ''
            } ${isSelected ? 'border-2 border-primary bg-primary' : ''}`}
          >
            <div className={`text-center text-xs md:text-sm font-semibold ${isSelected ? 'text-white !text-white' : ''}`}>
              {format(currentDay, 'd')}
            </div>
            {hasMedications && dotColor && (
              <div className="flex justify-center mt-0.5">
                <div 
                  className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full" 
                  style={{ backgroundColor: dotColor }}
                ></div>
              </div>
            )}
          </div>
        );
        day = addDays(day, 1);
      }
      rows.push(
        <div key={day.toString()} className="grid grid-cols-7 gap-px bg-border">
          {days}
        </div>
      );
      days = [];
    }

    return (
      <div className="space-y-3">
        <div className="space-y-px overflow-hidden rounded-lg">
          <div className="grid grid-cols-7 gap-px bg-border text-center font-semibold text-xs">
            {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((day, idx) => (
              <div key={idx} className="bg-background p-0.5 md:p-1">{day}</div>
            ))}
          </div>
          {rows}
        </div>

        {selectedDay && (
          <div className="mt-4 border-t pt-4">
            <h3 className="text-base md:text-lg font-semibold mb-3">
              {format(selectedDay, 'EEEE d MMMM', { locale: fr })}
            </h3>
            {getMedicationsForDate(selectedDay).length === 0 ? (
              <p className="text-muted-foreground text-center py-4 text-sm">Aucune prise pour ce jour</p>
            ) : (
              <div className="space-y-2">
                {getMedicationsForDate(selectedDay).map(med => {
                  const dayMeds = getMedicationsForDate(selectedDay);
                  const scaleFactor = getScaleFactor(dayMeds.length);
                  return (
                    <MedicationCard
                      key={med.id}
                      medication={med}
                      onEdit={() => onEdit?.(med)}
                      scaleFactor={scaleFactor}
                    />
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderWeekView = () => {
    const weekStart = startOfWeek(currentDate, { locale: fr });
    const weekMeds = getMedicationsForWeek(weekStart);
    const isWeekSelected = selectedWeek && isSameDay(selectedWeek, weekStart);
    
    const currentYear = currentDate.getFullYear();
    const jan1 = new Date(currentYear, 0, 1);
    const firstWeekStart = startOfWeek(jan1, { locale: fr });
    const weekNumber = differenceInWeeks(weekStart, firstWeekStart) + 1;

    return (
      <div className="space-y-4">
        <div
          onClick={() => handleWeekClick(weekStart)}
          className={`border rounded-lg p-3 md:p-4 cursor-pointer hover-elevate transition-all ${
            isWeekSelected ? 'bg-accent' : ''
          }`}
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-sm md:text-base">
                Semaine {weekNumber}
              </h3>
              <p className="text-xs md:text-sm text-muted-foreground mt-1">
                {weekMeds.length} prise{weekMeds.length > 1 ? 's' : ''}
              </p>
            </div>
            <div className="flex gap-1">
              {weekMeds.slice(0, 3).map(med => (
                <div
                  key={med.id}
                  className="w-2 h-8 rounded-full bg-blue-500"
                />
              ))}
              {weekMeds.length > 3 && (
                <span className="text-xs text-muted-foreground ml-1">+{weekMeds.length - 3}</span>
              )}
            </div>
          </div>
        </div>

        {isWeekSelected && weekMeds.length > 0 && (
          <div className="border-t pt-4 space-y-2">
            {weekMeds.map(med => {
              const scaleFactor = getScaleFactor(weekMeds.length);
              return (
                <MedicationCard
                  key={med.id}
                  medication={med}
                  onEdit={() => onEdit?.(med)}
                  scaleFactor={scaleFactor}
                />
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const renderDayView = () => {
    const dayMeds = getMedicationsForDate(currentDate).sort((a, b) => {
      const timeA = format(new Date(a.medicationDate), "HH:mm");
      const timeB = format(new Date(b.medicationDate), "HH:mm");
      return timeA.localeCompare(timeB);
    });

    return (
      <div className="space-y-4">
        <div className="text-center mb-3 md:mb-4">
          <div className="text-base md:text-xl font-bold">
            {format(currentDate, 'EEEE d MMMM yyyy', { locale: fr })}
          </div>
        </div>
        
        <div className="max-w-3xl mx-auto">
          {dayMeds.length === 0 ? (
            <p className="text-center text-muted-foreground py-8 text-sm md:text-base">
              Aucune prise pour cette journée
            </p>
          ) : (
            <div className="space-y-2">
              {dayMeds.map((med, index) => {
                const nextMed = dayMeds[index + 1];
                const scaleFactor = getScaleFactor(dayMeds.length);
                
                return (
                  <div key={med.id}>
                    <MedicationCard
                      medication={med}
                      onEdit={() => onEdit?.(med)}
                      scaleFactor={scaleFactor}
                    />

                    {nextMed && (
                      <div className="flex items-center justify-center py-1.5">
                        <div className="flex items-center gap-1.5 text-muted-foreground text-xs">
                          <div className="h-4 w-0.5 bg-border"></div>
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                          </svg>
                          <span>{format(new Date(nextMed.medicationDate), "HH:mm")}</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  };

  const handlePrevious = () => {
    if (viewMode === "month") {
      setCurrentDate(addMonths(currentDate, -1));
      setSelectedDay(null);
    } else if (viewMode === "week") {
      setCurrentDate(addWeeks(currentDate, -1));
      setSelectedWeek(null);
    } else {
      setCurrentDate(addDays(currentDate, -1));
    }
  };

  const handleNext = () => {
    if (viewMode === "month") {
      setCurrentDate(addMonths(currentDate, 1));
      setSelectedDay(null);
    } else if (viewMode === "week") {
      setCurrentDate(addWeeks(currentDate, 1));
      setSelectedWeek(null);
    } else {
      setCurrentDate(addDays(currentDate, 1));
    }
  };

  const getTitle = () => {
    if (viewMode === "month") {
      return format(currentDate, 'MMMM yyyy', { locale: fr });
    } else if (viewMode === "week") {
      const weekStart = startOfWeek(currentDate, { locale: fr });
      const weekEnd = endOfWeek(currentDate, { locale: fr });
      return `${format(weekStart, 'd MMM', { locale: fr })} - ${format(weekEnd, 'd MMM yyyy', { locale: fr })}`;
    } else {
      return format(currentDate, 'd MMMM yyyy', { locale: fr });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Button
            variant="outline"
            size="icon"
            onClick={handlePrevious}
            className="flex-shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <h2 className="text-base sm:text-xl font-semibold min-w-0 text-center flex-1 sm:min-w-64 capitalize truncate">
            {getTitle()}
          </h2>
          <Button
            variant="outline"
            size="icon"
            onClick={handleNext}
            className="flex-shrink-0"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
        
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Select value={viewMode} onValueChange={(value: any) => setViewMode(value)}>
            <SelectTrigger className="w-28 sm:w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="month">Mois</SelectItem>
              <SelectItem value="week">Semaine</SelectItem>
              <SelectItem value="day">Jour</SelectItem>
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            onClick={() => setCurrentDate(new Date())}
            className="flex-1 sm:flex-initial"
          >
            Aujourd'hui
          </Button>
        </div>
      </div>

      {viewMode === "month" && renderMonthView()}
      {viewMode === "week" && renderWeekView()}
      {viewMode === "day" && renderDayView()}
    </div>
  );
}
