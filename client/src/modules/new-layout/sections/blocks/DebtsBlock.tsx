import { useQuery } from "@tanstack/react-query";
import { getDebts } from "@/lib/api";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreVertical, Edit, Trash2, DollarSign, CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

interface DebtsBlockProps {
  isFullscreen?: boolean;
  showCompleted?: boolean;
  onEdit?: (debt: any) => void;
  onDelete?: (debtId: string) => void;
  onAddPayment?: (debt: any) => void;
  onViewHistory?: (debt: any) => void;
}

export function DebtsBlock({ 
  isFullscreen, 
  showCompleted = false,
  onEdit,
  onDelete,
  onAddPayment,
  onViewHistory 
}: DebtsBlockProps) {
  const { data: debts = [] } = useQuery({
    queryKey: ["/api/debts"],
    queryFn: getDebts,
  });

  const filteredDebts = showCompleted
    ? debts.filter((debt: any) => debt.totalPaid >= debt.amount)
    : debts.filter((debt: any) => debt.totalPaid < debt.amount);

  const getProgressPercentage = (debt: any) => {
    return (debt.totalPaid / debt.amount) * 100;
  };

  const getStatusBadgeColor = (debt: any) => {
    const progress = getProgressPercentage(debt);
    if (progress >= 100) return 'bg-green-500';
    if (progress >= 75) return 'bg-blue-500';
    if (progress >= 50) return 'bg-yellow-500';
    if (progress >= 25) return 'bg-orange-500';
    return 'bg-red-500';
  };

  return (
    <div className={`p-2 sm:p-4 space-y-2 sm:space-y-3 ${isFullscreen ? 'h-full overflow-auto' : ''}`}>
      {filteredDebts.length === 0 ? (
        <p className="text-center text-muted-foreground py-4 sm:py-8 text-sm sm:text-base">
          {showCompleted ? "Aucune dette terminée" : "Aucune dette active"}
        </p>
      ) : (
        filteredDebts.map((debt: any) => (
          <Card key={debt.id} className="border">
            <CardHeader className="p-3">
              <div className="flex items-start justify-between">
                <div className="space-y-1 flex-1 min-w-0">
                  <CardTitle className="flex items-center gap-2 text-base truncate">
                    <span className="truncate">{debt.name}</span>
                    <span
                      className={`inline-block w-2 h-2 rounded-full flex-shrink-0 ${getStatusBadgeColor(debt)}`}
                    />
                  </CardTitle>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(debt.date), "d MMM yyyy", { locale: fr })}
                    </p>
                    <span className={`text-xs px-1.5 py-0.5 rounded-full flex-shrink-0 ${
                      debt.type === 'owed' 
                        ? 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300' 
                        : 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                    }`}>
                      {debt.type === 'owed' ? 'Je dois' : 'On me doit'}
                    </span>
                  </div>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0">
                      <MoreVertical className="h-3.5 w-3.5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onEdit?.(debt)}>
                      <Edit className="mr-2 h-4 w-4" />
                      Modifier
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onDelete?.(debt.id)} className="text-destructive">
                      <Trash2 className="mr-2 h-4 w-4" />
                      Supprimer
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 p-3 pt-0">
              <p className="text-xs line-clamp-2">{debt.object}</p>
              
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Progression</span>
                  <span className="font-mono text-xs">
                    {debt.totalPaid.toFixed(2)} {debt.currency} / {debt.amount.toFixed(2)} {debt.currency}
                  </span>
                </div>
                <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full transition-all"
                    style={{
                      width: `${getProgressPercentage(debt)}%`,
                      background: `linear-gradient(to right, ${debt.progressColorStart}, ${debt.progressColorEnd})`,
                    }}
                  />
                </div>
                <p className="text-xs text-muted-foreground text-right">
                  {getProgressPercentage(debt).toFixed(1)}% remboursé
                </p>
              </div>

              {!showCompleted && (
                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 text-xs h-8"
                    onClick={() => onAddPayment?.(debt)}
                  >
                    <DollarSign className="mr-1 h-3.5 w-3.5" />
                    Remboursement
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 text-xs h-8"
                    onClick={() => onViewHistory?.(debt)}
                  >
                    <CalendarIcon className="mr-1 h-3.5 w-3.5" />
                    Historique
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}
