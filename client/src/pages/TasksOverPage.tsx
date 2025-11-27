import { useState, useMemo, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getTasks, getCategories, getSubcategories, restoreTask, deleteTask, getCompletedCalendarEvents, restoreCalendarEvent, deleteCalendarEvent } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { MoreVertical, RotateCcw, Trash2, Search, Filter, ArrowUpDown, X } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { PointLogo } from "@/components/PointLogo";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

export default function TasksOverPage() {
  const [searchQuery, setSearchQuery] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('tasksOverSearchQuery') || '';
    }
    return '';
  });
  
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<string | null>(null);
  
  const [selectedCategories, setSelectedCategories] = useState<string[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('tasksOverSelectedCategories');
      if (saved) return JSON.parse(saved);
    }
    return [];
  });
  
  const [minPoints, setMinPoints] = useState<number | null>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('tasksOverMinPoints');
      if (saved) return Number(saved);
    }
    return null;
  });
  
  const [sortBy, setSortBy] = useState<"date" | "points" | "name">(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('tasksOverSortBy');
      if (saved) return saved as "date" | "points" | "name";
    }
    return 'date';
  });
  
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('tasksOverSortOrder');
      if (saved) return saved as "asc" | "desc";
    }
    return 'desc';
  });
  
  const queryClient = useQueryClient();
  const { toast } = useToast();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('tasksOverSearchQuery', searchQuery);
    }
  }, [searchQuery]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('tasksOverSelectedCategories', JSON.stringify(selectedCategories));
    }
  }, [selectedCategories]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (minPoints !== null) {
        localStorage.setItem('tasksOverMinPoints', String(minPoints));
      } else {
        localStorage.removeItem('tasksOverMinPoints');
      }
    }
  }, [minPoints]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('tasksOverSortBy', sortBy);
    }
  }, [sortBy]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('tasksOverSortOrder', sortOrder);
    }
  }, [sortOrder]);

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

  const restoreTaskMutation = useMutation({
    mutationFn: restoreTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
      queryClient.invalidateQueries({ queryKey: ['/api/tasks', 'completed'] });
      queryClient.invalidateQueries({ queryKey: ['/api/wallet/transactions'] });
      queryClient.invalidateQueries({ queryKey: ['/api/wallet/balance'] });
      queryClient.invalidateQueries({ queryKey: ['/api/xp/stats'] });
      toast({
        title: "Tâche restaurée",
        description: "La tâche a été restaurée dans votre To-Do List",
      });
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de restaurer la tâche",
        variant: "destructive",
      });
    },
  });

  const restoreEventMutation = useMutation({
    mutationFn: restoreCalendarEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/calendar-events'] });
      queryClient.invalidateQueries({ queryKey: ['/api/calendar-events/completed'] });
      queryClient.invalidateQueries({ queryKey: ['/api/wallet/transactions'] });
      queryClient.invalidateQueries({ queryKey: ['/api/wallet/balance'] });
      queryClient.invalidateQueries({ queryKey: ['/api/xp/stats'] });
      toast({
        title: "Événement restauré",
        description: "L'événement a été restauré dans votre calendrier",
      });
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de restaurer l'événement",
        variant: "destructive",
      });
    },
  });

  const deleteTaskMutation = useMutation({
    mutationFn: deleteTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
      toast({
        title: "Tâche supprimée",
        description: "La tâche a été définitivement supprimée",
      });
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
    mutationFn: deleteCalendarEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/calendar-events'] });
      toast({
        title: "Événement supprimé",
        description: "L'événement a été définitivement supprimé",
      });
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de supprimer l'événement",
        variant: "destructive",
      });
    },
  });

  const handleRestore = (id: string, type: 'task' | 'event') => {
    if (type === 'task') {
      restoreTaskMutation.mutate(id);
    } else {
      restoreEventMutation.mutate(id);
    }
  };

  const handleDeleteClick = (id: string) => {
    setTaskToDelete(id);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (taskToDelete) {
      // Check if it's a task or event based on which list it's in
      const isTask = tasks.some(t => t.id === taskToDelete);
      if (isTask) {
        deleteTaskMutation.mutate(taskToDelete);
      } else {
        deleteEventMutation.mutate(taskToDelete);
      }
      setDeleteDialogOpen(false);
      setTaskToDelete(null);
    }
  };

  // Format time as HH:MM
  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
  };

  // Create unified items list from tasks and events
  const allItems = useMemo(() => {
    const taskItems = tasks.map(task => ({
      ...task,
      type: 'task' as const,
    }));
    
    const eventItems = completedEvents.map(event => ({
      ...event,
      type: 'event' as const,
      // Normalize event structure to match task structure
      status: 'completed' as const,
    }));
    
    return [...taskItems, ...eventItems];
  }, [tasks, completedEvents]);

  // Filter and sort items (tasks + events)
  const filteredAndSortedItems = useMemo(() => {
    let result = [...allItems];
    
    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter((item) => {
        const category = categories.find(c => c.id === item.categoryId);
        const subcategory = subcategories.find(s => s.id === item.subcategoryId);
        
        return (
          item.title.toLowerCase().includes(query) ||
          category?.name?.toLowerCase().includes(query) ||
          subcategory?.name?.toLowerCase().includes(query)
        );
      });
    }
    
    // Apply category filter
    if (selectedCategories.length > 0) {
      result = result.filter((item) => item.categoryId && selectedCategories.includes(item.categoryId));
    }
    
    // Apply points filter
    if (minPoints !== null) {
      result = result.filter((item) => item.points >= minPoints);
    }
    
    // Apply sorting
    result.sort((a, b) => {
      let comparison = 0;
      
      if (sortBy === "date") {
        const dateA = a.completedAt ? new Date(a.completedAt).getTime() : 0;
        const dateB = b.completedAt ? new Date(b.completedAt).getTime() : 0;
        comparison = dateB - dateA; // Most recent first by default
      } else if (sortBy === "points") {
        comparison = b.points - a.points; // Highest first by default
      } else if (sortBy === "name") {
        comparison = a.title.localeCompare(b.title); // A-Z by default
      }
      
      return sortOrder === "asc" ? -comparison : comparison;
    });
    
    return result;
  }, [allItems, searchQuery, selectedCategories, minPoints, sortBy, sortOrder, categories, subcategories]);
  
  const toggleCategory = (categoryId: string) => {
    setSelectedCategories(prev => 
      prev.includes(categoryId) 
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };
  
  const clearAllFilters = () => {
    setSelectedCategories([]);
    setMinPoints(null);
    setSearchQuery("");
  };
  
  const hasActiveFilters = selectedCategories.length > 0 || minPoints !== null || searchQuery !== "";

  return (
    <div className="p-3 sm:p-6 max-w-7xl mx-auto">
      <div className="mb-4 sm:mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold mb-2">Tasks Done</h1>
        <p className="text-sm text-muted-foreground">
          Historique de vos tâches accomplies
        </p>
      </div>

      {/* Search & Filters Bar */}
      <div className="mb-6 space-y-3">
        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            type="text"
            placeholder="Rechercher par nom, catégorie ou sous-catégorie..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Filters & Sort Controls */}
        <div className="flex flex-wrap gap-2 items-center">
          {/* Category Filter */}
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2">
                <Filter className="w-3 h-3" />
                Catégories
                {selectedCategories.length > 0 && (
                  <Badge variant="secondary" className="ml-1 px-1.5 py-0 text-xs">
                    {selectedCategories.length}
                  </Badge>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64" align="start">
              <div className="space-y-2">
                <p className="text-sm font-medium mb-2">Filtrer par catégorie</p>
                {categories.map((category) => (
                  <div key={category.id} className="flex items-center gap-2">
                    <Checkbox
                      id={`cat-${category.id}`}
                      checked={selectedCategories.includes(category.id)}
                      onCheckedChange={() => toggleCategory(category.id)}
                    />
                    <Label
                      htmlFor={`cat-${category.id}`}
                      className="flex items-center gap-1.5 cursor-pointer flex-1"
                    >
                      {category.imageUrl ? (
                        <img
                          src={category.imageUrl}
                          alt={category.name}
                          className="w-4 h-4 object-contain"
                        />
                      ) : (
                        <span className="text-sm">{category.emoji}</span>
                      )}
                      <span className="text-sm">{category.name}</span>
                    </Label>
                  </div>
                ))}
              </div>
            </PopoverContent>
          </Popover>

          {/* Points Filter */}
          <Select value={minPoints?.toString() || "all"} onValueChange={(v) => setMinPoints(v === "all" ? null : parseInt(v))}>
            <SelectTrigger className="w-[140px] h-9">
              <SelectValue placeholder="Points min." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les points</SelectItem>
              <SelectItem value="10">+10 points</SelectItem>
              <SelectItem value="50">+50 points</SelectItem>
              <SelectItem value="100">+100 points</SelectItem>
              <SelectItem value="500">+500 points</SelectItem>
            </SelectContent>
          </Select>

          {/* Sort Options */}
          <Select value={sortBy} onValueChange={(v: any) => setSortBy(v)}>
            <SelectTrigger className="w-[130px] h-9">
              <ArrowUpDown className="w-3 h-3 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="date">Par date</SelectItem>
              <SelectItem value="points">Par points</SelectItem>
              <SelectItem value="name">Par nom</SelectItem>
            </SelectContent>
          </Select>

          {/* Sort Order Toggle */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSortOrder(prev => prev === "asc" ? "desc" : "asc")}
            className="gap-2"
          >
            {sortOrder === "desc" ? "↓" : "↑"}
            {sortOrder === "desc" ? "Desc" : "Asc"}
          </Button>

          {/* Clear Filters */}
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearAllFilters}
              className="gap-2 text-muted-foreground"
            >
              <X className="w-3 h-3" />
              Effacer
            </Button>
          )}

          {/* Results Count */}
          <span className="text-sm text-muted-foreground ml-auto">
            {filteredAndSortedItems.length} tâche{filteredAndSortedItems.length > 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* Tasks List */}
      <div className="space-y-3">
        {filteredAndSortedItems.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-muted-foreground">
              {hasActiveFilters ? "Aucune tâche trouvée avec ces filtres" : "Aucune tâche terminée"}
            </p>
          </Card>
        ) : (
          filteredAndSortedItems.map((item) => {
            const category = categories.find(c => c.id === item.categoryId);
            const subcategory = subcategories.find(s => s.id === item.subcategoryId);
            const categoryColor = category?.color || 'hsl(var(--muted))';

            return (
              <Card
                key={item.id}
                className="p-3 sm:p-4 hover-elevate relative overflow-hidden"
              >
                <div
                  className="absolute left-0 top-0 bottom-0 w-1"
                  style={{ backgroundColor: categoryColor }}
                />
                <div className="pl-2 sm:pl-3 flex items-start gap-2 sm:gap-3">
                  {/* Main Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-sm sm:text-base mb-2">
                          {item.title}
                        </h3>
                        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap mb-2">
                          <Badge variant="secondary" className="gap-1 text-[10px] sm:text-xs">
                            {category?.imageUrl ? (
                              <img
                                src={category.imageUrl}
                                alt={category.name}
                                className="w-3 h-3 sm:w-4 sm:h-4 object-contain"
                              />
                            ) : (
                              <span className="text-xs sm:text-sm">{category?.emoji}</span>
                            )}
                            <span>{category?.name}</span>
                          </Badge>
                          {subcategory && (
                            <Badge variant="outline" className="text-[10px] sm:text-xs">
                              {subcategory.name}
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          {item.timerElapsedSeconds > 0 && (
                            <div className="flex items-center gap-1">
                              <span className="font-mono">🕒</span>
                              <span>{formatTime(item.timerElapsedSeconds)}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-1">
                            <span>{item.xp} XP</span>
                          </div>
                          {item.completedAt && (
                            <div className="flex items-center gap-1">
                              <span>{format(new Date(item.completedAt), 'dd/MM/yyyy')}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* 3-Dot Menu */}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 opacity-50 hover:opacity-100 flex-shrink-0"
                          >
                            <MoreVertical className="w-3 h-3" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleRestore(item.id, item.type)}>
                            <RotateCcw className="w-3 h-3 mr-2" />
                            Restaurer
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleDeleteClick(item.id)}
                            className="text-destructive"
                          >
                            <Trash2 className="w-3 h-3 mr-2" />
                            Supprimer définitivement
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>

                  {/* Points Display */}
                  <div className="flex flex-col items-center gap-1 flex-shrink-0">
                    <PointLogo
                      type={item.pointType as "ticket" | "coin"}
                      className="w-8 h-8 sm:w-10 sm:h-10 object-contain"
                    />
                    <span className="text-base sm:text-lg font-bold font-mono">
                      {item.points}
                    </span>
                  </div>
                </div>
              </Card>
            );
          })
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer définitivement</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer cette tâche définitivement ? Cette action est irréversible.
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
    </div>
  );
}
