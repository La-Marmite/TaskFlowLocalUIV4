import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, MoreVertical, Pencil, Trash2, Play, Pause, RotateCcw, FileText } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PointLogo } from "@/components/PointLogo";
import { useState, useEffect, useRef } from "react";

interface SubTaskCardProps {
  id: string;
  title: string;
  category?: {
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
  pointType: "ticket" | "coin" | "none";
  points: number;
  completed?: boolean;
  timerStatus?: 'idle' | 'running' | 'paused';
  timerElapsedSeconds?: number;
  timerStartedAt?: string | null;
  onValidate?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onTimerControl?: (action: 'start' | 'pause' | 'resume' | 'reset') => void;
  onOpenNotes?: () => void;
}

export function SubTaskCard({
  title,
  category,
  subcategory,
  pointType,
  points,
  completed = false,
  timerStatus = 'idle',
  timerElapsedSeconds = 0,
  timerStartedAt,
  onValidate,
  onEdit,
  onDelete,
  onTimerControl,
  onOpenNotes,
}: SubTaskCardProps) {
  const [isHovering, setIsHovering] = useState(false);
  const [displaySeconds, setDisplaySeconds] = useState(timerElapsedSeconds);
  const intervalRef = useRef<number | null>(null);
  const categoryColor = category?.color || 'hsl(var(--muted))';

  // Format time as HH:MM:SS
  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Update timer display when running
  useEffect(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    
    if (timerStatus === 'running' && timerStartedAt) {
      const startTime = new Date(timerStartedAt).getTime();
      
      const updateDisplay = () => {
        const now = Date.now();
        const elapsedSinceStart = Math.floor((now - startTime) / 1000);
        setDisplaySeconds(prev => timerElapsedSeconds + elapsedSinceStart);
      };
      
      updateDisplay();
      intervalRef.current = window.setInterval(updateDisplay, 1000);
    } else {
      setDisplaySeconds(timerElapsedSeconds);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [timerStatus, timerElapsedSeconds, timerStartedAt]);

  const getTimerButtonColor = () => {
    if (timerStatus === 'running') return '#22c55e';
    if (timerStatus === 'paused') return '#ef4444';
    return categoryColor;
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
    <Card className="p-2 sm:p-3 hover-elevate relative overflow-hidden ml-8 sm:ml-10">
      <div className="absolute left-0 top-0 bottom-0 w-1" style={{ backgroundColor: categoryColor }} />
      <div className="pl-2 flex items-center gap-2">
        <button 
          onClick={onValidate}
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
          className="flex-shrink-0 w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 transition-colors flex items-center justify-center touch-manipulation min-w-[36px] min-h-[36px]"
          style={{ 
            borderColor: categoryColor,
            backgroundColor: completed || isHovering ? categoryColor : 'transparent',
          }}
        >
          <Check 
            className="w-4 h-4 transition-colors" 
            style={{ color: completed || isHovering ? 'white' : categoryColor }}
          />
        </button>

        <div className="flex-1 min-w-0">
          <h4 className={`font-medium text-xs sm:text-sm mb-1 ${completed ? 'line-through opacity-60' : ''}`}>{title}</h4>
          {(category || subcategory) && (
            <div className="flex items-center gap-1 flex-wrap">
              {category && (
                <Badge variant="secondary" className="gap-1 text-[9px] sm:text-[10px]">
                  {category.imageUrl ? (
                    <img src={category.imageUrl} alt={category.name} className="w-2.5 h-2.5 sm:w-3 sm:h-3 object-contain" />
                  ) : (
                    <span className="text-[10px] sm:text-xs">{category.emoji}</span>
                  )}
                  <span>{category.name}</span>
                </Badge>
              )}
              {subcategory && (
                <Badge variant="outline" className="gap-1 text-[9px] sm:text-[10px]">
                  {subcategory.imageUrl ? (
                    <img src={subcategory.imageUrl} alt={subcategory.name} className="w-2.5 h-2.5 sm:w-3 sm:h-3 object-contain" />
                  ) : subcategory.emoji ? (
                    <span className="text-[10px] sm:text-xs">{subcategory.emoji}</span>
                  ) : null}
                  <span>{subcategory.name}</span>
                </Badge>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-col xs:flex-row items-stretch xs:items-center gap-1 sm:gap-2 w-full xs:w-auto">
          {/* Timer button */}
          {onTimerControl && (
            <Button
              size="sm"
              variant="outline"
              onClick={handleTimerClick}
              className="gap-1 h-9 sm:h-10 text-xs font-mono w-full xs:w-auto min-w-[60px] px-2 min-h-[36px] touch-manipulation"
              style={{
                backgroundColor: timerStatus === 'idle' ? 'transparent' : getTimerButtonColor(),
                borderColor: timerStatus === 'idle' ? undefined : getTimerButtonColor(),
                color: timerStatus === 'idle' ? 'inherit' : 'white',
              }}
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
          {(onEdit || onDelete || onTimerControl || onOpenNotes) && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-full xs:w-9 sm:h-10 sm:w-10 min-w-[36px] min-h-[36px] touch-manipulation"
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {onOpenNotes && (
                  <DropdownMenuItem onClick={onOpenNotes}>
                    <FileText className="w-4 h-4 mr-2" />
                    Notes
                  </DropdownMenuItem>
                )}
                {onEdit && (
                  <DropdownMenuItem onClick={onEdit}>
                    <Pencil className="w-4 h-4 mr-2" />
                    Modifier
                  </DropdownMenuItem>
                )}
                {onTimerControl && timerStatus !== 'idle' && (
                  <DropdownMenuItem onClick={() => onTimerControl('reset')}>
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Réinitialiser le chronomètre
                  </DropdownMenuItem>
                )}
                {onDelete && (
                  <DropdownMenuItem onClick={onDelete} className="text-destructive">
                    <Trash2 className="w-4 h-4 mr-2" />
                    Supprimer
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {/* Points display */}
          {pointType !== 'none' && (
            <div className="flex flex-col items-center gap-0.5">
              <PointLogo type={pointType} className="w-7 h-7 sm:w-9 sm:h-9 object-contain" />
              <span className="text-sm sm:text-base font-bold font-mono">{points}</span>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
