import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getCalendarEvents, getCategories, getSubcategories, getMedicationTypes, toggleCalendarEvent, controlCalendarEventTimer, deleteCalendarEvent, updateCalendarEvent } from "@/lib/api";
import { TaskCard } from "@/components/TaskCard";
import { EditCalendarEventDialog } from "@/components/EditCalendarEventDialog";
import { isSameDay, startOfMonth, endOfMonth, isWithinInterval } from "date-fns";
import { useSound } from "@/hooks/use-sound";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Check, Pill } from "lucide-react";
import { usePointLogos } from "@/hooks/use-point-logos";

interface AssignedBlockProps {
  isFullscreen?: boolean;
  selectedDate?: Date | null;
  viewMode?: "day" | "month";
  eventTypeFilter?: "all" | "task" | "prise";
  pointTypeFilter?: "all" | "coin" | "ticket";
  categoryFilter?: string | null;
  subcategoryFilter?: string | null;
  medicationTypeFilter?: string | null;
}

export function AssignedBlock({ 
  isFullscreen, 
  selectedDate, 
  viewMode = "day",
  eventTypeFilter = "all",
  pointTypeFilter = "all",
  categoryFilter = null,
  subcategoryFilter = null,
  medicationTypeFilter = null,
}: AssignedBlockProps) {
  const queryClient = useQueryClient();
  const { playSound } = useSound();
  const { ticketLogo, coinLogo } = usePointLogos();
  
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [eventToEdit, setEventToEdit] = useState<any>(null);

  const { data: events = [] } = useQuery({
    queryKey: ['/api/calendar-events'],
    queryFn: getCalendarEvents,
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['/api/categories'],
    queryFn: getCategories,
  });

  const { data: subcategories = [] } = useQuery({
    queryKey: ['/api/subcategories'],
    queryFn: () => getSubcategories(),
  });

  const { data: medicationTypes = [] } = useQuery({
    queryKey: ['/api/medication-types'],
    queryFn: getMedicationTypes,
  });

  const toggleMutation = useMutation({
    mutationFn: toggleCalendarEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/calendar-events'] });
      queryClient.invalidateQueries({ queryKey: ['/api/calendar-events/completed'] });
      queryClient.invalidateQueries({ queryKey: ['/api/wallet/balance'] });
      queryClient.invalidateQueries({ queryKey: ['/api/xp/stats'] });
      playSound('task_validation');
    },
  });

  const controlTimerMutation = useMutation({
    mutationFn: ({ eventId, action }: { eventId: string; action: 'start' | 'pause' | 'resume' | 'reset' }) =>
      controlCalendarEventTimer(eventId, action),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/calendar-events'] });
    },
  });

  const deleteEventMutation = useMutation({
    mutationFn: deleteCalendarEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/calendar-events'] });
    },
  });

  const updateEventMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => updateCalendarEvent(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/calendar-events'] });
      queryClient.invalidateQueries({ queryKey: ['/api/calendar-events/completed'] });
      setEditDialogOpen(false);
      setEventToEdit(null);
    },
  });

  const handleEditEvent = (event: any) => {
    setEventToEdit({ ...event });
    setEditDialogOpen(true);
  };

  const handleSaveEventEdit = (data: any) => {
    if (eventToEdit) {
      updateEventMutation.mutate({ id: eventToEdit.id, data });
    }
  };

  const handleEditDialogClose = (open: boolean) => {
    setEditDialogOpen(open);
    if (!open) {
      setEventToEdit(null);
    }
  };

  const filteredEvents = useMemo(() => {
    let result = events.filter((event: any) => !event.completed);

    if (selectedDate) {
      result = result.filter((event: any) => {
        const eventDate = new Date(event.date);
        if (viewMode === "month") {
          const monthStart = startOfMonth(selectedDate);
          const monthEnd = endOfMonth(selectedDate);
          return isWithinInterval(eventDate, { start: monthStart, end: monthEnd });
        }
        return isSameDay(eventDate, selectedDate);
      });
    }

    if (eventTypeFilter !== "all") {
      result = result.filter((event: any) => {
        const eventType = event.eventType || 'task';
        return eventType === eventTypeFilter;
      });
    }

    if (pointTypeFilter !== "all") {
      result = result.filter((event: any) => event.pointType === pointTypeFilter);
    }

    if (categoryFilter) {
      result = result.filter((event: any) => {
        if (event.categoryId === categoryFilter) return true;
        if (event.subcategoryId) {
          const subcategory = subcategories.find((s: any) => s.id === event.subcategoryId);
          return subcategory?.categoryId === categoryFilter;
        }
        return false;
      });
    }

    if (subcategoryFilter) {
      result = result.filter((event: any) => event.subcategoryId === subcategoryFilter);
    }

    if (medicationTypeFilter) {
      result = result.filter((event: any) => event.medicationTypeId === medicationTypeFilter);
    }

    return result;
  }, [events, selectedDate, viewMode, eventTypeFilter, pointTypeFilter, categoryFilter, subcategoryFilter, medicationTypeFilter, subcategories]);

  const taskEvents = filteredEvents.filter((e: any) => (e.eventType || 'task') === 'task');
  const priseEvents = filteredEvents.filter((e: any) => e.eventType === 'prise');

  const groupedTaskEvents = taskEvents.reduce((acc: any, event: any) => {
    let mainCategoryId = event.categoryId;
    
    if (!mainCategoryId && event.subcategoryId) {
      const subcategory = subcategories.find((sub: any) => sub.id === event.subcategoryId);
      if (subcategory) {
        mainCategoryId = subcategory.categoryId;
      }
    }
    
    const categoryId = mainCategoryId || 'uncategorized';
    if (!acc[categoryId]) {
      acc[categoryId] = [];
    }
    acc[categoryId].push(event);
    return acc;
  }, {});

  const groupedPriseEvents = priseEvents.reduce((acc: any, event: any) => {
    const medicationTypeId = event.medicationTypeId || 'unknown';
    if (!acc[medicationTypeId]) {
      acc[medicationTypeId] = [];
    }
    acc[medicationTypeId].push(event);
    return acc;
  }, {});

  const getEmptyMessage = () => {
    if (!selectedDate) return "Aucun événement";
    if (viewMode === "month") {
      return `Aucun événement pour ${selectedDate.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}`;
    }
    return `Aucun événement pour le ${selectedDate.toLocaleDateString()}`;
  };

  const renderPriseCard = (event: any) => {
    const medicationType = medicationTypes.find((t: any) => t.id === event.medicationTypeId);
    const pointLogo = event.pointType === 'ticket' ? ticketLogo : coinLogo;

    return (
      <Card key={event.id} className="p-3 hover-elevate relative overflow-hidden">
        <div className="absolute left-0 top-0 bottom-0 w-1" style={{ backgroundColor: medicationType?.color || '#10b981' }} />
        <div className="pl-3 flex items-start gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="outline" className="gap-1 text-xs bg-emerald-50 text-emerald-700 border-emerald-200">
                <Pill className="w-3 h-3" />
                Prise
              </Badge>
            </div>
            <h4 className="font-medium text-sm mb-1">{event.title}</h4>
            {event.medicationDose && (
              <Badge variant="secondary" className="text-xs mb-2">
                {event.medicationDose}
              </Badge>
            )}
            <div className="text-xs text-muted-foreground">
              {event.time}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="text-right flex items-center gap-1">
              {pointLogo.imageUrl ? (
                <img src={pointLogo.imageUrl} alt={event.pointType} className="w-4 h-4 object-contain" />
              ) : (
                <span className="text-sm">{pointLogo.emoji}</span>
              )}
              <span className="text-sm font-bold font-mono">{event.points}</span>
            </div>
            <Button 
              variant="outline" 
              size="sm"
              className="h-8 w-8 p-0 rounded-full border-2 hover:bg-green-50 hover:border-green-500"
              onClick={() => toggleMutation.mutate(event.id)}
            >
              <Check className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </Card>
    );
  };

  return (
    <div className={`p-2 sm:p-4 space-y-2 sm:space-y-4 ${isFullscreen ? 'h-full overflow-auto' : ''}`}>
      {filteredEvents.length === 0 ? (
        <p className="text-center text-muted-foreground py-4 sm:py-8 text-sm sm:text-base">
          {getEmptyMessage()}
        </p>
      ) : (
        <>
          {Object.keys(groupedTaskEvents).length > 0 && (
            Object.entries(groupedTaskEvents).map(([categoryId, categoryEvents]: [string, any]) => {
              const category = categories.find((c: any) => c.id === categoryId) || {
                id: 'uncategorized',
                name: 'Sans catégorie',
                emoji: '📅',
                color: '#6B7280',
                imageUrl: null,
              };

              return (
                <div key={categoryId} className="space-y-2 sm:space-y-3">
                  <h3 className="text-sm sm:text-base font-semibold flex items-center gap-1 sm:gap-2">
                    {category.imageUrl ? (
                      <img src={category.imageUrl} alt={category.name} className="w-4 h-4 sm:w-5 sm:h-5 object-contain" />
                    ) : (
                      <span className="text-base sm:text-lg">{category.emoji}</span>
                    )}
                    <span>{category.name}</span>
                    <span className="text-xs sm:text-sm text-muted-foreground font-normal">
                      ({(categoryEvents as any[]).length})
                    </span>
                  </h3>
                  
                  <div className="space-y-1 sm:space-y-2">
                    {(categoryEvents as any[]).map((event) => {
                      let subcategoryData = undefined;
                      if (event.subcategoryId) {
                        const subcategory = subcategories.find((sub: any) => sub.id === event.subcategoryId);
                        if (subcategory) {
                          subcategoryData = {
                            name: subcategory.name,
                            emoji: subcategory.emoji || undefined,
                            imageUrl: subcategory.imageUrl,
                          };
                        }
                      }
                      
                      return (
                        <TaskCard
                          key={event.id}
                          id={event.id}
                          title={event.title}
                          category={{
                            name: category.name,
                            emoji: category.emoji || "📅",
                            color: category.color,
                            imageUrl: category.imageUrl || null,
                          }}
                          subcategory={subcategoryData}
                          pointType={event.pointType as "ticket" | "coin"}
                          points={event.points}
                          completed={event.completed}
                          hasTimer={event.hasTimer ?? true}
                          timerStatus={event.timerStatus as 'idle' | 'running' | 'paused'}
                          timerElapsedSeconds={event.timerElapsedSeconds}
                          timerStartedAt={event.timerStartedAt}
                          onValidate={() => toggleMutation.mutate(event.id)}
                          onEdit={() => handleEditEvent(event)}
                          onDelete={() => {
                            if (confirm("Êtes-vous sûr de vouloir supprimer cet événement ?")) {
                              deleteEventMutation.mutate(event.id);
                            }
                          }}
                          onTimerControl={(action) => {
                            controlTimerMutation.mutate({ eventId: event.id, action });
                          }}
                        />
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}

          {Object.keys(groupedPriseEvents).length > 0 && (
            Object.entries(groupedPriseEvents).map(([medicationTypeId, priseEventsGroup]: [string, any]) => {
              const medicationType = medicationTypes.find((t: any) => t.id === medicationTypeId) || {
                id: 'unknown',
                name: 'Médicament inconnu',
                color: '#10b981',
                imageUrl: null,
              };

              return (
                <div key={medicationTypeId} className="space-y-2 sm:space-y-3">
                  <h3 className="text-sm sm:text-base font-semibold flex items-center gap-1 sm:gap-2">
                    {medicationType.imageUrl ? (
                      <img src={medicationType.imageUrl} alt={medicationType.name} className="w-4 h-4 sm:w-5 sm:h-5 object-contain" />
                    ) : (
                      <Pill className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: medicationType.color || '#10b981' }} />
                    )}
                    <span>{medicationType.name}</span>
                    <span className="text-xs sm:text-sm text-muted-foreground font-normal">
                      ({(priseEventsGroup as any[]).length})
                    </span>
                  </h3>
                  
                  <div className="space-y-1 sm:space-y-2">
                    {(priseEventsGroup as any[]).map(renderPriseCard)}
                  </div>
                </div>
              );
            })
          )}
        </>
      )}

      <EditCalendarEventDialog
        open={editDialogOpen}
        onOpenChange={handleEditDialogClose}
        categories={categories}
        event={eventToEdit}
        onEditEvent={handleSaveEventEdit}
      />
    </div>
  );
}
