import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Calendar, MoreVertical, Pencil, Trash2, ChevronDown, ChevronRight } from "lucide-react";
import { 
  getSavedTasks, 
  getCategories, 
  getSubcategories,
  createSavedTask, 
  updateSavedTask, 
  deleteSavedTask, 
  createCalendarEvent,
  createSubtask,
  getSavedTaskSubtasks,
  createSavedTaskSubtask,
  updateSavedTaskSubtask,
  deleteSavedTaskSubtask
} from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { useNotification } from "@/hooks/use-notification";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PointLogo } from "@/components/PointLogo";
import type { SavedTask, InsertSavedTask, InsertCalendarEvent, SavedTaskSubtask, InsertSavedTaskSubtask } from "@shared/schema";
import { CreateSavedTaskDialog } from "@/components/CreateSavedTaskDialog";
import { EditSavedTaskDialog } from "@/components/EditSavedTaskDialog";
import { AddSavedTaskToCalendarDialog } from "@/components/AddSavedTaskToCalendarDialog";
import { SavedTaskSubtaskCard } from "@/components/SavedTaskSubtaskCard";
import { CreateSavedTaskSubtaskDialog } from "@/components/CreateSavedTaskSubtaskDialog";

export default function SavedTasksPage() {
  const { notify } = useNotification();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [calendarDialogOpen, setCalendarDialogOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<SavedTask | null>(null);
  const [taskToAddToCalendar, setTaskToAddToCalendar] = useState<SavedTask | null>(null);
  const [expandedTasks, setExpandedTasks] = useState<Set<string>>(new Set());
  const [subtaskDialogOpen, setSubtaskDialogOpen] = useState(false);
  const [currentSavedTaskId, setCurrentSavedTaskId] = useState<string>("");
  const [subtaskToEdit, setSubtaskToEdit] = useState<SavedTaskSubtask | null>(null);

  const { data: savedTasks = [], isLoading } = useQuery({
    queryKey: ['/api/saved-tasks'],
    queryFn: getSavedTasks,
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['/api/categories'],
    queryFn: getCategories,
  });

  const { data: subcategories = [] } = useQuery({
    queryKey: ['/api/subcategories'],
    queryFn: () => getSubcategories(),
  });

  const { data: allSubtasks = [] } = useQuery({
    queryKey: ['/api/saved-task-subtasks'],
    queryFn: () => getSavedTaskSubtasks(),
  });

  const createMutation = useMutation({
    mutationFn: createSavedTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/saved-tasks'] });
      setCreateDialogOpen(false);
      notify({ title: "✓ Tâche sauvegardée créée!" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<InsertSavedTask> }) =>
      updateSavedTask(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/saved-tasks'] });
      setEditDialogOpen(false);
      notify({ title: "✓ Modifié!" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteSavedTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/saved-tasks'] });
      notify({ title: "✓ Supprimé!" });
    },
  });

  const addToCalendarMutation = useMutation({
    mutationFn: createCalendarEvent,
    onSuccess: async (newEvent) => {
      // Créer également les sous-tâches si la saved task en a
      if (taskToAddToCalendar) {
        const subtasks = getTaskSubtasks(taskToAddToCalendar.id);
        for (const subtask of subtasks) {
          await createSubtask({
            parentTaskId: newEvent.id,
            title: subtask.title,
            categoryId: subtask.categoryId,
            subcategoryId: subtask.subcategoryId,
            pointType: subtask.pointType,
            points: subtask.points,
            xp: subtask.xp,
            displayOrder: subtask.displayOrder,
            status: 'pending',
            timerStatus: 'idle',
            timerElapsedSeconds: 0,
          });
        }
      }
      queryClient.invalidateQueries({ queryKey: ['/api/calendar-events'] });
      queryClient.invalidateQueries({ queryKey: ['/api/subtasks'] });
      setCalendarDialogOpen(false);
      notify({ title: "✓ Ajouté au calendrier!" });
    },
  });

  const createSubtaskMutation = useMutation({
    mutationFn: createSavedTaskSubtask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/saved-task-subtasks'] });
      setSubtaskDialogOpen(false);
      setSubtaskToEdit(null);
      notify({ title: "✓ Sous-tâche créée!" });
    },
  });

  const updateSubtaskMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<InsertSavedTaskSubtask> }) =>
      updateSavedTaskSubtask(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/saved-task-subtasks'] });
      setSubtaskDialogOpen(false);
      setSubtaskToEdit(null);
      notify({ title: "✓ Sous-tâche modifiée!" });
    },
  });

  const deleteSubtaskMutation = useMutation({
    mutationFn: deleteSavedTaskSubtask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/saved-task-subtasks'] });
      notify({ title: "✓ Sous-tâche supprimée!" });
    },
  });

  const handleCreateTask = (task: InsertSavedTask) => {
    createMutation.mutate(task);
  };

  const handleEditTask = (task: SavedTask) => {
    setTaskToEdit(task);
    setEditDialogOpen(true);
  };

  const handleUpdateTask = (id: string, data: Partial<InsertSavedTask>) => {
    updateMutation.mutate({ id, data });
  };

  const handleDeleteTask = (id: string) => {
    if (confirm("Supprimer cette tâche sauvegardée ?")) {
      deleteMutation.mutate(id);
    }
  };

  const handleAddToCalendar = (task: SavedTask) => {
    setTaskToAddToCalendar(task);
    setCalendarDialogOpen(true);
  };

  const handleAddTaskToCalendar = (event: InsertCalendarEvent) => {
    addToCalendarMutation.mutate(event);
  };

  const toggleExpanded = (taskId: string) => {
    const newExpanded = new Set(expandedTasks);
    if (newExpanded.has(taskId)) {
      newExpanded.delete(taskId);
    } else {
      newExpanded.add(taskId);
    }
    setExpandedTasks(newExpanded);
  };

  const handleCreateSubtask = (subtask: InsertSavedTaskSubtask) => {
    createSubtaskMutation.mutate(subtask);
  };

  const handleUpdateSubtask = (id: string, data: Partial<InsertSavedTaskSubtask>) => {
    updateSubtaskMutation.mutate({ id, data });
  };

  const handleEditSubtask = (subtask: SavedTaskSubtask) => {
    setSubtaskToEdit(subtask);
    setCurrentSavedTaskId(subtask.savedTaskId);
    setSubtaskDialogOpen(true);
  };

  const handleDeleteSubtask = (id: string) => {
    if (confirm("Supprimer cette sous-tâche ?")) {
      deleteSubtaskMutation.mutate(id);
    }
  };

  const handleAddSubtask = (taskId: string) => {
    setCurrentSavedTaskId(taskId);
    setSubtaskToEdit(null);
    setSubtaskDialogOpen(true);
  };

  const getTaskSubtasks = (taskId: string) => {
    return allSubtasks.filter(st => st.savedTaskId === taskId);
  };

  const groupedTasks = savedTasks.reduce((acc: any, task: SavedTask) => {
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

  const getScaleFactor = () => {
    const totalTasks = savedTasks.length;
    if (totalTasks === 0) return 1;
    if (totalTasks <= 3) return 1;
    if (totalTasks <= 6) return 0.9;
    if (totalTasks <= 10) return 0.8;
    return 0.7;
  };

  const scaleFactor = getScaleFactor();

  return (
    <div className="p-3 sm:p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-4 sm:mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold">Save Tasks</h1>
        <Button onClick={() => setCreateDialogOpen(true)} className="gap-2">
          <Plus className="h-5 w-5" />
          Save Task
        </Button>
      </div>

      {isLoading ? (
        <div className="text-center py-12">Chargement...</div>
      ) : savedTasks.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <p className="text-xl">Aucune tâche sauvegardée</p>
          <p className="mt-2">Créez votre première tâche réutilisable!</p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedTasks).map(([categoryId, tasks]: [string, any]) => {
            const category = categories.find((c: any) => c.id === categoryId);
            
            return (
              <div key={categoryId}>
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  {category ? (
                    <>
                      {category.imageUrl ? (
                        <img src={category.imageUrl} alt={category.name} className="w-6 h-6 object-contain" />
                      ) : (
                        <span className="text-xl">{category.emoji}</span>
                      )}
                      <span>{category.name}</span>
                      <span className="text-sm text-muted-foreground font-normal">
                        ({(tasks as any[]).length})
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="text-xl">📋</span>
                      <span>Sans catégorie</span>
                      <span className="text-sm text-muted-foreground font-normal">
                        ({(tasks as any[]).length})
                      </span>
                    </>
                  )}
                </h2>
                
                <div className="space-y-3">
                  {tasks.map((task: SavedTask) => {
                    const taskSubcategory = subcategories.find(s => s.id === task.subcategoryId);
                    return (
                    <Card 
                      key={task.id} 
                      className="p-3 sm:p-4 hover-elevate relative overflow-hidden" 
                      style={{ 
                        transform: `scale(${scaleFactor})`,
                        transformOrigin: 'top left'
                      }}
                    >
                      <div className="absolute left-0 top-0 bottom-0 w-1" style={{ backgroundColor: category?.color || '#ccc' }} />
                      <div className="pl-2 sm:pl-3 flex items-center gap-2 sm:gap-3">
                        {/* Contenu principal */}
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-sm sm:text-base mb-1 sm:mb-2">{task.title}</h3>
                          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                            {taskSubcategory ? (
                              <Badge variant="outline" className="gap-1 text-[10px] sm:text-xs">
                                {taskSubcategory.imageUrl ? (
                                  <img src={taskSubcategory.imageUrl} alt={taskSubcategory.name} className="w-3 h-3 sm:w-4 sm:h-4 object-contain" />
                                ) : taskSubcategory.emoji ? (
                                  <span className="text-xs sm:text-sm">{taskSubcategory.emoji}</span>
                                ) : null}
                                <span>{taskSubcategory.name}</span>
                              </Badge>
                            ) : (
                              <Badge variant="secondary" className="gap-1 text-[10px] sm:text-xs">
                                {category?.imageUrl ? (
                                  <img src={category.imageUrl} alt={category.name} className="w-3 h-3 sm:w-4 sm:h-4 object-contain" />
                                ) : (
                                  <span className="text-xs sm:text-sm">{category?.emoji}</span>
                                )}
                                <span>{category?.name || 'Sans catégorie'}</span>
                              </Badge>
                            )}
                          </div>
                          <div className="mt-2 flex items-center gap-2 flex-wrap">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleAddToCalendar(task)}
                              className="h-7 w-7 p-0"
                            >
                              <Calendar className="w-3 h-3" />
                            </Button>
                            {getTaskSubtasks(task.id).length > 0 && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => toggleExpanded(task.id)}
                                className="gap-1 h-7 text-xs"
                              >
                                {expandedTasks.has(task.id) ? (
                                  <ChevronDown className="w-3 h-3" />
                                ) : (
                                  <ChevronRight className="w-3 h-3" />
                                )}
                                {getTaskSubtasks(task.id).length} sous-tâche{getTaskSubtasks(task.id).length > 1 ? 's' : ''}
                              </Button>
                            )}
                          </div>
                        </div>

                        {/* Menu et Points à droite - alignés */}
                        <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                              >
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleAddSubtask(task.id)}>
                                <Plus className="w-4 h-4 mr-2" />
                                Sous-tâche
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleEditTask(task)}>
                                <Pencil className="w-4 h-4 mr-2" />
                                Modifier
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                onClick={() => handleDeleteTask(task.id)}
                                className="text-destructive"
                              >
                                <Trash2 className="w-4 h-4 mr-2" />
                                Supprimer
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                          {(() => {
                            const subtaskPoints = getTaskSubtasks(task.id).reduce(
                              (acc: { ticket: number; coin: number }, subtask: any) => {
                                if (subtask.pointType === 'ticket') {
                                  acc.ticket += subtask.points || 0;
                                } else if (subtask.pointType === 'coin') {
                                  acc.coin += subtask.points || 0;
                                }
                                return acc;
                              },
                              { ticket: 0, coin: 0 }
                            );
                            
                            const totalTickets = (task.pointType === 'ticket' ? task.points : 0) + subtaskPoints.ticket;
                            const totalCoins = (task.pointType === 'coin' ? task.points : 0) + subtaskPoints.coin;
                            
                            return (
                              <>
                                {totalTickets > 0 && (
                                  <div className="flex flex-col items-center gap-1">
                                    <PointLogo type="ticket" className="w-8 h-8 sm:w-10 sm:h-10 object-contain" />
                                    <span className="text-base sm:text-lg font-bold font-mono">{totalTickets}</span>
                                  </div>
                                )}
                                {totalCoins > 0 && (
                                  <div className="flex flex-col items-center gap-1">
                                    <PointLogo type="coin" className="w-8 h-8 sm:w-10 sm:h-10 object-contain" />
                                    <span className="text-base sm:text-lg font-bold font-mono">{totalCoins}</span>
                                  </div>
                                )}
                              </>
                            );
                          })()}
                        </div>
                      </div>
                      
                      {/* Sous-tâches */}
                      {expandedTasks.has(task.id) && getTaskSubtasks(task.id).length > 0 && (
                        <div className="mt-3 space-y-2">
                          {getTaskSubtasks(task.id).map((subtask) => (
                            <SavedTaskSubtaskCard
                              key={subtask.id}
                              subtask={subtask}
                              categories={categories}
                              subcategories={subcategories}
                              onEdit={handleEditSubtask}
                              onDelete={handleDeleteSubtask}
                            />
                          ))}
                        </div>
                      )}
                    </Card>
                  )})}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <CreateSavedTaskDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onCreate={handleCreateTask}
        categories={categories}
      />

      {taskToEdit && (
        <EditSavedTaskDialog
          open={editDialogOpen}
          onOpenChange={setEditDialogOpen}
          task={taskToEdit}
          onUpdate={handleUpdateTask}
          categories={categories}
        />
      )}

      {taskToAddToCalendar && (
        <AddSavedTaskToCalendarDialog
          open={calendarDialogOpen}
          onOpenChange={setCalendarDialogOpen}
          task={taskToAddToCalendar}
          onAdd={handleAddTaskToCalendar}
          categories={categories}
          subcategories={subcategories}
        />
      )}

      <CreateSavedTaskSubtaskDialog
        open={subtaskDialogOpen}
        onOpenChange={setSubtaskDialogOpen}
        onCreate={handleCreateSubtask}
        onUpdate={handleUpdateSubtask}
        categories={categories}
        savedTaskId={currentSavedTaskId}
        editSubtask={subtaskToEdit}
      />
    </div>
  );
}
