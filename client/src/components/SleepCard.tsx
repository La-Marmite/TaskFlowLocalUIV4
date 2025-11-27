import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MoreVertical, Pencil, Trash2, Moon, Clock } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteSleepSession } from "@/lib/api";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";

interface SleepCardProps {
  session: {
    id: string;
    sleepDate: string;
    startTime: string;
    endTime: string;
    sleepQuality: number;
    wakeQuality: number;
    dayEnergy: number;
    timeToFallAsleep?: number | null;
    timeToWakeUp?: number | null;
    drowsinessLevel?: number | null;
    notes?: string | null;
  };
  onEdit: () => void;
  scaleFactor?: number;
}

export function SleepCard({ session, onEdit, scaleFactor = 1 }: SleepCardProps) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const deleteMutation = useMutation({
    mutationFn: () => deleteSleepSession(session.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sleep-sessions"] });
      toast({
        title: "Session supprimée",
        description: "La session de sommeil a été supprimée avec succès.",
      });
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de supprimer la session de sommeil.",
        variant: "destructive",
      });
    },
  });

  const sleepDate = new Date(session.sleepDate);
  const dateStr = format(sleepDate, "dd/MM/yyyy");
  const dayAbbr = format(sleepDate, "EEE").toUpperCase();

  const avgQuality = Math.round((session.sleepQuality + session.wakeQuality + session.dayEnergy) / 3);

  const calculateDuration = () => {
    const [startHour, startMin] = session.startTime.split(':').map(Number);
    const [endHour, endMin] = session.endTime.split(':').map(Number);
    let hours = endHour - startHour;
    let minutes = endMin - startMin;
    
    if (minutes < 0) {
      hours -= 1;
      minutes += 60;
    }
    
    if (hours < 0) {
      hours += 24;
    }
    
    return hours + minutes / 60;
  };

  const duration = calculateDuration().toFixed(1); // Keep decimal for duration

  const getDayColor = (dayAbbr: string): string => {
    const colors: Record<string, string> = {
      'MON': '#ef4444',
      'TUE': '#f97316',
      'WED': '#eab308',
      'THU': '#22c55e',
      'FRI': '#06b6d4',
      'SAT': '#3b82f6',
      'SUN': '#a855f7',
    };
    return colors[dayAbbr] || '#6b7280';
  };

  const formatTimeRange = () => {
    const formatTime = (time: string) => {
      const [hours, minutes] = time.split(':');
      return `${hours}h${minutes !== '00' ? minutes : ''}`;
    };
    return `${formatTime(session.startTime)} - ${formatTime(session.endTime)}`;
  };

  return (
    <Card className="p-3 sm:p-4 hover:shadow-md transition-shadow" style={{ transform: `scale(${scaleFactor})`, transformOrigin: 'top left' }}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2 sm:gap-3 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: getDayColor(dayAbbr) }}>
            <span className="font-bold text-xs sm:text-sm text-white">
              {dayAbbr}
            </span>
          </div>
          
          <div className="flex-1 space-y-2 min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
              <Badge variant="outline" className="font-semibold text-xs sm:text-sm">
                {dateStr}
              </Badge>
              <Badge variant="outline" className="text-xs sm:text-sm">
                {formatTimeRange()}
              </Badge>
              <Badge variant="outline" className="text-xs sm:text-sm">
                {duration}h
              </Badge>
            </div>
            
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 sm:gap-4 text-xs sm:text-sm">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="text-muted-foreground whitespace-nowrap">Sommeil:</span>
                <Badge variant="outline" className="text-xs">{session.sleepQuality}/10</Badge>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="text-muted-foreground whitespace-nowrap">Réveil:</span>
                <Badge variant="outline" className="text-xs">{session.wakeQuality}/10</Badge>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="text-muted-foreground whitespace-nowrap">Énergie:</span>
                <Badge variant="outline" className="text-xs">{session.dayEnergy}/10</Badge>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="text-muted-foreground whitespace-nowrap">Moy:</span>
                <Badge variant="outline" className="text-xs">{avgQuality}/10</Badge>
              </div>
            </div>
            
            {session.notes && (
              <p className="text-xs sm:text-sm text-muted-foreground mt-2 line-clamp-2 sm:line-clamp-none">
                {session.notes}
              </p>
            )}
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={onEdit}>
              <Pencil className="mr-2 h-4 w-4" />
              Modifier
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => deleteMutation.mutate()}
              className="text-destructive"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Supprimer
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </Card>
  );
}
