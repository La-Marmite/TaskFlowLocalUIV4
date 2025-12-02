import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getTasks, getCategories, getSubcategories, validateTask, controlTaskTimer, deleteTask, transferTaskToCalendar, updateTask } from "@/lib/api";
import { TaskCard } from "@/components/TaskCard";
import { AddTaskToCalendarDialog } from "@/components/AddTaskToCalendarDialog";
import { EditTaskDialog } from "@/components/EditTaskDialog";
import { useSound } from "@/hooks/use-sound";
import { parseISO } from "date-fns";

interface TodoListBlockProps {
  isFullscreen?: boolean;
  selectedDate?: Date | null;
  pointTypeFilter?: "all" | "coin" | "ticket";
  categoryFilter?: string | null;
  subcategoryFilter?: string | null;
}

export function TodoListBlock({ 
  isFullscreen, 
  pointTypeFilter = "all",
  categoryFilter = null,
  subcategoryFilter = null,
}: TodoListBlockProps) {
  const queryClient = useQueryClient();
  const { playSound } = useSound();
  
  const [addToCalendarDialogOpen, setAddToCalendarDialogOpen] = useState(false);
  const [taskToAddToCalendar, setTaskToAddToCalendar] = useState<any>(null);
  
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<any>(null);

  const { data: tasks = [] } = useQuery({
    queryKey: ['/api/tasks', 'pending'],
    queryFn: () => getTasks('pending'),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['/api/categories'],
    queryFn: getCategories,
  });

  const { data: subcategories = [] } = useQuery({
    queryKey: ['/api/subcategories'],
    queryFn: () => getSubcategories(),
  });

  const validateTaskMutation = useMutation({
    mutationFn: validateTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
      queryClient.invalidateQueries({ queryKey: ['/api/wallet/balance'] });
      queryClient.invalidateQueries({ queryKey: ['/api/xp/stats'] });
      playSound('task_validation');
    },
  });

  const controlTimerMutation = useMutation({
    mutationFn: ({ taskId, action }: { taskId: string; action: 'start' | 'pause' | 'resume' | 'reset' }) =>
      controlTaskTimer(taskId, action),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
    },
  });

  const deleteTaskMutation = useMutation({
    mutationFn: deleteTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
    },
  });

  const addToCalendarMutation = useMutation({
    mutationFn: async ({ taskId, eventData }: { taskId: string; eventData: any }) => {
      return transferTaskToCalendar(taskId, eventData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/calendar-events'] });
      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
      queryClient.invalidateQueries({ queryKey: ['/api/subtasks'] });
      setAddToCalendarDialogOpen(false);
      setTaskToAddToCalendar(null);
    },
  });

  const updateTaskMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => updateTask(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
      setEditDialogOpen(false);
      setTaskToEdit(null);
    },
  });

  const filteredTasks = useMemo(() => {
    let result = [...tasks];
    
    if (pointTypeFilter !== "all") {
      result = result.filter(task => task.pointType === pointTypeFilter);
    }
    
    if (categoryFilter) {
      result = result.filter(task => {
        if (task.categoryId === categoryFilter) return true;
        if (task.subcategoryId) {
          const subcategory = subcategories.find((s: any) => s.id === task.subcategoryId);
          return subcategory?.categoryId === categoryFilter;
        }
        return false;
      });
    }
    
    if (subcategoryFilter) {
      result = result.filter(task => task.subcategoryId === subcategoryFilter);
    }
    
    return result;
  }, [tasks, pointTypeFilter, categoryFilter, subcategoryFilter, subcategories]);

  const groupedTasks = filteredTasks.reduce((acc: any, task: any) => {
    let mainCategoryId = task.categoryId;
    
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
    <div className={`p-2 sm:p-4 space-y-2 sm:space-y-4 ${isFullscreen ? 'h-full overflow-auto' : ''}`}>
      {filteredTasks.length === 0 ? (
        <p className="text-center text-muted-foreground py-4 sm:py-8 text-sm sm:text-base">
          {tasks.length === 0 ? "Aucune tâche en attente" : "Aucune tâche correspondant aux filtres"}
        </p>
      ) : (
        Object.entries(groupedTasks).map(([categoryId, categoryTasks]: [string, any]) => {
          const category = categories.find((c: any) => c.id === categoryId) || {
            id: 'uncategorized',
            name: 'Sans catégorie',
            emoji: '📋',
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
                  ({(categoryTasks as any[]).length})
                </span>
              </h3>
              
              <div className="space-y-1 sm:space-y-2">
                {(categoryTasks as any[]).map((task) => {
                  let subcategoryData = undefined;
                  if (task.subcategoryId) {
                    const subcategory = subcategories.find((sub: any) => sub.id === task.subcategoryId);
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
                      onValidate={() => validateTaskMutation.mutate(task.id)}
                      onAddToCalendar={() => {
                        setTaskToAddToCalendar(task);
                        setAddToCalendarDialogOpen(true);
                      }}
                      onEdit={() => {
                        setTaskToEdit(task);
                        setEditDialogOpen(true);
                      }}
                      onDelete={() => {
                        if (confirm("Êtes-vous sûr de vouloir supprimer cette tâche ?")) {
                          deleteTaskMutation.mutate(task.id);
                        }
                      }}
                      onTimerControl={(action) => {
                        controlTimerMutation.mutate({ taskId: task.id, action });
                      }}
                    />
                  );
                })}
              </div>
            </div>
          );
        })
      )}
      
      {taskToAddToCalendar && (
        <AddTaskToCalendarDialog
          open={addToCalendarDialogOpen}
          onOpenChange={setAddToCalendarDialogOpen}
          taskTitle={taskToAddToCalendar.title}
          categoryId={taskToAddToCalendar.categoryId}
          subcategory={taskToAddToCalendar.subcategoryId}
          pointType={taskToAddToCalendar.pointType}
          points={taskToAddToCalendar.points}
          onConfirm={({ date, time }) => {
            const selectedDate = parseISO(date);
            
            if (time && time.includes(':')) {
              const [hours, minutes] = time.split(':').map(Number);
              selectedDate.setHours(hours, minutes, 0, 0);
            } else {
              selectedDate.setHours(0, 0, 0, 0);
            }
            
            addToCalendarMutation.mutate({
              taskId: taskToAddToCalendar.id,
              eventData: {
                title: taskToAddToCalendar.title,
                date: selectedDate,
                time: time || "00:00",
                categoryId: taskToAddToCalendar.categoryId || null,
                subcategoryId: taskToAddToCalendar.subcategoryId || null,
                pointType: taskToAddToCalendar.pointType || "coin",
                points: taskToAddToCalendar.points || 1,
                xp: taskToAddToCalendar.xp || 10,
              },
            });
          }}
        />
      )}
      
      <EditTaskDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        categories={categories}
        task={taskToEdit}
        onEditTask={(taskData) => {
          updateTaskMutation.mutate({ id: taskData.id, data: taskData });
        }}
      />
    </div>
  );
}
