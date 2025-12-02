import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Check, MoreVertical, Pencil, Trash2, Play, Pause, RotateCcw, ChevronDown, ChevronRight, Plus } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PointLogo } from "@/components/PointLogo";
import { SubTaskCard } from "@/components/SubTaskCard";
import { CreateSubTaskDialog } from "@/components/CreateSubTaskDialog";
import { getSubtasks } from "@/lib/api";

interface EventCardProps {
  event: any;
  category: any;
  bgColor: string;
  scaleFactor?: number;
  showDate?: boolean;
  hasTimer?: boolean;
  isHovering: boolean;
  onHoverChange: (hovering: boolean) => void;
  onValidate: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onTimerControl?: (action: 'start' | 'pause' | 'resume' | 'reset') => void;
  onSubtaskValidate?: (subtaskId: string) => void;
  onSubtaskEdit?: (subtask: any) => void;
  onSubtaskDelete?: (subtaskId: string) => void;
  onSubtaskTimerControl?: (subtaskId: string, action: 'start' | 'pause' | 'resume' | 'reset') => void;
  onOpenSubtaskNotes?: (subtaskId: string) => void;
  timerDisplaySeconds?: number;
  formatTime: (seconds: number) => string;
  getTimerButtonColor: () => string;
  formatDate?: (date: Date) => string;
}

export function EventCard({
  event,
  category,
  bgColor,
  scaleFactor = 1,
  showDate = false,
  hasTimer = true,
  isHovering,
  onHoverChange,
  onValidate,
  onEdit,
  onDelete,
  onTimerControl,
  onSubtaskValidate,
  onSubtaskEdit,
  onSubtaskDelete,
  onSubtaskTimerControl,
  onOpenSubtaskNotes,
  timerDisplaySeconds = 0,
  formatTime,
  getTimerButtonColor,
  formatDate,
}: EventCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showCreateSubTask, setShowCreateSubTask] = useState(false);

  // Load subtasks
  const { data: subtasks = [] } = useQuery({
    queryKey: ['/api/subtasks', event.id],
    queryFn: () => getSubtasks(event.id),
  });

  // Calculate total points from subtasks
  const subtasksByType = subtasks.reduce((acc: { ticket: number; coin: number }, subtask: any) => {
    if (subtask.pointType === 'ticket') {
      acc.ticket += subtask.points || 0;
    } else if (subtask.pointType === 'coin') {
      acc.coin += subtask.points || 0;
    }
    return acc;
  }, { ticket: 0, coin: 0 });

  const totalTickets = (event.pointType === 'ticket' ? event.points : 0) + subtasksByType.ticket;
  const totalCoins = (event.pointType === 'coin' ? event.points : 0) + subtasksByType.coin;

  return (
    <div className="space-y-2">
      <Card 
        className="p-3 hover-elevate relative"
        style={{ transform: `scale(${scaleFactor})`, transformOrigin: 'top left' }}
      >
        <div className="absolute left-0 top-0 bottom-0 w-1 rounded-l-md" style={{ backgroundColor: bgColor }} />
        <div className="pl-2 flex items-center gap-2 sm:gap-3">
          {/* Chevron button for expand/collapse - only visible if subtasks exist */}
          {subtasks.length > 0 && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex-shrink-0 p-1 hover:bg-accent rounded transition-colors"
            >
              {isExpanded ? (
                <ChevronDown className="w-4 h-4 text-muted-foreground" />
              ) : (
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              )}
            </button>
          )}

          {/* Validation checkbox */}
          <button
            onClick={onValidate}
            onMouseEnter={() => onHoverChange(true)}
            onMouseLeave={() => onHoverChange(false)}
            className="flex-shrink-0 w-6 h-6 sm:w-8 sm:h-8 rounded-full border-2 transition-colors flex items-center justify-center"
            style={{
              borderColor: bgColor,
              backgroundColor: event.completed || isHovering ? bgColor : 'transparent',
            }}
            data-testid={`checkbox-task-${event.id}`}
          >
            <Check 
              className="w-3 h-3 sm:w-4 sm:h-4 transition-colors"
              style={{ color: event.completed || isHovering ? 'white' : bgColor }}
            />
          </button>
          
          <div className="flex-1 min-w-0">
            <div className={`font-medium text-sm sm:text-base mb-1 ${event.completed ? 'line-through opacity-60' : ''}`}>
              {event.title}
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {showDate && formatDate && (
                <span className="text-[10px] sm:text-xs text-muted-foreground">
                  {formatDate(new Date(event.date))} •
                </span>
              )}
              <span className="text-[10px] sm:text-xs text-muted-foreground">{event.time}</span>
              {/* Affiche catégorie + sous-catégorie s'il n'y a pas de sous-tâches */}
              {subtasks.length === 0 && (
                <>
                  {category && (
                    <Badge 
                      variant="secondary"
                      className="gap-1 text-[10px] sm:text-xs"
                    >
                      {category.imageUrl ? (
                        <img src={category.imageUrl} alt={category.name} className="w-3 h-3 object-contain" />
                      ) : (
                        <span className="text-xs">{category.emoji}</span>
                      )}
                      {category.name}
                    </Badge>
                  )}
                  {event.subcategory && (
                    <Badge variant="outline" className="text-[10px] sm:text-xs">
                      {event.subcategory}
                    </Badge>
                  )}
                </>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
            {/* Timer button - only show if hasTimer is true */}
            {hasTimer && onTimerControl && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  if (event.timerStatus === 'idle') {
                    onTimerControl('start');
                  } else if (event.timerStatus === 'running') {
                    onTimerControl('pause');
                  } else {
                    onTimerControl('resume');
                  }
                }}
                className="gap-1 h-7 text-xs font-mono min-w-[50px] px-2"
                style={{
                  backgroundColor: event.timerStatus === 'idle' ? 'transparent' : getTimerButtonColor(),
                  borderColor: event.timerStatus === 'idle' ? undefined : getTimerButtonColor(),
                  color: event.timerStatus === 'idle' ? 'inherit' : 'white',
                }}
                data-testid="button-timer"
                aria-label={event.timerStatus === 'running' ? 'Pause' : 'Play'}
              >
                {timerDisplaySeconds > 0 ? (
                  formatTime(timerDisplaySeconds)
                ) : event.timerStatus === 'running' ? (
                  <Pause className="w-3 h-3" />
                ) : (
                  <Play className="w-3 h-3" />
                )}
              </Button>
            )}
            
            {onEdit && onDelete && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setShowCreateSubTask(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Ajouter une sous-tâche
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={onEdit}>
                    <Pencil className="w-4 h-4 mr-2" />
                    Modifier
                  </DropdownMenuItem>
                  {hasTimer && onTimerControl && event.timerStatus !== 'idle' && (
                    <DropdownMenuItem onClick={() => onTimerControl('reset')}>
                      <RotateCcw className="w-4 h-4 mr-2" />
                      Réinitialiser le chronomètre
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem
                    onClick={onDelete}
                    className="text-destructive"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Supprimer
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
            
            {/* Points display */}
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
          </div>
        </div>
      </Card>

      {/* Subtasks - displayed when expanded */}
      {isExpanded && subtasks.length > 0 && (
        <div className="space-y-2 ml-4 sm:ml-6">
          {subtasks.map((subtask: any) => (
            <SubTaskCard
              key={subtask.id}
              id={subtask.id}
              title={subtask.title}
              category={category}
              subcategory={event.subcategory}
              pointType={subtask.pointType}
              points={subtask.points}
              completed={subtask.status === 'completed'}
              timerStatus={subtask.timerStatus}
              timerElapsedSeconds={subtask.timerElapsedSeconds}
              timerStartedAt={subtask.timerStartedAt}
              onValidate={onSubtaskValidate ? () => onSubtaskValidate(subtask.id) : undefined}
              onEdit={onSubtaskEdit ? () => onSubtaskEdit(subtask) : undefined}
              onDelete={onSubtaskDelete ? () => onSubtaskDelete(subtask.id) : undefined}
              onTimerControl={onSubtaskTimerControl ? (action) => onSubtaskTimerControl(subtask.id, action) : undefined}
              onOpenNotes={onOpenSubtaskNotes ? () => onOpenSubtaskNotes(subtask.id) : undefined}
            />
          ))}
        </div>
      )}

      {/* Create subtask dialog */}
      <CreateSubTaskDialog
        open={showCreateSubTask}
        onOpenChange={setShowCreateSubTask}
        parentTaskId={event.id}
      />
    </div>
  );
}
