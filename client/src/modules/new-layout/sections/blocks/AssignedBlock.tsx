import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getCalendarEvents, getCategories, getSubcategories, toggleCalendarEvent, controlCalendarEventTimer, deleteCalendarEvent, updateCalendarEvent } from "@/lib/api";
import { TaskCard } from "@/components/TaskCard";
import { EditCalendarEventDialog } from "@/components/EditCalendarEventDialog";
import { isSameDay, startOfMonth, endOfMonth, isWithinInterval } from "date-fns";
import { useSound } from "@/hooks/use-sound";

interface AssignedBlockProps {
  isFullscreen?: boolean;
  selectedDate?: Date | null;
  viewMode?: "day" | "month";
}

export function AssignedBlock({ isFullscreen, selectedDate, viewMode = "day" }: AssignedBlockProps) {
  const queryClient = useQueryClient();
  const { playSound } = useSound();
  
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

  const filteredEvents = selectedDate 
    ? events.filter((event: any) => {
        const eventDate = new Date(event.date);
        if (viewMode === "month") {
          const monthStart = startOfMonth(selectedDate);
          const monthEnd = endOfMonth(selectedDate);
          return isWithinInterval(eventDate, { start: monthStart, end: monthEnd });
        }
        return isSameDay(eventDate, selectedDate);
      })
    : events;

  const groupedEvents = filteredEvents.reduce((acc: any, event: any) => {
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

  const getEmptyMessage = () => {
    if (!selectedDate) return "Aucun événement";
    if (viewMode === "month") {
      return `Aucun événement pour ${selectedDate.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}`;
    }
    return `Aucun événement pour le ${selectedDate.toLocaleDateString()}`;
  };

  return (
    <div className={`p-2 sm:p-4 space-y-2 sm:space-y-4 ${isFullscreen ? 'h-full overflow-auto' : ''}`}>
      {filteredEvents.length === 0 ? (
        <p className="text-center text-muted-foreground py-4 sm:py-8 text-sm sm:text-base">
          {getEmptyMessage()}
        </p>
      ) : (
        Object.entries(groupedEvents).map(([categoryId, categoryEvents]: [string, any]) => {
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
