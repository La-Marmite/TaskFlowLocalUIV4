import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Check, MoreVertical, Pencil, Trash2, Play, Pause, RotateCcw, ChevronDown, ChevronRight, Plus } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PointLogo } from "@/components/PointLogo";
import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getSubtasks, validateSubtask, controlSubtaskTimer, deleteSubtask } from "@/lib/api";
import { SubTaskCard } from "@/components/SubTaskCard";
import { CreateSubTaskDialog } from "@/components/CreateSubTaskDialog";
import { useSound } from "@/hooks/use-sound";

interface TaskCardProps {
  id: string;
  title: string;
  category: {
    name: string;
    emoji: string;
    color: string;
    imageUrl?: string | null;
  };
  subcategory?: {
    name: string;
    emoji?: string;
    imageUrl?: string | null;
  };
  pointType: "ticket" | "coin";
  points: number;
  completed?: boolean;
  hasTimer?: boolean;
  timerStatus?: 'idle' | 'running' | 'paused';
  timerElapsedSeconds?: number;
  timerStartedAt?: string | null;
  onValidate?: () => void;
  onAddToCalendar?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onTimerControl?: (action: 'start' | 'pause' | 'resume' | 'reset') => void;
}

export function TaskCard({
  id,
  title,
  category,
  subcategory,
  pointType,
  points,
  completed = false,
  hasTimer = true,
  timerStatus = 'idle',
  timerElapsedSeconds = 0,
  timerStartedAt,
  onValidate,
  onAddToCalendar,
  onEdit,
  onDelete,
  onTimerControl,
}: TaskCardProps) {
  const [isHovering, setIsHovering] = useState(false);
  const [displaySeconds, setDisplaySeconds] = useState(timerElapsedSeconds);
  const [isExpanded, setIsExpanded] = useState(false);
  const [showCreateSubTask, setShowCreateSubTask] = useState(false);
  const intervalRef = useRef<number | null>(null);
  const categoryColor = category.color || 'hsl(var(--muted))';
  const queryClient = useQueryClient();
  const { playSound } = useSound();

  // Load subtasks (always load for accurate totals, even when collapsed)
  const { data: subtasks = [] } = useQuery({
    queryKey: ['/api/subtasks', id],
    queryFn: () => getSubtasks(id),
  });

  // Calculate total points from subtasks by type
  const subtasksByType = subtasks.reduce((acc: { ticket: number; coin: number }, subtask: any) => {
    if (subtask.pointType === 'ticket') {
      acc.ticket += subtask.points || 0;
    } else if (subtask.pointType === 'coin') {
      acc.coin += subtask.points || 0;
    }
    return acc;
  }, { ticket: 0, coin: 0 });

  const totalTickets = (pointType === 'ticket' ? points : 0) + subtasksByType.ticket;
  const totalCoins = (pointType === 'coin' ? points : 0) + subtasksByType.coin;

  // Format time as HH:MM:SS
  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Update timer display when running
  useEffect(() => {
    // Clear any existing interval first
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    
    if (timerStatus === 'running' && timerStartedAt) {
      const startTime = new Date(timerStartedAt).getTime();
      
      // Update immediately
      const updateDisplay = () => {
        const now = Date.now();
        const elapsedSinceStart = Math.floor((now - startTime) / 1000);
        setDisplaySeconds(prev => timerElapsedSeconds + elapsedSinceStart);
      };
      
      updateDisplay(); // Initial update
      intervalRef.current = window.setInterval(updateDisplay, 1000);
    } else {
      // Not running - show stored elapsed time
      setDisplaySeconds(timerElapsedSeconds);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [timerStatus, timerElapsedSeconds, timerStartedAt]);

  // Determine timer button color based on state
  const getTimerButtonColor = () => {
    if (timerStatus === 'running') return '#22c55e'; // green
    if (timerStatus === 'paused') return '#ef4444'; // red
    return categoryColor; // neutral (category color)
  };

  const handleTimerClick = () => {
    if (!onTimerControl) return;
    
    if (timerStatus === 'idle') {
      onTimerControl('start');
    } else if (timerStatus === 'running') {
      onTimerControl('pause');
    } else if (timerStatus === 'paused') {
      onTimerControl('resume');
    }
  };

  // Mutations pour les subtasks
  const validateSubtaskMutation = useMutation({
    mutationFn: validateSubtask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/subtasks'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
      queryClient.invalidateQueries({ queryKey: ['xp'] });
      playSound('task_validation');
    },
  });

  const controlSubtaskTimerMutation = useMutation({
    mutationFn: ({ subtaskId, action }: { subtaskId: string; action: 'start' | 'pause' | 'resume' | 'reset' }) =>
      controlSubtaskTimer(subtaskId, action),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/subtasks'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  const deleteSubtaskMutation = useMutation({
    mutationFn: deleteSubtask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/subtasks'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
    },
  });

  return (
    <div className="space-y-2">
      <Card className="p-3 sm:p-4 hover-elevate relative overflow-hidden">
        <div className="absolute left-0 top-0 bottom-0 w-1" style={{ backgroundColor: category.color }} />
        <div className="pl-2 sm:pl-3">
          {/* Ligne principale avec validation + titre + actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Bouton chevron pour expand/collapse - visible uniquement si des subtasks existent */}
            {subtasks.length > 0 && (
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="flex-shrink-0 p-1 hover:bg-accent rounded transition-colors touch-manipulation min-w-[36px] min-h-[36px] flex items-center justify-center"
              >
                {isExpanded ? (
                  <ChevronDown className="w-4 h-4 text-muted-foreground" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                )}
              </button>
            )}

            {/* Rond cliquable pour validation */}
            <button 
              onClick={onValidate}
              onMouseEnter={() => setIsHovering(true)}
              onMouseLeave={() => setIsHovering(false)}
              className="flex-shrink-0 w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 transition-colors flex items-center justify-center touch-manipulation min-w-[36px] min-h-[36px]"
              style={{ 
                borderColor: categoryColor,
                backgroundColor: completed || isHovering ? categoryColor : 'transparent',
              }}
              data-testid="button-validate"
              aria-label="Valider la tâche"
            >
              <Check 
                className="w-4 h-4 transition-colors" 
                style={{ color: completed || isHovering ? 'white' : categoryColor }}
              />
            </button>

            {/* Contenu principal - Titre et sous-catégorie empilés */}
            <div className="flex-1 min-w-0">
              <div className={`font-medium text-sm sm:text-base ${completed ? 'line-through opacity-60' : ''}`} data-testid="text-task-title">{title}</div>
              {/* Affiche toujours la sous-catégorie si elle existe, sinon la catégorie principale */}
              <div className="flex items-center gap-1.5 flex-wrap mt-1">
                {subcategory ? (
                  <Badge variant="outline" className="gap-1 text-[10px] sm:text-xs">
                    {subcategory.imageUrl ? (
                      <img src={subcategory.imageUrl} alt={subcategory.name} className="w-3 h-3 sm:w-4 sm:h-4 object-contain" />
                    ) : subcategory.emoji ? (
                      <span className="text-xs sm:text-sm">{subcategory.emoji}</span>
                    ) : null}
                    <span>{subcategory.name}</span>
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="gap-1 text-[10px] sm:text-xs">
                    {category.imageUrl ? (
                      <img src={category.imageUrl} alt={category.name} className="w-3 h-3 sm:w-4 sm:h-4 object-contain" />
                    ) : (
                      <span className="text-xs sm:text-sm">{category.emoji}</span>
                    )}
                    <span>{category.name}</span>
                  </Badge>
                )}
              </div>
            </div>

            {/* Actions à droite - calendrier + timer + menu + points */}
            <div className="flex flex-col xs:flex-row items-stretch xs:items-center gap-1 sm:gap-2 w-full xs:w-auto">
              {/* Add to Calendar - icon only */}
              {onAddToCalendar && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={onAddToCalendar}
                  className="h-8 w-full xs:w-8 sm:h-9 sm:w-9 p-0 min-w-[36px] min-h-[36px] touch-manipulation"
                  data-testid="button-add-to-calendar"
                  aria-label="Add to Calendar"
                >
                  <Calendar className="w-4 h-4" />
                </Button>
              )}

              {/* Timer button - only show if hasTimer is true */}
              {hasTimer && onTimerControl && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleTimerClick}
                  className="gap-1 h-8 sm:h-9 text-xs font-mono w-full xs:w-auto min-w-[60px] px-2 min-h-[36px] touch-manipulation"
                  style={{
                    backgroundColor: timerStatus === 'idle' ? 'transparent' : getTimerButtonColor(),
                    borderColor: timerStatus === 'idle' ? undefined : getTimerButtonColor(),
                    color: timerStatus === 'idle' ? 'inherit' : 'white',
                  }}
                  data-testid="button-timer"
                  aria-label={timerStatus === 'running' ? 'Pause' : 'Play'}
                >
                  {displaySeconds > 0 ? (
                    formatTime(displaySeconds)
                  ) : timerStatus === 'running' ? (
                    <Pause className="w-3 h-3 sm:w-4 sm:h-4" />
                  ) : (
                    <Play className="w-3 h-3 sm:w-4 sm:h-4" />
                  )}
                </Button>
              )}

              {/* Menu dropdown */}
              {(onEdit || onDelete || (hasTimer && onTimerControl)) && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-full xs:w-8 sm:h-9 sm:w-9 min-w-[36px] min-h-[36px] touch-manipulation"
                      data-testid="button-task-menu"
                    >
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => setShowCreateSubTask(true)} data-testid="menu-add-subtask">
                      <Plus className="w-4 h-4 mr-2" />
                      Ajouter une sous-tâche
                    </DropdownMenuItem>
                    {onEdit && (
                      <DropdownMenuItem onClick={onEdit} data-testid="menu-edit-task">
                        <Pencil className="w-4 h-4 mr-2" />
                        Modifier
                      </DropdownMenuItem>
                    )}
                    {hasTimer && onTimerControl && timerStatus !== 'idle' && (
                      <DropdownMenuItem 
                        onClick={() => onTimerControl('reset')}
                        data-testid="menu-reset-timer"
                      >
                        <RotateCcw className="w-4 h-4 mr-2" />
                        Réinitialiser le chronomètre
                      </DropdownMenuItem>
                    )}
                    {onDelete && (
                      <DropdownMenuItem 
                        onClick={onDelete} 
                        className="text-destructive"
                        data-testid="menu-delete-task"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Supprimer
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}

              {/* Points badge - sur la même ligne à droite */}
              {(totalTickets > 0 || totalCoins > 0) && (
                <div className="flex items-center gap-2 w-full xs:w-auto justify-center xs:justify-start">
                  {totalTickets > 0 && (
                    <div className="flex flex-col items-center gap-0.5">
                      <PointLogo type="ticket" className="w-8 h-8 sm:w-9 sm:h-9 object-contain" />
                      <span className="text-xs sm:text-sm font-bold font-mono">{totalTickets}</span>
                    </div>
                  )}
                  {totalCoins > 0 && (
                    <div className="flex flex-col items-center gap-0.5">
                      <PointLogo type="coin" className="w-8 h-8 sm:w-9 sm:h-9 object-contain" />
                      <span className="text-xs sm:text-sm font-bold font-mono">{totalCoins}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </Card>

    {/* Subtasks - affichés quand expanded */}
    {isExpanded && subtasks.length > 0 && (
      <div className="space-y-2">
        {subtasks.map((subtask: any) => (
          <SubTaskCard
            key={subtask.id}
            id={subtask.id}
            title={subtask.title}
            category={category}
            subcategory={subcategory}
            pointType={subtask.pointType}
            points={subtask.points}
            completed={subtask.status === 'completed'}
            timerStatus={subtask.timerStatus}
            timerElapsedSeconds={subtask.timerElapsedSeconds}
            timerStartedAt={subtask.timerStartedAt}
            onValidate={() => validateSubtaskMutation.mutate(subtask.id)}
            onTimerControl={(action) => controlSubtaskTimerMutation.mutate({ subtaskId: subtask.id, action })}
            onDelete={() => deleteSubtaskMutation.mutate(subtask.id)}
            onEdit={undefined}
            onOpenNotes={undefined}
          />
        ))}
      </div>
    )}

    <CreateSubTaskDialog
      open={showCreateSubTask}
      onOpenChange={setShowCreateSubTask}
      parentTaskId={id}
    />
  </div>
  );
}
