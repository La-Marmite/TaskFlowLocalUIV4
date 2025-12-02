import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Check, MoreVertical, Pencil, Trash2, Play, Pause, RotateCcw, ChevronDown, ChevronRight as ChevronRightIcon, Plus } from "lucide-react";
import { useLocation } from "wouter";
import { getSubtasks } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, addMonths, addWeeks, isSameMonth, isSameDay, parseISO, differenceInWeeks, startOfYear } from "date-fns";
import { fr } from "date-fns/locale";
import { PointLogo } from "@/components/PointLogo";
import { SubTaskCard } from "@/components/SubTaskCard";
import { CreateSubTaskDialog } from "@/components/CreateSubTaskDialog";
import { EventCard } from "@/components/EventCard";

interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  categoryId: string;
  subcategory?: string | null;
  pointType: string;
  points: number;
  completed: boolean;
  hasTimer?: boolean;
  timerStatus?: 'idle' | 'running' | 'paused';
  timerElapsedSeconds?: number;
  timerStartedAt?: string | null;
  hasSubtasks?: boolean;
}

interface Task {
  id: string;
  title: string;
  categoryId: string;
  pointType: string;
  points: number;
  status: string;
}

interface CalendarViewProps {
  events: CalendarEvent[];
  tasks: Task[];
  categories: any[];
  onDateClick: (date: Date) => void;
  onEventClick: (event: CalendarEvent) => void;
  onAddEvent?: (date: Date) => void;
  onValidateTask?: (taskId: string) => void;
  onEditEvent?: (event: CalendarEvent) => void;
  onDeleteEvent?: (eventId: string) => void;
  onTimerControl?: (eventId: string, action: 'start' | 'pause' | 'resume' | 'reset') => void;
  onSubtaskValidate?: (subtaskId: string, parentEventId: string) => void;
  onSubtaskEdit?: (subtask: any, parentEventId: string) => void;
  onSubtaskDelete?: (subtaskId: string, parentEventId: string) => void;
  onSubtaskTimerControl?: (subtaskId: string, action: 'start' | 'pause' | 'resume' | 'reset', parentEventId: string) => void;
  onOpenSubtaskNotes?: (subtaskId: string, parentEventId: string) => void;
}

export function CalendarView({ events, tasks, categories, onDateClick, onEventClick, onAddEvent, onValidateTask, onEditEvent, onDeleteEvent, onTimerControl, onSubtaskValidate, onSubtaskEdit, onSubtaskDelete, onSubtaskTimerControl, onOpenSubtaskNotes }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<"month" | "week" | "day">("month");
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  const [selectedWeek, setSelectedWeek] = useState<Date | null>(null);
  const [hoveringId, setHoveringId] = useState<string | null>(null);
  const [timerDisplaySeconds, setTimerDisplaySeconds] = useState<Record<string, number>>({});
  const intervalRefs = useRef<Record<string, number>>({});
  const [expandedEvents, setExpandedEvents] = useState<Record<string, boolean>>({});
  const [createSubtaskEventId, setCreateSubtaskEventId] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedDay) {
      const today = new Date();
      setSelectedDay(today);
    }
  }, []);

  // Update timer display for all running timers
  useEffect(() => {
    const runningEvents = events.filter(e => e.timerStatus === 'running' && e.timerStartedAt);
    
    // Clear intervals for events that are no longer running
    Object.keys(intervalRefs.current).forEach(eventId => {
      const event = runningEvents.find(e => e.id === eventId);
      if (!event) {
        clearInterval(intervalRefs.current[eventId]);
        delete intervalRefs.current[eventId];
      }
    });
    
    // Create intervals for new running events
    runningEvents.forEach(event => {
      if (!intervalRefs.current[event.id]) {
        const startTime = new Date(event.timerStartedAt!).getTime();
        const timerElapsed = event.timerElapsedSeconds || 0;
        
        const updateDisplay = () => {
          const now = Date.now();
          const elapsedSinceStart = Math.floor((now - startTime) / 1000);
          setTimerDisplaySeconds(prev => ({
            ...prev,
            [event.id]: timerElapsed + elapsedSinceStart
          }));
        };
        
        updateDisplay(); // Initial update
        intervalRefs.current[event.id] = window.setInterval(updateDisplay, 1000);
      }
    });
  }, [events]);

  // Update display seconds for non-running timers
  useEffect(() => {
    const newDisplaySeconds: Record<string, number> = {};
    events.forEach(event => {
      if (event.timerStatus !== 'running') {
        newDisplaySeconds[event.id] = event.timerElapsedSeconds || 0;
      }
    });
    setTimerDisplaySeconds(prev => ({ ...prev, ...newDisplaySeconds }));
  }, [events]);

  const getCategoryColor = (categoryId: string) => {
    const category = categories.find(c => c.id === categoryId);
    return category?.color || "hsl(var(--muted))";
  };

  const getCategoryData = (categoryId: string) => {
    return categories.find(c => c.id === categoryId);
  };

  const getEventsForDate = (date: Date) => {
    return events.filter(event => {
      const eventDate = parseISO(event.date);
      return isSameDay(eventDate, date);
    });
  };

  const getEventsForWeek = (weekStart: Date) => {
    const weekEnd = addDays(weekStart, 6);
    return events.filter(event => {
      const eventDate = parseISO(event.date);
      return eventDate >= weekStart && eventDate <= weekEnd;
    });
  };

  const handleDayClick = (day: Date) => {
    setSelectedDay(day);
    onDateClick(day);
  };

  const handleWeekClick = (weekStart: Date) => {
    setSelectedWeek(selectedWeek && isSameDay(selectedWeek, weekStart) ? null : weekStart);
  };

  const handleValidateTask = (eventId: string) => {
    if (onValidateTask) {
      onValidateTask(eventId);
    }
  };

  const getEventDotColor = (eventCount: number) => {
    if (eventCount < 5) return '#22c55e'; // Vert
    if (eventCount < 10) return '#f97316'; // Orange
    return '#ef4444'; // Rouge
  };

  // Timer helper functions
  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getTimerButtonColor = (event: CalendarEvent) => {
    if (event.timerStatus === 'running') return '#22c55e';
    if (event.timerStatus === 'paused') return '#ef4444';
    return getCategoryColor(event.categoryId);
  };

  const handleTimerClick = (event: CalendarEvent) => {
    if (!onTimerControl) return;
    
    if (event.timerStatus === 'idle') {
      onTimerControl(event.id, 'start');
    } else if (event.timerStatus === 'running') {
      onTimerControl(event.id, 'pause');
    } else if (event.timerStatus === 'paused') {
      onTimerControl(event.id, 'resume');
    }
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
        const dayEvents = getEventsForDate(currentDay);
        const isCurrentMonth = isSameMonth(currentDay, currentDate);
        const isToday = isSameDay(currentDay, new Date());
        const isSelected = selectedDay && isSameDay(currentDay, selectedDay);
        const hasEvents = dayEvents.length > 0;
        const eventCount = dayEvents.length;
        const dotColor = hasEvents ? getEventDotColor(eventCount) : null;

        days.push(
          <div
            key={currentDay.toString()}
            onClick={() => handleDayClick(currentDay)}
            className={`min-h-10 md:min-h-14 border rounded-md p-0.5 md:p-1.5 cursor-pointer hover-elevate transition-all ${
              !isCurrentMonth ? 'opacity-50 text-muted-foreground' : ''
            } ${isSelected ? 'bg-accent' : ''}`}
            data-testid={`calendar-day-${format(currentDay, 'yyyy-MM-dd')}`}
          >
            <div className="text-center text-xs md:text-sm font-semibold">
              {format(currentDay, 'd')}
            </div>
            {hasEvents && dotColor && (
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

        {/* Selected Day Tasks */}
        {selectedDay && (
          <div className="mt-4 border-t pt-4">
            <h3 className="text-base md:text-lg font-semibold mb-3">
              {format(selectedDay, 'EEEE d MMMM', { locale: fr })}
            </h3>
            {getEventsForDate(selectedDay).length === 0 ? (
              <p className="text-muted-foreground text-center py-4 text-sm">Aucune tâche pour ce jour</p>
            ) : (
              (() => {
                const dayEvents = getEventsForDate(selectedDay);
                const eventCount = dayEvents.length;
                let scaleFactor = 1;
                
                if (eventCount <= 5) {
                  scaleFactor = 1;
                } else if (eventCount <= 8) {
                  scaleFactor = 0.93;
                } else if (eventCount <= 12) {
                  scaleFactor = 0.87;
                } else {
                  scaleFactor = 0.85;
                }

                return (
                  <div className="space-y-2">
                    {dayEvents.map(event => {
                      const category = getCategoryData(event.categoryId);
                      const bgColor = getCategoryColor(event.categoryId);
                      const isHovering = hoveringId === event.id;
                      
                      return (
                        <EventCard
                          key={event.id}
                          event={event}
                          category={category}
                          bgColor={bgColor}
                          scaleFactor={scaleFactor}
                          hasTimer={event.hasTimer ?? true}
                          isHovering={isHovering}
                          onHoverChange={(hovering) => setHoveringId(hovering ? event.id : null)}
                          onValidate={() => handleValidateTask(event.id)}
                          onEdit={onEditEvent ? () => onEditEvent(event) : undefined}
                          onDelete={onDeleteEvent ? () => onDeleteEvent(event.id) : undefined}
                          onTimerControl={onTimerControl ? (action) => onTimerControl(event.id, action) : undefined}
                          onSubtaskValidate={onSubtaskValidate ? (subtaskId) => onSubtaskValidate(subtaskId, event.id) : undefined}
                          onSubtaskEdit={onSubtaskEdit ? (subtask) => onSubtaskEdit(subtask, event.id) : undefined}
                          onSubtaskDelete={onSubtaskDelete ? (subtaskId) => onSubtaskDelete(subtaskId, event.id) : undefined}
                          onSubtaskTimerControl={onSubtaskTimerControl ? (subtaskId, action) => onSubtaskTimerControl(subtaskId, action, event.id) : undefined}
                          onOpenSubtaskNotes={onOpenSubtaskNotes ? (subtaskId) => onOpenSubtaskNotes(subtaskId, event.id) : undefined}
                          timerDisplaySeconds={timerDisplaySeconds[event.id]}
                          formatTime={formatTime}
                          getTimerButtonColor={() => getTimerButtonColor(event)}
                        />
                      );
                    })}
                  </div>
                );
              })()
            )}
          </div>
        )}
      </div>
    );
  };

  const renderWeekView = () => {
    const weekStart = startOfWeek(currentDate, { locale: fr });
    const weekEvents = getEventsForWeek(weekStart);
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
          data-testid="week-card"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-sm md:text-base">
                Semaine {weekNumber}
              </h3>
              <p className="text-xs md:text-sm text-muted-foreground mt-1">
                {weekEvents.length} tâche{weekEvents.length > 1 ? 's' : ''}
              </p>
            </div>
            <div className="flex gap-1">
              {weekEvents.slice(0, 3).map(event => (
                <div
                  key={event.id}
                  className="w-2 h-8 rounded-full"
                  style={{ backgroundColor: getCategoryColor(event.categoryId) }}
                />
              ))}
              {weekEvents.length > 3 && (
                <span className="text-xs text-muted-foreground ml-1">+{weekEvents.length - 3}</span>
              )}
            </div>
          </div>
        </div>

        {/* Week Details */}
        {isWeekSelected && weekEvents.length > 0 && (
          (() => {
            const eventCount = weekEvents.length;
            let scaleFactor = 1;
            
            if (eventCount <= 5) {
              scaleFactor = 1;
            } else if (eventCount <= 8) {
              scaleFactor = 0.93;
            } else if (eventCount <= 12) {
              scaleFactor = 0.87;
            } else {
              scaleFactor = 0.85;
            }

            return (
              <div className="border-t pt-4 space-y-2">
                {weekEvents.map(event => {
                  const category = getCategoryData(event.categoryId);
                  const bgColor = getCategoryColor(event.categoryId);
                  const eventDate = parseISO(event.date);
                  const isHovering = hoveringId === event.id;
                  
                  return (
                    <EventCard
                      key={event.id}
                      event={event}
                      category={category}
                      bgColor={bgColor}
                      scaleFactor={scaleFactor}
                      showDate={true}
                      hasTimer={event.hasTimer ?? true}
                      isHovering={isHovering}
                      onHoverChange={(hovering) => setHoveringId(hovering ? event.id : null)}
                      onValidate={() => handleValidateTask(event.id)}
                      onEdit={onEditEvent ? () => onEditEvent(event) : undefined}
                      onDelete={onDeleteEvent ? () => onDeleteEvent(event.id) : undefined}
                      onTimerControl={onTimerControl ? (action) => onTimerControl(event.id, action) : undefined}
                      onSubtaskValidate={onSubtaskValidate ? (subtaskId) => onSubtaskValidate(subtaskId, event.id) : undefined}
                      onSubtaskEdit={onSubtaskEdit ? (subtask) => onSubtaskEdit(subtask, event.id) : undefined}
                      onSubtaskDelete={onSubtaskDelete ? (subtaskId) => onSubtaskDelete(subtaskId, event.id) : undefined}
                      onSubtaskTimerControl={onSubtaskTimerControl ? (subtaskId, action) => onSubtaskTimerControl(subtaskId, action, event.id) : undefined}
                      onOpenSubtaskNotes={onOpenSubtaskNotes ? (subtaskId) => onOpenSubtaskNotes(subtaskId, event.id) : undefined}
                      timerDisplaySeconds={timerDisplaySeconds[event.id]}
                      formatTime={formatTime}
                      getTimerButtonColor={() => getTimerButtonColor(event)}
                      formatDate={(date) => format(date, 'EEEE d', { locale: fr })}
                    />
                  );
                })}
              </div>
            );
          })()
        )}
      </div>
    );
  };

  const renderDayView = () => {
    const dayEvents = getEventsForDate(currentDate).sort((a, b) => a.time.localeCompare(b.time));
    const taskCount = dayEvents.length;
    
    let scaleFactor = 1;
    if (taskCount <= 5) {
      scaleFactor = 1;
    } else if (taskCount <= 8) {
      scaleFactor = 0.93;
    } else if (taskCount <= 12) {
      scaleFactor = 0.87;
    } else {
      scaleFactor = 0.85;
    }

    return (
      <div className="space-y-4">
        <div className="text-center mb-3 md:mb-4">
          <div className="text-base md:text-xl font-bold">
            {format(currentDate, 'EEEE d MMMM yyyy', { locale: fr })}
          </div>
        </div>
        
        <div className="max-w-3xl mx-auto">
          {dayEvents.length === 0 ? (
            <p className="text-center text-muted-foreground py-8 text-sm md:text-base">
              Aucun événement pour cette journée
            </p>
          ) : (
            <div className="space-y-2">
              {dayEvents.map((event, index) => {
                const category = getCategoryData(event.categoryId);
                const bgColor = getCategoryColor(event.categoryId);
                const isHovering = hoveringId === event.id;
                const nextEvent = dayEvents[index + 1];
                
                return (
                  <div key={event.id}>
                    <EventCard
                      event={event}
                      category={category}
                      bgColor={bgColor}
                      scaleFactor={scaleFactor}
                      hasTimer={event.hasTimer ?? true}
                      isHovering={isHovering}
                      onHoverChange={(hovering) => setHoveringId(hovering ? event.id : null)}
                      onValidate={() => handleValidateTask(event.id)}
                      onEdit={onEditEvent ? () => onEditEvent(event) : undefined}
                      onDelete={onDeleteEvent ? () => onDeleteEvent(event.id) : undefined}
                      onTimerControl={onTimerControl ? (action) => onTimerControl(event.id, action) : undefined}
                      onSubtaskValidate={onSubtaskValidate ? (subtaskId) => onSubtaskValidate(subtaskId, event.id) : undefined}
                      onSubtaskEdit={onSubtaskEdit ? (subtask) => onSubtaskEdit(subtask, event.id) : undefined}
                      onSubtaskDelete={onSubtaskDelete ? (subtaskId) => onSubtaskDelete(subtaskId, event.id) : undefined}
                      onSubtaskTimerControl={onSubtaskTimerControl ? (subtaskId, action) => onSubtaskTimerControl(subtaskId, action, event.id) : undefined}
                      onOpenSubtaskNotes={onOpenSubtaskNotes ? (subtaskId) => onOpenSubtaskNotes(subtaskId, event.id) : undefined}
                      timerDisplaySeconds={timerDisplaySeconds[event.id]}
                      formatTime={formatTime}
                      getTimerButtonColor={() => getTimerButtonColor(event)}
                    />

                    {/* Arrow with next task time */}
                    {nextEvent && (
                      <div className="flex items-center justify-center py-1.5">
                        <div className="flex items-center gap-1.5 text-muted-foreground text-xs">
                          <div className="h-4 w-0.5 bg-border"></div>
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                          </svg>
                          <span>{nextEvent.time}</span>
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
            data-testid="button-calendar-prev"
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
            data-testid="button-calendar-next"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setCurrentDate(new Date())}
            className="hidden sm:flex"
            data-testid="button-today"
          >
            Aujourd'hui
          </Button>
          
          <Select value={viewMode} onValueChange={(value: "month" | "week" | "day") => setViewMode(value)}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="month">Mois</SelectItem>
              <SelectItem value="week">Semaine</SelectItem>
              <SelectItem value="day">Jour</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="relative">
        {viewMode === "month" && renderMonthView()}
        {viewMode === "week" && renderWeekView()}
        {viewMode === "day" && renderDayView()}
      </div>
    </div>
  );
}
