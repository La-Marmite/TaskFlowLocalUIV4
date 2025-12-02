import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { getMedications, deleteMedication, createCalendarEvent } from "@/lib/api";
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MoreVertical, Edit, Trash2, Calendar } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { queryClient } from "@/lib/queryClient";
import { CreateMedicationDialog } from "@/components/CreateMedicationDialog";
import { useNotification } from "@/hooks/use-notification";

interface MedicationsBlockProps {
  isFullscreen?: boolean;
  onTransferToCalendar?: (medication: any) => void;
}

export function MedicationsBlock({ isFullscreen, onTransferToCalendar }: MedicationsBlockProps) {
  const { notify } = useNotification();
  const [editingMedication, setEditingMedication] = useState<any>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [transferDialogOpen, setTransferDialogOpen] = useState(false);
  const [medicationToTransfer, setMedicationToTransfer] = useState<any>(null);
  const [transferDate, setTransferDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [transferTime, setTransferTime] = useState("");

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

  const transferToCalendarMutation = useMutation({
    mutationFn: createCalendarEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/calendar-events'] });
      setTransferDialogOpen(false);
      setMedicationToTransfer(null);
      setTransferDate(format(new Date(), 'yyyy-MM-dd'));
      setTransferTime("");
      notify({ title: "✓ Prise transférée au calendrier!" });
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
    if (confirm("Voulez-vous vraiment supprimer cette prise ?")) {
      deleteMutation.mutate(id);
    }
  };

  const handleTransferClick = (medication: any) => {
    if (onTransferToCalendar) {
      onTransferToCalendar(medication);
    } else {
      setMedicationToTransfer(medication);
      setTransferDialogOpen(true);
    }
  };

  const handleTransferConfirm = () => {
    if (!medicationToTransfer || !transferTime) return;

    transferToCalendarMutation.mutate({
      title: `${medicationToTransfer.medicationType} - ${medicationToTransfer.dose}`,
      date: new Date(transferDate),
      time: transferTime,
      pointType: medicationToTransfer.pointType || 'ticket',
      points: medicationToTransfer.points || 1,
      xp: medicationToTransfer.xp || 5,
      eventType: 'prise',
      medicationId: medicationToTransfer.id,
      medicationTypeId: medicationToTransfer.medicationTypeId,
      medicationDose: medicationToTransfer.dose,
    } as any);
  };

  return (
    <>
      <div className={`p-2 sm:p-4 space-y-2 sm:space-y-3 ${isFullscreen ? 'h-full overflow-auto' : ''}`}>
        {medications.length === 0 ? (
          <p className="text-center text-muted-foreground py-4 sm:py-8 text-sm sm:text-base">Aucune prise</p>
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
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 opacity-50 hover:opacity-100"
                  onClick={() => handleTransferClick(med)}
                  title="Transférer vers le calendrier"
                >
                  <Calendar className="h-4 w-4" />
                </Button>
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

      <Dialog open={transferDialogOpen} onOpenChange={setTransferDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Programmer la prise</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {medicationToTransfer && (
              <div className="p-3 bg-muted rounded-lg">
                <p className="font-medium">{medicationToTransfer.medicationType}</p>
                <p className="text-sm text-muted-foreground">{medicationToTransfer.dose}</p>
              </div>
            )}
            <div className="space-y-2">
              <Label>Date</Label>
              <Input
                type="date"
                value={transferDate}
                onChange={(e) => setTransferDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Heure</Label>
              <Input
                type="time"
                value={transferTime}
                onChange={(e) => setTransferTime(e.target.value)}
                placeholder="HH:MM"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTransferDialogOpen(false)}>
              Annuler
            </Button>
            <Button 
              onClick={handleTransferConfirm}
              disabled={!transferTime || transferToCalendarMutation.isPending}
            >
              {transferToCalendarMutation.isPending ? "Transfert..." : "Programmer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
