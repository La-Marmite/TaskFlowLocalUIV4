import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Pill, Calendar, Info } from "lucide-react";
import { useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { format } from "date-fns";

interface Medication {
  id: string;
  medicationDate: string;
  medicationTypeId: string;
  dose: string;
  notes?: string;
  createdAt: string;
}

interface MedicationType {
  id: string;
  name: string;
  imageUrl?: string;
  composition?: string;
  prescription?: string;
  referenceDoses?: string;
  intakeTracking?: string;
  additionalDetails?: string;
}

export function PharmaciePage() {
  const [historyDialog, setHistoryDialog] = useState<{
    open: boolean;
    typeName: string;
    dose: string;
    history: Array<{ 
      id: string; 
      date: string; 
      notes?: string;
    }>;
  }>({ open: false, typeName: "", dose: "", history: [] });

  const [infoDialog, setInfoDialog] = useState<{
    open: boolean;
    typeInfo?: MedicationType;
  }>({ open: false });

  const getScaleFactor = (itemCount: number) => {
    if (itemCount === 0) return 1;
    if (itemCount <= 3) return 1;
    if (itemCount <= 6) return 0.9;
    if (itemCount <= 10) return 0.8;
    return 0.7;
  };

  const { data: medications = [] } = useQuery<Medication[]>({
    queryKey: ["medications"],
    queryFn: async () => {
      const res = await fetch("/api/medications");
      if (!res.ok) throw new Error("Failed to fetch medications");
      return res.json();
    },
  });

  const { data: medicationTypes = [] } = useQuery<MedicationType[]>({
    queryKey: ["medication-types"],
    queryFn: async () => {
      const res = await fetch("/api/medication-types");
      if (!res.ok) throw new Error("Failed to fetch medication types");
      return res.json();
    },
  });

  const groupedMedications = useMemo(() => {
    const groups: Record<string, {
      typeName: string;
      dose: string;
      typeInfo?: MedicationType;
      history: Array<{ 
        id: string; 
        date: string; 
        notes?: string;
      }>;
    }> = {};

    medications.forEach((med) => {
      const key = `${med.medicationTypeId}-${med.dose}`;
      
      if (!groups[key]) {
        const typeInfo = medicationTypes.find(t => t.id === med.medicationTypeId);
        groups[key] = {
          typeName: typeInfo?.name || "Type inconnu",
          dose: med.dose,
          typeInfo,
          history: []
        };
      }

      groups[key].history.push({
        id: med.id,
        date: med.medicationDate,
        notes: med.notes
      });
    });

    return groups;
  }, [medications, medicationTypes]);

  const showHistory = (
    typeName: string, 
    dose: string, 
    history: Array<{ 
      id: string; 
      date: string; 
      notes?: string;
    }>
  ) => {
    setHistoryDialog({
      open: true,
      typeName,
      dose,
      history: [...history].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    });
  };

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6">
      <div className="flex items-center gap-2">
        <Pill className="h-5 w-5 sm:h-6 sm:w-6" />
        <h2 className="text-xl sm:text-2xl font-bold">Pharmacie</h2>
      </div>

      <div className="grid gap-3 sm:gap-4">
        {Object.values(groupedMedications).map((med, index) => {
          const scaleFactor = getScaleFactor(Object.values(groupedMedications).length);
          return (
            <Card key={index} className="p-4 sm:p-6" style={{ transform: `scale(${scaleFactor})`, transformOrigin: 'top left' }}>
              <div className="space-y-3 sm:space-y-4">
              <div className="flex items-start sm:items-center gap-3 sm:gap-4">
                {med.typeInfo?.imageUrl && (
                  <img
                    src={med.typeInfo.imageUrl}
                    alt={med.typeName}
                    className="h-16 w-16 sm:h-20 sm:w-20 rounded-md object-cover shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg sm:text-xl font-semibold truncate">{med.typeName}</h3>
                  <p className="text-base sm:text-lg font-semibold text-muted-foreground truncate">{med.dose}</p>
                </div>
                <div className="flex gap-1 sm:gap-2 shrink-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 sm:h-10 sm:w-10"
                    onClick={() => setInfoDialog({ open: true, typeInfo: med.typeInfo })}
                  >
                    <Info className="h-4 w-4 sm:h-5 sm:w-5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 sm:h-10 sm:w-10"
                    onClick={() => showHistory(med.typeName, med.dose, med.history)}
                  >
                    <Calendar className="h-4 w-4 sm:h-5 sm:w-5" />
                  </Button>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-2 text-sm sm:text-base">Dernières prises</h4>
                <div className="space-y-2">
                  {med.history
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                    .slice(0, 2)
                    .map((entry) => (
                      <div key={entry.id} className="text-xs sm:text-sm p-2 rounded bg-muted/50">
                        <div className="flex justify-between gap-2">
                          <span>{format(new Date(entry.date), 'dd/MM/yyyy')}</span>
                          <span className="text-muted-foreground">
                            {format(new Date(entry.date), 'HH:mm')}
                          </span>
                        </div>
                        {entry.notes && (
                          <p className="text-white mt-1 line-clamp-2">{entry.notes}</p>
                        )}
                      </div>
                    ))}
                  {med.history.length > 2 && (
                    <p className="text-xs text-muted-foreground">
                      +{med.history.length - 2} autres prises
                    </p>
                  )}
                </div>
              </div>
              </div>
            </Card>
          );
        })}

        {Object.values(groupedMedications).length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <Pill className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Aucun médicament enregistré</p>
          </div>
        )}
      </div>

      <Dialog open={historyDialog.open} onOpenChange={(open) => setHistoryDialog({ ...historyDialog, open })}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-base sm:text-lg">
              Historique complet - {historyDialog.typeName} ({historyDialog.dose})
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            {historyDialog.history.map((entry) => (
              <Card key={entry.id} className="p-3 sm:p-4">
                <div className="space-y-2">
                  <div className="flex gap-2 sm:gap-4 text-sm sm:text-base">
                    <span className="font-medium">{format(new Date(entry.date), 'dd/MM/yyyy')}</span>
                    <span className="text-muted-foreground">
                      {format(new Date(entry.date), 'HH:mm')}
                    </span>
                  </div>
                  
                  {entry.notes && (
                    <div>
                      <span className="text-xs font-semibold text-muted-foreground">Notes:</span>
                      <p className="text-xs sm:text-sm text-white">{entry.notes}</p>
                    </div>
                  )}
                </div>
              </Card>
            ))}
            {historyDialog.history.length === 0 && (
              <p className="text-center text-muted-foreground py-8 text-sm">Aucune prise enregistrée</p>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={infoDialog.open} onOpenChange={(open) => setInfoDialog({ open })}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-base sm:text-lg">
              Informations du médicament
            </DialogTitle>
          </DialogHeader>
          {infoDialog.typeInfo ? (
            <div className="space-y-3 sm:space-y-4">
              <div className="flex items-start sm:items-center gap-3 sm:gap-4">
                {infoDialog.typeInfo.imageUrl && (
                  <img
                    src={infoDialog.typeInfo.imageUrl}
                    alt={infoDialog.typeInfo.name}
                    className="h-20 w-20 sm:h-24 sm:w-24 rounded-md object-cover shrink-0"
                  />
                )}
                <div className="min-w-0">
                  <h3 className="text-lg sm:text-xl font-semibold truncate">{infoDialog.typeInfo.name}</h3>
                </div>
              </div>

              {infoDialog.typeInfo.composition && (
                <div>
                  <h4 className="font-medium mb-1 text-sm sm:text-base">Composition du médicament</h4>
                  <p className="text-xs sm:text-sm text-white whitespace-pre-wrap">{infoDialog.typeInfo.composition}</p>
                </div>
              )}

              {infoDialog.typeInfo.prescription && (
                <div>
                  <h4 className="font-medium mb-1 text-sm sm:text-base">Ordonnance</h4>
                  <p className="text-xs sm:text-sm text-white whitespace-pre-wrap">{infoDialog.typeInfo.prescription}</p>
                </div>
              )}

              {infoDialog.typeInfo.referenceDoses && (
                <div>
                  <h4 className="font-medium mb-1 text-sm sm:text-base">Doses de référence</h4>
                  <p className="text-xs sm:text-sm text-white whitespace-pre-wrap">{infoDialog.typeInfo.referenceDoses}</p>
                </div>
              )}

              {infoDialog.typeInfo.intakeTracking && (
                <div>
                  <h4 className="font-medium mb-1 text-sm sm:text-base">Suivi des prises</h4>
                  <p className="text-xs sm:text-sm text-white whitespace-pre-wrap">{infoDialog.typeInfo.intakeTracking}</p>
                </div>
              )}

              {infoDialog.typeInfo.additionalDetails && (
                <div>
                  <h4 className="font-medium mb-1 text-sm sm:text-base">Détails supplémentaires</h4>
                  <p className="text-xs sm:text-sm text-white whitespace-pre-wrap">{infoDialog.typeInfo.additionalDetails}</p>
                </div>
              )}

              {!infoDialog.typeInfo.composition && 
               !infoDialog.typeInfo.prescription && 
               !infoDialog.typeInfo.referenceDoses && 
               !infoDialog.typeInfo.intakeTracking && 
               !infoDialog.typeInfo.additionalDetails && (
                <p className="text-center text-muted-foreground py-8 text-sm">
                  Aucune information détaillée disponible
                </p>
              )}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8 text-sm">
              Aucune information disponible
            </p>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
