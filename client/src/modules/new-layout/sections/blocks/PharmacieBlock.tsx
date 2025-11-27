import { useQuery } from "@tanstack/react-query";
import { getMedicationTypes } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Eye, MoreVertical, Pencil, Trash2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface PharmacieBlockProps {
  isFullscreen?: boolean;
  onViewDetails?: (medication: any) => void;
  onEdit?: (medication: any) => void;
  onDelete?: (medication: any) => void;
}

export function PharmacieBlock({ isFullscreen, onViewDetails, onEdit, onDelete }: PharmacieBlockProps) {
  const { data: medicationTypes = [] } = useQuery({
    queryKey: ["medication-types"],
    queryFn: getMedicationTypes,
  });

  return (
    <div className={`p-2 sm:p-4 space-y-2 sm:space-y-3 ${isFullscreen ? 'h-full overflow-auto' : ''}`}>
      {medicationTypes.length === 0 ? (
        <p className="text-center text-muted-foreground py-4 sm:py-8 text-sm sm:text-base">Aucun médicament enregistré</p>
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
                  <div className="flex items-center gap-1">
                    {onViewDetails && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onViewDetails(type)}
                        className="h-7 px-2"
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                    )}
                    {(onEdit || onDelete) && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {onEdit && (
                            <DropdownMenuItem onClick={() => onEdit(type)}>
                              <Pencil className="w-3 h-3 mr-2" />
                              Modifier
                            </DropdownMenuItem>
                          )}
                          {onDelete && (
                            <DropdownMenuItem 
                              onClick={() => onDelete(type)}
                              className="text-destructive"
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
        ))
      )}
    </div>
  );
}
