import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { CreateTaskDialog } from "@/components/CreateTaskDialog";
import { EditTaskDialog } from "@/components/EditTaskDialog";
import { TaskCard } from "@/components/TaskCard";
import { AddTaskToCalendarDialog } from "@/components/AddTaskToCalendarDialog";
import { getTasks, getCategories, createTask as createTaskApi, updateTask, toggleTask, deleteTask, transferTaskToCalendar, controlTaskTimer } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { useNotification } from "@/hooks/use-notification";
import { useSound } from "@/hooks/use-sound";
import type { InsertTask, InsertCalendarEvent } from "@shared/schema";

export default function TodoListPage() {
  const { notify } = useNotification();
  const { playSound } = useSound();
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [calendarDialogOpen, setCalendarDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<any>(null);
  
  const { data: tasks = [], isLoading: tasksLoading } = useQuery({
    queryKey: ['/api/tasks', 'pending'],
    queryFn: () => getTasks('pending'),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['/api/categories'],
    queryFn: getCategories,
  });

  const { data: subcategories = [] } = useQuery({
    queryKey: ['/api/subcategories'],
    queryFn: () => fetch('/api/subcategories').then(res => res.json()),
  });

  const toggleMutation = useMutation({
    mutationFn: toggleTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
      queryClient.invalidateQueries({ queryKey: ['/api/wallet/stats'] });
      queryClient.invalidateQueries({ queryKey: ['/api/xp/stats'] });
      playSound('task_validation');
      notify({ title: "✓" });
    },
    onError: (error: any) => {
      notify({
        title: "✗ Erreur",
        variant: "destructive",
      });
    },
  });

  const createTaskMutation = useMutation({
    mutationFn: createTaskApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
      notify({ title: "✓ Créé!" });
    },
  });

  const addToCalendarMutation = useMutation({
    mutationFn: async ({ event, taskId }: { event: InsertCalendarEvent; taskId: string }) => {
      return transferTaskToCalendar(taskId, event);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/calendar-events'] });
      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
      queryClient.invalidateQueries({ queryKey: ['/api/subtasks'] });
      setSelectedTask(null);
      notify({ title: "✓ Ajouté au calendrier!" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<InsertTask> }) => 
      updateTask(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
      notify({ title: "✓ Modifié!" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
      notify({ title: "✓ Supprimé!" });
    },
  });

  const timerMutation = useMutation({
    mutationFn: ({ id, action }: { id: string; action: 'start' | 'pause' | 'resume' | 'reset' }) =>
      controlTaskTimer(id, action),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
    },
  });

  const handleAddToCalendar = (task: any) => {
    setSelectedTask(task);
    setCalendarDialogOpen(true);
  };

  const handleCreateTask = (task: InsertTask) => {
    createTaskMutation.mutate(task);
  };

  const handleEditTask = (task: any) => {
    setTaskToEdit(task);
    setEditDialogOpen(true);
  };

  const handleUpdateTask = (id: string, data: Partial<InsertTask>) => {
    updateMutation.mutate({ id, data });
    setEditDialogOpen(false);
  };

  const handleDeleteTask = (id: string) => {
    deleteMutation.mutate(id);
  };

  const handleAddTaskToCalendar = (event: InsertCalendarEvent, taskId: string) => {
    addToCalendarMutation.mutate({ event, taskId });
    setCalendarDialogOpen(false);
  };

  const groupedTasks = tasks.reduce((acc: any, task: any) => {
    let mainCategoryId = task.categoryId;
    
    // Si la tâche a une sous-catégorie mais pas de catégorie directe,
    // utiliser la catégorie parente de la sous-catégorie
    if (!mainCategoryId && task.subcategoryId) {
      const subcategory = subcategories.find((sub: any) => sub.id === task.subcategoryId);
      if (subcategory) {
        mainCategoryId = subcategory.categoryId;
      }
    }
    
    const categoryId = mainCategoryId || 'uncategorized';
    if (!acc[categoryId]) {
      acc[categoryId] = [];
    }
    acc[categoryId].push(task);
    return acc;
  }, {});

  return (
    <div className="p-3 sm:p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-4 sm:mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold">To-Do List</h1>
        <CreateTaskDialog
          categories={categories}
          onCreateTask={handleCreateTask}
        />
      </div>

      <div className="space-y-6">
        {tasksLoading ? (
          <div className="text-sm text-muted-foreground">Chargement...</div>
        ) : tasks.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <p className="text-lg mb-2">Aucune tâche en attente</p>
            <p className="text-sm">Créez votre première tâche pour commencer!</p>
          </div>
        ) : (
          (() => {
            return Object.entries(groupedTasks).map(([categoryId, categoryTasks]: [string, any]) => {
              const category = categories.find((c: any) => c.id === categoryId) || {
                id: 'uncategorized',
                name: 'Sans catégorie',
                emoji: '📋',
                color: '#6B7280',
                imageUrl: null,
              };

              return (
                <div key={categoryId} className="space-y-3">
                  <h2 className="text-lg font-semibold flex items-center gap-2">
                    {category.imageUrl ? (
                      <img src={category.imageUrl} alt={category.name} className="w-6 h-6 object-contain" />
                    ) : (
                      <span className="text-xl">{category.emoji}</span>
                    )}
                    <span>{category.name}</span>
                    <span className="text-sm text-muted-foreground font-normal">
                      ({(categoryTasks as any[]).length})
                    </span>
                  </h2>
                  {(categoryTasks as any[]).map((task) => {
                    // Récupérer les infos complètes de la sous-catégorie si elle existe
                    let subcategoryData = undefined;
                    if (task.subcategoryId) {
                      const subcategory = subcategories.find((sub: any) => sub.id === task.subcategoryId);
                      if (subcategory) {
                        subcategoryData = {
                          name: subcategory.name,
                          emoji: subcategory.emoji,
                          imageUrl: subcategory.imageUrl,
                        };
                      }
                    }
                    
                    return (
                      <TaskCard
                        key={task.id}
                        id={task.id}
                        title={task.title}
                        category={{
                          name: category.name,
                          emoji: category.emoji || "",
                          color: category.color,
                          imageUrl: category.imageUrl || null,
                        }}
                        subcategory={subcategoryData}
                        pointType={task.pointType as "ticket" | "coin"}
                        points={task.points}
                        completed={task.status === 'completed'}
                        hasTimer={task.hasTimer ?? true}
                        timerStatus={task.timerStatus as 'idle' | 'running' | 'paused'}
                        timerElapsedSeconds={task.timerElapsedSeconds}
                        timerStartedAt={task.timerStartedAt}
                        onValidate={() => toggleMutation.mutate(task.id)}
                        onAddToCalendar={() => handleAddToCalendar(task)}
                        onEdit={() => handleEditTask(task)}
                        onDelete={() => handleDeleteTask(task.id)}
                        onTimerControl={(action) => timerMutation.mutate({ id: task.id, action })}
                      />
                    );
                  })}
                </div>
              );
            });
          })()
        )}
      </div>

      {selectedTask && (
        <AddTaskToCalendarDialog
          open={calendarDialogOpen}
          onOpenChange={setCalendarDialogOpen}
          taskTitle={selectedTask.title}
          categoryId={selectedTask.categoryId}
          subcategory={selectedTask.subcategory}
          pointType={selectedTask.pointType}
          points={selectedTask.points}
          onConfirm={(data: { date: string; time: string }) => {
            const event: InsertCalendarEvent = {
              title: selectedTask.title,
              categoryId: selectedTask.categoryId,
              subcategoryId: selectedTask.subcategoryId,
              pointType: selectedTask.pointType,
              points: selectedTask.points,
              date: new Date(data.date),
              time: data.time,
            };
            handleAddTaskToCalendar(event, selectedTask.id);
          }}
        />
      )}

      {taskToEdit && (
        <EditTaskDialog
          open={editDialogOpen}
          onOpenChange={setEditDialogOpen}
          task={taskToEdit}
          categories={categories}
          onEditTask={(data) => handleUpdateTask(taskToEdit.id, data)}
        />
      )}
    </div>
  );
}
