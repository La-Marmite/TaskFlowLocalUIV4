import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { Reward } from "@shared/schema";

interface RewardUnlockDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reward: Reward | null;
}

export function RewardUnlockDialog({
  open,
  onOpenChange,
  reward,
}: RewardUnlockDialogProps) {
  if (!reward) return null;

  const imageUrl = reward.imageUrl || reward.emoji;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl text-center">
            Félicitations!
          </DialogTitle>
        </DialogHeader>
        
        <div className="flex flex-col items-center gap-6 py-4">
          {imageUrl && (
            reward.imageUrl ? (
              <img 
                src={imageUrl} 
                alt={reward.name}
                className="w-32 h-32 object-contain rounded-lg"
              />
            ) : (
              <div className="text-8xl">{imageUrl}</div>
            )
          )}
          
          <div className="text-center space-y-2">
            <h3 className="text-xl font-bold">{reward.name}</h3>
            <p className="text-sm text-muted-foreground">
              Récompense débloquée avec succès!
            </p>
            <p className="text-xs text-muted-foreground">
              +{reward.xp} XP
            </p>
          </div>

          <Button 
            onClick={() => onOpenChange(false)}
            className="w-full"
            size="lg"
          >
            Super!
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
