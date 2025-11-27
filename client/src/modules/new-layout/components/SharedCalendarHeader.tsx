import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
} from "@/components/ui/dropdown-menu";
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, addMonths, addWeeks, isSameMonth, isSameDay, parseISO } from "date-fns";
import { fr } from "date-fns/locale";
import { useCalendarColors } from "../hooks/useCalendarColors";

interface SharedCalendarHeaderProps {
  events: any[];
  onDateSelect?: (date: Date) => void;
}

export function SharedCalendarHeader({ events, onDateSelect }: SharedCalendarHeaderProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  const [includeWeekends, setIncludeWeekends] = useState(true);
  const [colorsEnabled, setColorsEnabled] = useState(true);

  const { getDayColor, getDayTaskCount } = useCalendarColors(events, colorsEnabled);

  useEffect(() => {
    if (!selectedDay) {
      setSelectedDay(new Date());
    }
  }, []);

  const handleDayClick = (day: Date) => {
    setSelectedDay(day);
    if (onDateSelect) {
      onDateSelect(day);
    }
  };

  const handlePrevious = () => {
    setCurrentDate(addMonths(currentDate, -1));
  };

  const handleNext = () => {
    setCurrentDate(addMonths(currentDate, 1));
  };

  const renderMonthView = () => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const startDate = startOfWeek(monthStart, { locale: fr });
    const endDate = endOfWeek(monthEnd, { locale: fr });

    const dayHeaders = includeWeekends 
      ? ['L', 'M', 'M', 'J', 'V', 'S', 'D']
      : ['L', 'M', 'M', 'J', 'V'];
    const daysPerWeek = includeWeekends ? 7 : 5;

    const rows = [];
    let days = [];
    let day = startDate;

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        const currentDay = day;
        const dayOfWeek = currentDay.getDay();
        const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
        
        if (!includeWeekends && isWeekend) {
          day = addDays(day, 1);
          continue;
        }
        
        const isCurrentMonth = isSameMonth(currentDay, currentDate);
        const isSelected = selectedDay && isSameDay(currentDay, selectedDay);
        const dayColor = getDayColor(currentDay);
        const taskCount = getDayTaskCount(currentDay);

        days.push(
          <div
            key={currentDay.toString()}
            onClick={() => handleDayClick(currentDay)}
            className={`min-h-10 sm:min-h-12 md:min-h-14 border rounded-md p-0.5 sm:p-1 md:p-1.5 cursor-pointer transition-all touch-manipulation ${
              isSelected 
                ? `${dayColor} border-foreground dark:border-white border-2 no-default-hover-elevate no-default-active-elevate` 
                : `${dayColor} hover-elevate`
            } ${
              !isCurrentMonth ? 'opacity-50' : ''
            }`}
          >
            <div className="text-center text-[10px] sm:text-xs md:text-sm font-semibold">
              {format(currentDay, 'd')}
            </div>
            {taskCount > 0 && (
              <div className="text-center text-[8px] sm:text-[10px] text-muted-foreground">
                {taskCount}
              </div>
            )}
          </div>
        );
        day = addDays(day, 1);
      }
      
      if (days.length > 0) {
        rows.push(
          <div key={day.toString()} className={`grid gap-px bg-border`} style={{ gridTemplateColumns: `repeat(${daysPerWeek}, minmax(0, 1fr))` }}>
            {days}
          </div>
        );
      }
      days = [];
    }

    return (
      <div className="space-y-px overflow-hidden rounded-lg">
        <div className={`grid gap-px bg-border text-center font-semibold text-[10px] sm:text-xs`} style={{ gridTemplateColumns: `repeat(${daysPerWeek}, minmax(0, 1fr))` }}>
          {dayHeaders.map((day, idx) => (
            <div key={idx} className="bg-background p-0.5 sm:p-1 md:p-1">{day}</div>
          ))}
        </div>
        {rows}
      </div>
    );
  };

  return (
    <div className="border-b bg-muted/20 p-2 sm:p-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-2 sm:mb-4 gap-2">
        <div className="flex items-center justify-center gap-1 sm:gap-2">
          <Button variant="outline" size="icon" onClick={handlePrevious} className="h-9 w-9 sm:h-10 sm:w-10 min-w-[36px] touch-manipulation">
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <h2 className="text-sm sm:text-lg font-semibold flex-1 sm:min-w-48 text-center capitalize px-2">
            {format(currentDate, 'MMMM yyyy', { locale: fr })}
          </h2>
          <Button variant="outline" size="icon" onClick={handleNext} className="h-9 w-9 sm:h-10 sm:w-10 min-w-[36px] touch-manipulation">
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>

        <div className="flex items-center justify-center gap-1 sm:gap-2 flex-wrap">
          <Button
            variant="outline"
            onClick={() => {
              const today = new Date();
              setCurrentDate(today);
              setSelectedDay(today);
              if (onDateSelect) {
                onDateSelect(today);
              }
            }}
            className="text-xs sm:text-sm px-3 sm:px-4 h-9 sm:h-10 min-h-[36px] touch-manipulation"
          >
            <span className="hidden sm:inline">Aujourd'hui</span>
            <span className="sm:hidden">Auj.</span>
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" className="h-9 w-9 sm:h-10 sm:w-10 min-w-[36px] touch-manipulation">
                <Calendar className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuCheckboxItem
                checked={includeWeekends}
                onCheckedChange={setIncludeWeekends}
              >
                Inclure les week-ends
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={colorsEnabled}
                onCheckedChange={setColorsEnabled}
              >
                Activer les couleurs
              </DropdownMenuCheckboxItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {renderMonthView()}
    </div>
  );
}
