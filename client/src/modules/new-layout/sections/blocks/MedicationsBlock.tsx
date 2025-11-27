import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { getMedications, deleteMedication } from "@/lib/api";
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
import { CreateMedicationDialog } from "@/components/CreateMedicationDialog";

interface MedicationsBlockProps {
  isFullscreen?: boolean;
}

export function MedicationsBlock({ isFullscreen }: MedicationsBlockProps) {
  const [editingMedication, setEditingMedication] = useState<any>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);

  const { data: medications = [] } = useQuery({
    queryKey: ["medications"],
    queryFn: getMedications,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteMedication,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["medications"] });
    },
  });

  const handleEdit = (medication: any) => {
    setEditingMedication(medication);
    setEditDialogOpen(true);
  };

  const handleDialogChange = (open: boolean) => {
    setEditDialogOpen(open);
    if (!open) {
      setEditingMedication(null);
    }
  };

  const handleDelete = (id: string) => {
    if (confirm("Voulez-vous vraiment supprimer ce médicament ?")) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <>
      <div className={`p-2 sm:p-4 space-y-2 sm:space-y-3 ${isFullscreen ? 'h-full overflow-auto' : ''}`}>
        {medications.length === 0 ? (
          <p className="text-center text-muted-foreground py-4 sm:py-8 text-sm sm:text-base">Aucune prise de médicament</p>
        ) : (
          medications.map((med: any) => (
          <Card key={med.id} className="p-3 hover-elevate">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 flex-1">
                {med.medicationTypeImageUrl && (
                  <div className="w-10 h-10 sm:w-12 sm:h-12 flex-shrink-0">
                    <img 
                      src={med.medicationTypeImageUrl} 
                      alt={med.medicationType}
                      className="w-full h-full object-contain"
                    />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-sm mb-1">{med.medicationType}</h4>
                  <div className="flex items-center gap-2 flex-wrap mb-2">
                    <Badge variant="secondary" className="text-xs">
                      {med.dose}
                    </Badge>
                    {med.medicationDate && (
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(med.medicationDate), "dd MMM yyyy", { locale: fr })}
                      </span>
                    )}
                  </div>
                  {med.notes && (
                    <p className="text-xs text-muted-foreground line-clamp-2">{med.notes}</p>
                  )}
                </div>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => handleEdit(med)}>
                    <Edit className="h-4 w-4 mr-2" />
                    Modifier
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => handleDelete(med.id)}
                    className="text-destructive"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Supprimer
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </Card>
          ))
        )}
      </div>

      <CreateMedicationDialog
        open={editDialogOpen}
        onOpenChange={handleDialogChange}
        medication={editingMedication}
      />
    </>
  );
}
