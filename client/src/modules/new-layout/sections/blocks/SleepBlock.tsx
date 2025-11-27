import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { getSleepSessions, deleteSleepSession } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreVertical, Edit, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { queryClient } from "@/lib/queryClient";
import { CreateSleepDialog } from "@/components/CreateSleepDialog";

interface SleepBlockProps {
  isFullscreen?: boolean;
  onEdit?: (session: any) => void;
}

export function SleepBlock({ isFullscreen, onEdit }: SleepBlockProps) {
  const [editingSession, setEditingSession] = useState<any>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);

  const { data: sleepSessions = [] } = useQuery({
    queryKey: ["sleep-sessions"],
    queryFn: getSleepSessions,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteSleepSession,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sleep-sessions"] });
    },
  });

  const handleEdit = (session: any) => {
    setEditingSession(session);
    setEditDialogOpen(true);
  };

  const handleDialogChange = (open: boolean) => {
    setEditDialogOpen(open);
    if (!open) {
      setEditingSession(null);
    }
  };

  const handleDelete = (id: string) => {
    if (confirm("Voulez-vous vraiment supprimer cette session de sommeil ?")) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <>
      <div className={`p-2 sm:p-4 space-y-2 sm:space-y-3 ${isFullscreen ? 'h-full overflow-auto' : ''}`}>
        {sleepSessions.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">Aucune session de sommeil</p>
        ) : (
          sleepSessions.map((session: any) => {
          const calculateDuration = () => {
            if (!session.startTime || !session.endTime) return null;
            const [startH, startM] = session.startTime.split(':').map(Number);
            const [endH, endM] = session.endTime.split(':').map(Number);
            let duration = (endH * 60 + endM) - (startH * 60 + startM);
            if (duration < 0) duration += 24 * 60;
            return (duration / 60).toFixed(1);
          };
          
          return (
            <Card key={session.id} className="p-3 hover-elevate">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="secondary" className="text-xs">
                      Qualité: {session.sleepQuality}/10
                    </Badge>
                    {session.sleepDate && (
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(session.sleepDate), "dd MMM yyyy", { locale: fr })}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    {calculateDuration() && <span>⏱️ {calculateDuration()}h</span>}
                    {session.startTime && <span>🛏️ {session.startTime}</span>}
                    {session.endTime && <span>⏰ {session.endTime}</span>}
                  </div>
                  {session.notes && (
                    <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{session.notes}</p>
                  )}
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => handleEdit(session)}>
                      <Edit className="h-4 w-4 mr-2" />
                      Modifier
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => handleDelete(session.id)}
                      className="text-destructive"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Supprimer
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </Card>
          );
        })
      )}
    </div>

    <CreateSleepDialog
      open={editDialogOpen}
      onOpenChange={handleDialogChange}
      session={editingSession}
    />
  </>
  );
}
