import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getTasks, getCompletedCalendarEvents, getCategories, getSubcategories, getMedicationTypes, deleteTask, restoreTask, deleteCalendarEvent, restoreCalendarEvent } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { format } from "date-fns";
import { useMemo, useState } from "react";
import { MoreVertical, RotateCcw, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { usePointLogos } from "@/hooks/use-point-logos";

interface TasksOverBlockProps {
  isFullscreen?: boolean;
  eventTypeFilter?: "all" | "task" | "prise";
  pointTypeFilter?: "all" | "coin" | "ticket";
  categoryFilter?: string | null;
  subcategoryFilter?: string | null;
  medicationTypeFilter?: string | null;
}

export function TasksOverBlock({ 
  isFullscreen, 
  eventTypeFilter = "all",
  pointTypeFilter = "all", 
  categoryFilter = null, 
  subcategoryFilter = null,
  medicationTypeFilter = null,
}: TasksOverBlockProps) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<any>(null);

  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { ticketLogo, coinLogo } = usePointLogos();

  const { data: tasks = [] } = useQuery({
    queryKey: ['/api/tasks', 'completed'],
    queryFn: () => getTasks('completed'),
  });

  const { data: completedEvents = [] } = useQuery({
    queryKey: ['/api/calendar-events/completed'],
    queryFn: getCompletedCalendarEvents,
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

  const restoreTaskMutation = useMutation({
    mutationFn: (id: string) => restoreTask(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
      queryClient.invalidateQueries({ queryKey: ['/api/tasks', 'completed'] });
      queryClient.invalidateQueries({ queryKey: ['/api/wallet/balance'] });
      queryClient.invalidateQueries({ queryKey: ['/api/xp/stats'] });
      toast({
        title: "Tâche réintégrée",
        description: "Les points ont été annulés",
      });
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de réintégrer la tâche",
        variant: "destructive",
      });
    },
  });

  const restoreEventMutation = useMutation({
    mutationFn: (id: string) => restoreCalendarEvent(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/calendar-events'] });
      queryClient.invalidateQueries({ queryKey: ['/api/calendar-events/completed'] });
      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
      queryClient.invalidateQueries({ queryKey: ['/api/tasks', 'completed'] });
      queryClient.invalidateQueries({ queryKey: ['/api/wallet/balance'] });
      queryClient.invalidateQueries({ queryKey: ['/api/xp/stats'] });
      toast({
        title: "Événement réintégré",
        description: "Les points ont été annulés",
      });
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de réintégrer l'événement",
        variant: "destructive",
      });
    },
  });

  const deleteTaskMutation = useMutation({
    mutationFn: (id: string) => deleteTask(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
      queryClient.invalidateQueries({ queryKey: ['/api/tasks', 'completed'] });
      toast({
        title: "Tâche supprimée",
        description: "La tâche a été supprimée définitivement",
      });
      setDeleteDialogOpen(false);
      setItemToDelete(null);
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de supprimer la tâche",
        variant: "destructive",
      });
    },
  });

  const deleteEventMutation = useMutation({
    mutationFn: (id: string) => deleteCalendarEvent(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/calendar-events'] });
      queryClient.invalidateQueries({ queryKey: ['/api/calendar-events/completed'] });
      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
      queryClient.invalidateQueries({ queryKey: ['/api/tasks', 'completed'] });
      toast({
        title: "Événement supprimé",
        description: "L'événement a été supprimé définitivement",
      });
      setDeleteDialogOpen(false);
      setItemToDelete(null);
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de supprimer l'événement",
        variant: "destructive",
      });
    },
  });

  const allItems = useMemo(() => {
    const taskItems = tasks.map(task => ({
      ...task,
      type: 'task' as const,
      isPrise: false,
    }));
    
    const eventItems = completedEvents.map(event => ({
      ...event,
      type: 'event' as const,
      status: 'completed' as const,
      isPrise: event.eventType === 'prise',
    }));
    
    let combined = [...taskItems, ...eventItems];
    
    if (eventTypeFilter !== "all") {
      if (eventTypeFilter === "task") {
        combined = combined.filter(item => !item.isPrise);
      } else if (eventTypeFilter === "prise") {
        combined = combined.filter(item => item.isPrise);
      }
    }
    
    if (pointTypeFilter !== "all") {
      combined = combined.filter(item => item.pointType === pointTypeFilter);
    }
    
    if (categoryFilter) {
      combined = combined.filter(item => {
        if (item.isPrise) return false;
        if (item.categoryId === categoryFilter) return true;
        if (item.subcategoryId) {
          const subcategory = subcategories.find((s: any) => s.id === item.subcategoryId);
          return subcategory?.categoryId === categoryFilter;
        }
        return false;
      });
    }
    
    if (subcategoryFilter) {
      combined = combined.filter(item => {
        if (item.isPrise) return false;
        return item.subcategoryId === subcategoryFilter;
      });
    }
    
    if (medicationTypeFilter) {
      combined = combined.filter(item => {
        if (!item.isPrise) return false;
        return (item as any).medicationTypeId === medicationTypeFilter;
      });
    }
    
    return combined.sort((a, b) => {
      const dateA = a.completedAt ? new Date(a.completedAt).getTime() : 0;
      const dateB = b.completedAt ? new Date(b.completedAt).getTime() : 0;
      return dateB - dateA;
    });
  }, [tasks, completedEvents, eventTypeFilter, pointTypeFilter, categoryFilter, subcategoryFilter, medicationTypeFilter, subcategories]);

  const handleRestore = (item: any) => {
    if (item.type === 'task') {
      restoreTaskMutation.mutate(item.id);
    } else {
      restoreEventMutation.mutate(item.id);
    }
  };

  const handleDeleteClick = (item: any) => {
    setItemToDelete(item);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (!itemToDelete) return;
    
    if (itemToDelete.type === 'task') {
      deleteTaskMutation.mutate(itemToDelete.id);
    } else {
      deleteEventMutation.mutate(itemToDelete.id);
    }
  };

  return (
    <>
      <div className={`p-2 sm:p-4 space-y-2 sm:space-y-3 ${isFullscreen ? 'h-full overflow-auto' : ''}`}>
        {allItems.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">Aucune tâche terminée</p>
        ) : (
          allItems.map((item) => {
            const category = categories.find(c => c.id === item.categoryId);
            const subcategory = subcategories.find(s => s.id === item.subcategoryId);
            const medicationType = item.isPrise ? medicationTypes.find((mt: any) => mt.id === (item as any).medicationTypeId) : null;
            const categoryColor = item.isPrise 
              ? (medicationType?.color || '#8b5cf6') 
              : (category?.color || 'hsl(var(--muted))');
            const pointLogo = item.pointType === 'ticket' ? ticketLogo : coinLogo;

            return (
              <Card
                key={item.id}
                className="p-3 hover-elevate relative overflow-hidden"
              >
                <div
                  className="absolute left-0 top-0 bottom-0 w-1"
                  style={{ backgroundColor: categoryColor }}
                />
                <div className="pl-3 flex items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-sm mb-2">{item.title}</h3>
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                      {item.isPrise ? (
                        <Badge variant="secondary" className="gap-1 text-xs bg-purple-500/20 text-purple-300 border-purple-500/30">
                          {medicationType?.imageUrl ? (
                            <img src={medicationType.imageUrl} alt={medicationType.name} className="w-3 h-3 object-contain" />
                          ) : (
                            <span className="text-xs">💊</span>
                          )}
                          <span>{medicationType?.name || 'Prise'}</span>
                        </Badge>
                      ) : (
                        <>
                          <Badge variant="secondary" className="gap-1 text-xs">
                            {category?.imageUrl ? (
                              <img src={category.imageUrl} alt={category.name} className="w-3 h-3 object-contain" />
                            ) : (
                              <span className="text-xs">{category?.emoji}</span>
                            )}
                            <span>{category?.name}</span>
                          </Badge>
                          {subcategory && (
                            <Badge variant="outline" className="text-xs">
                              {subcategory.name}
                            </Badge>
                          )}
                        </>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      {item.xp && <span>{item.xp} XP</span>}
                      {item.completedAt && (
                        <span>{format(new Date(item.completedAt), 'dd/MM/yyyy')}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-right flex items-center gap-1">
                      {pointLogo.imageUrl ? (
                        <img src={pointLogo.imageUrl} alt={item.pointType} className="w-4 h-4 object-contain" />
                      ) : (
                        <span className="text-sm">{pointLogo.emoji}</span>
                      )}
                      <span className="text-sm font-bold font-mono">{item.points}</span>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => handleRestore(item)}
                          className="gap-2 cursor-pointer"
                        >
                          <RotateCcw className="h-4 w-4" />
                          <span>Réintégrer</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleDeleteClick(item)}
                          className="gap-2 cursor-pointer text-destructive focus:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                          <span>Supprimer définitivement</span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </Card>
            );
          })
        )}
      </div>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer définitivement ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. {itemToDelete?.type === 'task' ? 'La tâche' : 'L\'événement'} sera supprimé définitivement de l'historique.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
