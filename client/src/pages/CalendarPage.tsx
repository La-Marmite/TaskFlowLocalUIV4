import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { CalendarView } from "@/components/CalendarView";
import { EditCalendarEventDialog } from "@/components/EditCalendarEventDialog";
import { CreateTaskDialog } from "@/components/CreateTaskDialog";
import { getCalendarEvents, getCategories, getTasks, getSubtasks, toggleCalendarEvent, updateCalendarEvent, deleteCalendarEvent, createCalendarEvent, createTask as createTaskApi, controlCalendarEventTimer, validateSubtask, deleteSubtask, controlSubtaskTimer } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { useNotification } from "@/hooks/use-notification";
import { useSound } from "@/hooks/use-sound";
import { Button } from "@/components/ui/button";
import { Calendar, ListTodo } from "lucide-react";
import type { InsertCalendarEvent, InsertTask } from "@shared/schema";
import { format } from "date-fns";

export default function CalendarPage() {
  const { notify } = useNotification();
  const { playSound } = useSound();
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const [editEventDialogOpen, setEditEventDialogOpen] = useState(false);
  const [eventToEdit, setEventToEdit] = useState<any>(null);
  
  const { data: events = [], isLoading } = useQuery({
    queryKey: ['/api/calendar-events'],
    queryFn: getCalendarEvents,
  });

  const { data: tasks = [] } = useQuery({
    queryKey: ['/api/tasks'],
    queryFn: () => getTasks(),
  });

  // Fetch all subtasks to determine which tasks have subtasks
  const { data: allSubtasks = [] } = useQuery({
    queryKey: ['/api/subtasks'],
    queryFn: () => getSubtasks(),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['/api/categories'],
    queryFn: getCategories,
  });

  // Enrich tasks and events with hasSubtasks flag
  const enrichedTasks = tasks.map((task: any) => ({
    ...task,
    hasSubtasks: allSubtasks.some((subtask: any) => subtask.parentTaskId === task.id),
  }));

  const enrichedEvents = events.map((event: any) => ({
    ...event,
    hasSubtasks: allSubtasks.some((subtask: any) => subtask.parentTaskId === event.id),
  }));

  const toggleMutation = useMutation({
    mutationFn: toggleCalendarEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/calendar-events'] });
      queryClient.invalidateQueries({ queryKey: ['/api/wallet/stats'] });
      queryClient.invalidateQueries({ queryKey: ['/api/xp/stats'] });
      playSound('task_validation');
      notify({ title: "✓" });
    },
  });

  const createEventMutation = useMutation({
    mutationFn: createCalendarEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/calendar-events'] });
      notify({ title: "✓ Créé!" });
    },
  });

  const createTaskMutation = useMutation({
    mutationFn: createTaskApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
      notify({ title: "✓ Créé!" });
    },
  });

  const updateEventMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<InsertCalendarEvent> }) => 
      updateCalendarEvent(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/calendar-events'] });
      notify({ title: "✓ Modifié!" });
    },
  });

  const deleteEventMutation = useMutation({
    mutationFn: deleteCalendarEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/calendar-events'] });
      queryClient.invalidateQueries({ queryKey: ['/api/wallet/stats'] });
      notify({ title: "✓ Supprimé!" });
    },
  });

  const eventTimerMutation = useMutation({
    mutationFn: ({ id, action }: { id: string; action: 'start' | 'pause' | 'resume' | 'reset' }) =>
      controlCalendarEventTimer(id, action),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/calendar-events'] });
    },
  });

  // Subtask mutations
  const validateSubtaskMutation = useMutation({
    mutationFn: validateSubtask,
    onSuccess: (_, subtaskId) => {
      queryClient.invalidateQueries({ queryKey: ['/api/subtasks'] });
      queryClient.invalidateQueries({ queryKey: ['/api/wallet/stats'] });
      queryClient.invalidateQueries({ queryKey: ['/api/xp/stats'] });
      playSound('task_validation');
      notify({ title: "✓" });
    },
  });

  const deleteSubtaskMutation = useMutation({
    mutationFn: deleteSubtask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/subtasks'] });
      notify({ title: "✓ Supprimé!" });
    },
  });

  const subtaskTimerMutation = useMutation({
    mutationFn: ({ id, action }: { id: string; action: 'start' | 'pause' | 'resume' | 'reset' }) =>
      controlSubtaskTimer(id, action),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/subtasks'] });
    },
  });

  const handleCreateTask = (taskData: any) => {
    if (taskData.date && taskData.time) {
      const event: InsertCalendarEvent = {
        title: taskData.title,
        date: new Date(taskData.date),
        time: taskData.time,
        categoryId: taskData.categoryId,
        subcategoryId: taskData.subcategoryId,
        pointType: taskData.pointType,
        points: taskData.points,
        xp: taskData.xp,
      };
      createEventMutation.mutate(event);
      setSelectedDate(null);
    } else {
      const task: InsertTask = {
        title: taskData.title,
        categoryId: taskData.categoryId,
        subcategoryId: taskData.subcategoryId,
        pointType: taskData.pointType,
        points: taskData.points,
        xp: taskData.xp,
      };
      createTaskMutation.mutate(task);
    }
  };

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
    // Capture l'heure actuelle au moment du clic
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    setSelectedTime(`${hours}:${minutes}`);
  };

  const handleEventClick = (event: any) => {
    setSelectedEvent(event);
    toggleMutation.mutate(event.id);
  };

  const handleAddEvent = (date: Date) => {
    setSelectedDate(date);
    // Capture l'heure actuelle au moment du clic
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    setSelectedTime(`${hours}:${minutes}`);
  };

  const handleValidateTask = (eventId: string) => {
    toggleMutation.mutate(eventId);
  };

  const handleEditEvent = (event: any) => {
    setEventToEdit(event);
    setEditEventDialogOpen(true);
  };

  const handleSaveEventEdit = (eventData: any) => {
    const { id, ...data } = eventData;
    updateEventMutation.mutate({ id, data });
  };

  const handleDeleteEvent = (eventId: string) => {
    if (confirm("Êtes-vous sûr de vouloir supprimer cet événement?")) {
      deleteEventMutation.mutate(eventId);
    }
  };

  // Subtask handlers
  const handleSubtaskValidate = (subtaskId: string, parentEventId: string) => {
    validateSubtaskMutation.mutate(subtaskId);
    // Invalidate parent event to update totals
    queryClient.invalidateQueries({ queryKey: ['/api/subtasks'] });
  };

  const handleSubtaskEdit = (subtask: any, parentEventId: string) => {
    // For now, editing is handled directly in the SubTaskCard component
    // This handler is here for future expansion
  };

  const handleSubtaskDelete = (subtaskId: string, parentEventId: string) => {
    if (confirm("Êtes-vous sûr de vouloir supprimer cette sous-tâche?")) {
      deleteSubtaskMutation.mutate(subtaskId);
      queryClient.invalidateQueries({ queryKey: ['/api/subtasks'] });
    }
  };

  const handleSubtaskTimerControl = (subtaskId: string, action: 'start' | 'pause' | 'resume' | 'reset', parentEventId: string) => {
    subtaskTimerMutation.mutate({ id: subtaskId, action });
  };

  const handleOpenSubtaskNotes = (subtaskId: string, parentEventId: string) => {
    // For now, notes are handled directly in the SubTaskCard component
    // This handler is here for future expansion
  };

  if (isLoading) {
    return <div className="p-6">Chargement du calendrier...</div>;
  }

  return (
    <div className="p-3 sm:p-6 max-w-7xl mx-auto overflow-x-hidden">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0 mb-4 sm:mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold">Calendrier</h1>
        <CreateTaskDialog categories={categories} onCreateTask={handleCreateTask} initialDate={selectedDate} initialTime={selectedTime} />
      </div>

      <CalendarView
        events={enrichedEvents.map((e: any) => ({ ...e, date: typeof e.date === 'string' ? e.date : e.date.toISOString().split('T')[0] }))}
        tasks={enrichedTasks}
        categories={categories}
        onDateClick={handleDateClick}
        onEventClick={handleEventClick}
        onAddEvent={handleAddEvent}
        onValidateTask={handleValidateTask}
        onEditEvent={handleEditEvent}
        onDeleteEvent={handleDeleteEvent}
        onTimerControl={(eventId, action) => eventTimerMutation.mutate({ id: eventId, action })}
        onSubtaskValidate={handleSubtaskValidate}
        onSubtaskEdit={handleSubtaskEdit}
        onSubtaskDelete={handleSubtaskDelete}
        onSubtaskTimerControl={handleSubtaskTimerControl}
        onOpenSubtaskNotes={handleOpenSubtaskNotes}
      />

      <EditCalendarEventDialog
        open={editEventDialogOpen}
        onOpenChange={setEditEventDialogOpen}
        categories={categories}
        event={eventToEdit}
        onEditEvent={handleSaveEventEdit}
      />
    </div>
  );
}
