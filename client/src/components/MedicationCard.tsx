import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MoreVertical, Pencil, Trash2, Pill, Clock } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteMedication } from "@/lib/api";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { useToast } from "@/hooks/use-toast";

interface MedicationCardProps {
  medication: {
    id: string;
    medicationDate: string;
    medicationType: string;
    medicationTypeColor?: string | null;
    medicationTypeImageUrl?: string | null;
    dose: string;
    notes?: string | null;
  };
  onEdit: () => void;
  scaleFactor?: number;
}

export function MedicationCard({ medication, onEdit, scaleFactor = 1 }: MedicationCardProps) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const deleteMutation = useMutation({
    mutationFn: () => deleteMedication(medication.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["medications"] });
      toast({
        title: "Médicament supprimé",
        description: "La prise de médicament a été supprimée avec succès.",
      });
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de supprimer la prise de médicament.",
        variant: "destructive",
      });
    },
  });

  const medicationDateTime = new Date(medication.medicationDate);
  const dateStr = format(medicationDateTime, "dd/MM/yyyy", { locale: fr });
  const timeStr = format(medicationDateTime, "HH:mm", { locale: fr });

  const medicationColor = medication.medicationTypeColor || "#10b981";

  return (
    <Card className="p-3 sm:p-4 hover:shadow-md transition-shadow" style={{ transform: `scale(${scaleFactor})`, transformOrigin: 'top left' }}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2 sm:gap-3 flex-1 min-w-0">
          <div 
            className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 overflow-hidden"
            style={{ 
              backgroundColor: medication.medicationTypeImageUrl ? 'transparent' : medicationColor + '20',
              border: medication.medicationTypeImageUrl ? 'none' : `2px solid ${medicationColor}`
            }}
          >
            {medication.medicationTypeImageUrl ? (
              <img 
                src={medication.medicationTypeImageUrl} 
                alt={medication.medicationType}
                className="w-full h-full object-cover"
              />
            ) : (
              <Pill className="w-5 h-5" style={{ color: medicationColor }} />
            )}
          </div>
          
          <div className="flex-1 space-y-2 min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
              <Badge variant="outline" className="font-semibold text-xs sm:text-sm">
                {medication.medicationType}
              </Badge>
              <Badge variant="secondary" className="text-xs sm:text-sm">{medication.dose}</Badge>
            </div>
            
            <div className="flex items-center gap-1 text-xs sm:text-sm text-muted-foreground">
              <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span className="truncate">{dateStr} à {timeStr}</span>
            </div>
            
            {medication.notes && (
              <p className="text-xs sm:text-sm mt-2 line-clamp-2 sm:line-clamp-none">
                {medication.notes}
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
