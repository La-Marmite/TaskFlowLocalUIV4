import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { PointLogo } from "@/components/PointLogo";

interface PurchaseConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reward: {
    id: string;
    name: string;
    emoji?: string;
    imageUrl?: string;
    cost: number;
    pointType: "ticket" | "coin";
    color: string;
  } | null;
  onConfirm: () => void;
  isPending?: boolean;
  userBalance?: {
    coinBalance: number;
    ticketBalance: number;
  };
}

export function PurchaseConfirmDialog({
  open,
  onOpenChange,
  reward,
  onConfirm,
  isPending = false,
  userBalance,
}: PurchaseConfirmDialogProps) {
  if (!reward) return null;

  const currentBalance = reward.pointType === 'coin' ? (userBalance?.coinBalance || 0) : (userBalance?.ticketBalance || 0);
  const hasEnough = currentBalance >= reward.cost;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-center">
            <div className="flex items-center justify-center gap-3">
              {reward.imageUrl ? (
                <img 
                  src={reward.imageUrl} 
                  alt={reward.name} 
                  className="w-12 h-12 object-contain" 
                />
              ) : (
                <span className="text-4xl">{reward.emoji || "🎁"}</span>
              )}
              <span>{reward.name}</span>
            </div>
          </DialogTitle>
        </DialogHeader>
        
        <div className="text-center text-sm text-muted-foreground px-4 py-2">
          <p className="mb-3">Voulez-vous vraiment acheter cette récompense ?</p>
          <div className="flex items-center justify-center gap-2 text-lg font-semibold">
            <span>Coût :</span>
            <PointLogo type={reward.pointType} className="w-5 h-5" />
            <span>{reward.cost}</span>
          </div>
        </div>

        <DialogFooter className="flex flex-col sm:flex-row gap-3 sm:gap-2">
          <Button
            onClick={() => onOpenChange(false)}
            variant="outline"
            className="flex-1"
            disabled={isPending}
          >
            Annuler
          </Button>
          <Button
            onClick={hasEnough ? onConfirm : undefined}
            disabled={isPending || !hasEnough}
            className={`flex-1 gap-2 ${
              hasEnough
                ? "bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                : "bg-gradient-to-r from-red-600 to-red-700 cursor-not-allowed"
            }`}
          >
            {isPending ? "..." : hasEnough ? "Confirmer l'achat" : "Pièces insuffisantes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
