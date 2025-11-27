import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getSavedTasks, getCategories, getSubcategories, deleteSavedTask, updateSavedTask } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, MoreVertical, Pencil, Trash2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EditSavedTaskDialog } from "@/components/EditSavedTaskDialog";
import { useState } from "react";

interface SavedTasksBlockProps {
  isFullscreen?: boolean;
  selectedCategories?: Set<string>;
  selectedSubcategories?: Set<string>;
  onTransferToCalendar?: (task: any) => void;
}

export function SavedTasksBlock({ 
  isFullscreen, 
  selectedCategories = new Set(), 
  selectedSubcategories = new Set(), 
  onTransferToCalendar 
}: SavedTasksBlockProps) {
  const queryClient = useQueryClient();
  const [editingTask, setEditingTask] = useState<any | null>(null);
  
  const { data: savedTasks = [] } = useQuery({
    queryKey: ['/api/saved-tasks'],
    queryFn: getSavedTasks,
  });

  const deleteTaskMutation = useMutation({
    mutationFn: deleteSavedTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/saved-tasks'] });
    },
  });

  const updateTaskMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => updateSavedTask(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/saved-tasks'] });
      setEditingTask(null);
    },
  });

  const handleUpdate = (id: string, data: any) => {
    updateTaskMutation.mutate({ id, data });
  };

  const { data: categories = [] } = useQuery({
    queryKey: ['/api/categories'],
    queryFn: getCategories,
  });

  const { data: subcategories = [] } = useQuery({
    queryKey: ['/api/subcategories'],
    queryFn: () => getSubcategories(),
  });

  const filteredTasks = savedTasks.filter((task: any) => {
    let mainCategoryId = task.categoryId;
    if (!mainCategoryId && task.subcategoryId) {
      const subcategory = subcategories.find((sub: any) => sub.id === task.subcategoryId);
      mainCategoryId = subcategory?.categoryId;
    }
    
    if (selectedCategories.size > 0) {
      if (!selectedCategories.has(mainCategoryId)) return false;
    }
    
    if (selectedSubcategories.size > 0) {
      if (task.subcategoryId) {
        if (!selectedSubcategories.has(task.subcategoryId)) return false;
      } else {
        const parentCategories = Array.from(selectedSubcategories).map(subId => {
          const sub = subcategories.find((s: any) => s.id === subId);
          return sub?.categoryId;
        }).filter(Boolean);
        if (!mainCategoryId || !parentCategories.includes(mainCategoryId)) return false;
      }
    }
    
    return true;
  });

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
          {(selectedCategories.size > 0 || selectedSubcategories.size > 0) ? "Aucune tâche correspondante" : "Aucune tâche enregistrée"}
        </p>
      ) : (
        Object.entries(groupedTasks).map(([categoryId, tasks]: [string, any]) => {
          const category = categories.find((c: any) => c.id === categoryId) || {
            id: 'uncategorized',
            name: 'Sans catégorie',
            emoji: '💾',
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
                <span className="text-sm text-muted-foreground font-normal">
                  ({(tasks as any[]).length})
                </span>
              </h3>
              
              <div className="space-y-2">
                {(tasks as any[]).map((task) => {
                  const taskSubcategory = subcategories.find(s => s.id === task.subcategoryId);
                  
                  return (
                    <Card 
                      key={task.id} 
                      className="p-3 hover-elevate relative overflow-hidden"
                    >
                      <div className="absolute left-0 top-0 bottom-0 w-1" style={{ backgroundColor: category.color || '#ccc' }} />
                      <div className="pl-3 flex items-start gap-3">
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-sm mb-2">{task.title}</h4>
                          <div className="flex items-center gap-2 flex-wrap">
                            {taskSubcategory && (
                              <Badge variant="outline" className="gap-1 text-xs">
                                {taskSubcategory.imageUrl ? (
                                  <img src={taskSubcategory.imageUrl} alt={taskSubcategory.name} className="w-3 h-3 object-contain" />
                                ) : taskSubcategory.emoji ? (
                                  <span className="text-xs">{taskSubcategory.emoji}</span>
                                ) : null}
                                <span>{taskSubcategory.name}</span>
                              </Badge>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          {onTransferToCalendar && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 opacity-50 hover:opacity-100"
                              onClick={() => onTransferToCalendar(task)}
                            >
                              <Calendar className="w-4 h-4 text-black dark:text-white" />
                            </Button>
                          )}
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 opacity-50 hover:opacity-100"
                              >
                                <MoreVertical className="w-4 h-4 text-black dark:text-white" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => setEditingTask(task)}>
                                <Pencil className="w-3 h-3 mr-2" />
                                Modifier
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                onClick={() => deleteTaskMutation.mutate(task.id)}
                                className="text-destructive"
                              >
                                <Trash2 className="w-3 h-3 mr-2" />
                                Supprimer
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>
          );
        })
      )}
      
      {editingTask && (
        <EditSavedTaskDialog
          task={editingTask}
          open={!!editingTask}
          onOpenChange={(open) => !open && setEditingTask(null)}
          onUpdate={handleUpdate}
          categories={categories}
        />
      )}
    </div>
  );
}
