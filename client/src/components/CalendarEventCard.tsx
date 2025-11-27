import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, MoreVertical, Pencil, Trash2, Play, Pause, RotateCcw, ChevronRight, ChevronDown, Plus } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { format } from "date-fns";
import { PointLogo } from "@/components/PointLogo";
import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { getSubtasks } from "@/lib/api";
import { SubTaskCard } from "@/components/SubTaskCard";
import { CreateSubTaskDialog } from "@/components/CreateSubTaskDialog";

interface CalendarEventCardProps {
  id: string;
  title: string;
  date: Date;
  time: string;
  category: {
    name: string;
    emoji: string;
    color: string;
    imageUrl?: string | null;
  };
  subcategory?: string;
  pointType: "ticket" | "coin";
  points: number;
  completed?: boolean;
  timerStatus?: 'idle' | 'running' | 'paused';
  timerElapsedSeconds?: number;
  timerStartedAt?: string | null;
  hasSubtasks?: boolean;
  parentTaskId?: string | null;
  onToggleComplete?: (completed: boolean) => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onTimerControl?: (action: 'start' | 'pause' | 'resume' | 'reset') => void;
}

export function CalendarEventCard({
  id,
  title,
  date,
  time,
  category,
  subcategory,
  pointType,
  points,
  completed = false,
  timerStatus = 'idle',
  timerElapsedSeconds = 0,
  timerStartedAt,
  hasSubtasks = false,
  parentTaskId = null,
  onToggleComplete,
  onEdit,
  onDelete,
  onTimerControl,
}: CalendarEventCardProps) {
  const [displaySeconds, setDisplaySeconds] = useState(timerElapsedSeconds);
  const [isExpanded, setIsExpanded] = useState(false);
  const [showCreateSubTask, setShowCreateSubTask] = useState(false);
  const [isTimerHovering, setIsTimerHovering] = useState(false);
  const intervalRef = useRef<number | null>(null);
  const categoryColor = category.color || 'hsl(var(--muted))';

  // Fetch subtasks (always load for top-level events, even when collapsed, for accurate totals)
  const { data: subtasksData } = useQuery({
    queryKey: ["subtasks", id],
    queryFn: () => getSubtasks(id),
    enabled: parentTaskId === null || parentTaskId === undefined,
  });

  const subtasks = subtasksData || [];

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
    if (timerStatus === 'running' && timerStartedAt) {
      const startTime = new Date(timerStartedAt).getTime();
      
      intervalRef.current = window.setInterval(() => {
        const now = Date.now();
        const elapsedSinceStart = Math.floor((now - startTime) / 1000);
        setDisplaySeconds(timerElapsedSeconds + elapsedSinceStart);
      }, 1000);

      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      };
    } else {
      setDisplaySeconds(timerElapsedSeconds);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }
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

  return (
    <>
    <Card className="p-4 hover-elevate relative">
      <div className="absolute left-0 top-0 bottom-0 w-1 rounded-l-md" style={{ backgroundColor: category.color }} />
      <div className="pl-3">
        <div className="flex items-start gap-3">
          {/* Bouton chronomètre */}
          {onTimerControl && (
            <div className="flex flex-col items-center gap-1 flex-shrink-0 mt-0.5">
              <button
                onClick={handleTimerClick}
                onMouseEnter={() => setIsTimerHovering(true)}
                onMouseLeave={() => setIsTimerHovering(false)}
                className="w-6 h-6 sm:w-8 sm:h-8 rounded-full border-2 transition-all flex items-center justify-center"
                style={{
                  borderColor: timerStatus === 'idle' && !isTimerHovering ? 'hsl(var(--border))' : (isTimerHovering ? categoryColor : getTimerButtonColor()),
                  backgroundColor: timerStatus === 'idle' && !isTimerHovering ? 'transparent' : (isTimerHovering ? categoryColor : getTimerButtonColor()),
                }}
                data-testid="button-timer"
                aria-label={timerStatus === 'running' ? 'Pause' : 'Play'}
              >
                {timerStatus === 'running' ? (
                  <Pause className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                ) : (
                  <Play className={`w-3 h-3 sm:w-4 sm:h-4 ${timerStatus === 'idle' && !isTimerHovering ? 'text-muted-foreground' : 'text-white'}`} />
                )}
              </button>
              {displaySeconds > 0 && (
                <span className="text-[8px] sm:text-[10px] font-mono font-semibold whitespace-nowrap">
                  {formatTime(displaySeconds)}
                </span>
              )}
            </div>
          )}

          {/* Bouton chevron pour expand/collapse - seulement si la tâche a des sous-tâches */}
          {subtasks.length > 0 && !parentTaskId && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex-shrink-0 p-1 hover:bg-muted rounded transition-colors"
              aria-label={isExpanded ? "Réduire" : "Développer"}
            >
              {isExpanded ? (
                <ChevronDown className="w-4 h-4 text-muted-foreground" />
              ) : (
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              )}
            </button>
          )}

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <h3 className={`font-medium text-base mb-2 ${completed ? "line-through text-muted-foreground" : ""}`} data-testid="text-event-title">
                  {title}
                </h3>
                <div className="flex items-center gap-2 mb-2 text-sm text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  <span>{format(date, "MMM d, yyyy")} at {time}</span>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant="secondary" className="gap-1">
                    {category.imageUrl ? (
                      <img src={category.imageUrl} alt={category.name} className="w-4 h-4 object-contain" />
                    ) : (
                      <span>{category.emoji}</span>
                    )}
                    <span className="text-xs">{category.name}</span>
                  </Badge>
                  {subcategory && (
                    <Badge variant="outline" className="text-xs">
                      {subcategory}
                    </Badge>
                  )}
                </div>
              </div>

              {/* Points à droite - affiche séparément tickets et coins */}
              <div className="flex gap-3 items-center flex-shrink-0 mr-2">
                {totalTickets > 0 && (
                  <div className="flex flex-col items-center justify-center gap-1">
                    <PointLogo type="ticket" className="w-6 h-6 sm:w-8 sm:h-8 object-contain" />
                    <span className="text-sm sm:text-base font-bold font-mono">{totalTickets}</span>
                  </div>
                )}
                {totalCoins > 0 && (
                  <div className="flex flex-col items-center justify-center gap-1">
                    <PointLogo type="coin" className="w-6 h-6 sm:w-8 sm:h-8 object-contain" />
                    <span className="text-sm sm:text-base font-bold font-mono">{totalCoins}</span>
                  </div>
                )}
              </div>
              
              {/* Menu dropdown */}
              {(onEdit || onDelete || onTimerControl) && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 opacity-50 hover:opacity-100 flex-shrink-0"
                      data-testid="button-event-menu"
                    >
                      <MoreVertical className="w-3 h-3" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {onEdit && (
                      <DropdownMenuItem onClick={onEdit} data-testid="menu-edit-event">
                        <Pencil className="w-3 h-3 mr-2" />
                        Modifier
                      </DropdownMenuItem>
                    )}
                    {onTimerControl && timerStatus !== 'idle' && (
                      <DropdownMenuItem 
                        onClick={() => onTimerControl('reset')}
                        data-testid="menu-reset-timer"
                      >
                        <RotateCcw className="w-3 h-3 mr-2" />
                        Réinitialiser le chronomètre
                      </DropdownMenuItem>
                    )}
                    {onDelete && (
                      <DropdownMenuItem 
                        onClick={onDelete} 
                        className="text-destructive"
                        data-testid="menu-delete-event"
                      >
                        <Trash2 className="w-3 h-3 mr-2" />
                        Supprimer
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </div>
        </div>
      </div>
    </Card>

    {/* Subtasks - affichés quand expanded */}
    {isExpanded && !parentTaskId && subtasks.length > 0 && (
      <div className="ml-8 mt-2 space-y-2">
        {subtasks.map((subtask: any) => (
          <SubTaskCard
            key={subtask.id}
            id={subtask.id}
            title={subtask.title}
            category={{
              name: category.name,
              emoji: category.emoji,
              color: category.color,
              imageUrl: category.imageUrl,
            }}
            subcategory={subtask.subcategory}
            pointType={subtask.pointType}
            points={subtask.points}
            completed={subtask.status === 'completed'}
            timerStatus={subtask.timerStatus}
            timerElapsedSeconds={subtask.timerElapsedSeconds}
            timerStartedAt={subtask.timerStartedAt}
          />
        ))}
      </div>
    )}

    {/* Dialog pour créer une sous-tâche */}
    <CreateSubTaskDialog
      open={showCreateSubTask}
      onOpenChange={setShowCreateSubTask}
      parentTaskId={id}
    />
    </>
  );
}
