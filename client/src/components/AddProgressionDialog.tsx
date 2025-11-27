import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useMutation } from "@tanstack/react-query";
import { addRewardProgression } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Reward } from "@shared/schema";
import { PointLogo } from "@/components/PointLogo";
import { usePointLogos } from "@/hooks/use-point-logos";
import { useSound } from "@/hooks/use-sound";

interface AddProgressionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reward: Reward;
  currentBalance: number;
  onUnlock?: (reward: Reward) => void;
}

export function AddProgressionDialog({ 
  open, 
  onOpenChange, 
  reward,
  currentBalance,
  onUnlock
}: AddProgressionDialogProps) {
  const { toast } = useToast();
  const { ticketLogo, coinLogo } = usePointLogos();
  const { playSound } = useSound();
  const [amount, setAmount] = useState("");

  const pointLogo = reward.pointType === 'ticket' ? ticketLogo : coinLogo;
  const pointTypeName = reward.pointType === 'ticket' ? 'tickets' : 'pièces';
  const progressionGoal = reward.progressionGoal || reward.cost;
  const remainingToUnlock = progressionGoal - (reward.progressionCurrent || 0);

  useEffect(() => {
    if (open) {
      setAmount("");
    }
  }, [open]);

  const addProgressionMutation = useMutation({
    mutationFn: (amount: number) => addRewardProgression(reward.id, amount),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/rewards'] });
      queryClient.invalidateQueries({ queryKey: ['/api/wallet/balance'] });
      
      setAmount("");
      onOpenChange(false);
      
      if (data.unlocked && onUnlock) {
        playSound('reward_purchase');
        onUnlock(reward);
      } else if (!data.unlocked) {
        playSound('reward_stored');
        toast({ 
          title: "Progression ajoutée!",
          description: `+${variables} ${pointTypeName} ajouté${variables > 1 ? 's' : ''} à la progression`
        });
      }
    },
    onError: (error: any) => {
      toast({
        title: "Erreur",
        description: error.message || "Impossible d'ajouter la progression",
        variant: "destructive",
      });
    },
  });

  const handleAdd = () => {
    const amountNum = parseInt(amount);
    if (!amount || amountNum <= 0) {
      toast({
        title: "Montant invalide",
        description: "Veuillez entrer un montant valide",
        variant: "destructive",
      });
      return;
    }

    if (amountNum > currentBalance) {
      toast({
        title: "Solde insuffisant",
        description: `Il vous manque ${amountNum - currentBalance} ${pointTypeName}`,
        variant: "destructive",
      });
      return;
    }

    if (amountNum > remainingToUnlock) {
      toast({
        title: "Montant trop élevé",
        description: `Il ne reste que ${remainingToUnlock} ${pointTypeName} à ajouter`,
        variant: "destructive",
      });
      return;
    }

    addProgressionMutation.mutate(amountNum);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Ajouter à la progression</DialogTitle>
          <DialogDescription>
            Ajoutez des {pointTypeName} à la progression de "{reward.name}"
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 pt-4">
          {/* Current progress */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Progression actuelle</span>
              <span className="font-mono font-semibold">
                {reward.progressionCurrent || 0} / {progressionGoal}
              </span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div 
                className="h-full transition-all"
                style={{
                  width: `${((reward.progressionCurrent || 0) / progressionGoal) * 100}%`,
                  background: `linear-gradient(90deg, ${reward.progressionColor1 || '#3b82f6'}, ${reward.progressionColor2 || '#8b5cf6'})`
                }}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Encore {remainingToUnlock} {pointTypeName} pour débloquer
            </p>
          </div>

          {/* Current balance */}
          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
            <span className="text-sm text-muted-foreground">Votre solde</span>
            <div className="flex items-center gap-2">
              <PointLogo type={reward.pointType as "ticket" | "coin"} className="w-5 h-5 object-contain" />
              <span className="font-mono font-semibold">{currentBalance}</span>
            </div>
          </div>

          {/* Amount input */}
          <div className="space-y-2">
            <Label htmlFor="amount">Montant à ajouter</Label>
            <div className="flex gap-2">
              <Input
                id="amount"
                type="number"
                min="1"
                max={Math.min(currentBalance, remainingToUnlock)}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder={`Max: ${Math.min(currentBalance, remainingToUnlock)}`}
                className="font-mono"
              />
              <Button
                variant="outline"
                onClick={() => setAmount(String(Math.min(currentBalance, remainingToUnlock)))}
                disabled={currentBalance === 0}
              >
                Max
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              {amount && parseInt(amount) > 0 && (
                <>
                  Nouveau total: {(reward.progressionCurrent || 0) + parseInt(amount)} / {progressionGoal}
                </>
              )}
            </p>
          </div>

          <Button
            onClick={handleAdd}
            disabled={!amount || parseInt(amount) <= 0 || addProgressionMutation.isPending}
            className="w-full"
          >
            {addProgressionMutation.isPending ? "Ajout..." : `Ajouter ${amount || '0'} ${pointTypeName}`}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
