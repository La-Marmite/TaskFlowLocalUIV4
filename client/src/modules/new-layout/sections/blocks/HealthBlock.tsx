import { useQuery } from "@tanstack/react-query";
import { getMedications, getSleepSessions, getMedicationTypes } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Eye } from "lucide-react";

interface HealthBlockProps {
  isFullscreen?: boolean;
  healthType?: "medications" | "sleep" | "pharmacie";
  onViewMedicationDetails?: (medication: any) => void;
}

export function HealthBlock({ isFullscreen, healthType = "medications", onViewMedicationDetails }: HealthBlockProps) {

  const { data: medications = [] } = useQuery({
    queryKey: ["medications"],
    queryFn: getMedications,
  });

  const { data: sleepSessions = [] } = useQuery({
    queryKey: ["sleep-sessions"],
    queryFn: getSleepSessions,
  });

  const { data: medicationTypes = [] } = useQuery({
    queryKey: ["medication-types"],
    queryFn: getMedicationTypes,
  });

  const renderContent = () => {
    if (healthType === "medications") {
      return (
        <div className="space-y-3">
          {medications.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">Aucune prise de médicament</p>
          ) : (
            medications.map((med: any) => (
              <Card key={med.id} className="p-3 hover-elevate">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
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
              </Card>
            ))
          )}
        </div>
      );
    }
    
    if (healthType === "sleep") {
      return (
        <div className="space-y-3">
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
                  </div>
                </Card>
              );
            })
          )}
        </div>
      );
    }
    
    if (healthType === "pharmacie") {
      return (
        <div className="space-y-3">
          {medicationTypes.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">Aucun médicament enregistré</p>
          ) : (
            medicationTypes.map((type: any) => (
              <Card key={type.id} className="p-3 hover-elevate">
                <div className="flex items-start gap-3">
                  {type.imageUrl && (
                    <img 
                      src={type.imageUrl} 
                      alt={type.name} 
                      className="w-12 h-12 object-cover rounded flex-shrink-0" 
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-medium text-sm">{type.name}</h4>
                      {onViewMedicationDetails && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onViewMedicationDetails(type)}
                          className="h-7 px-2"
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      );
    }
    
    return null;
  };

  return (
    <div className={`p-4 space-y-3 ${isFullscreen ? 'h-full overflow-auto' : ''}`}>
      {renderContent()}
    </div>
  );
}
