import { useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useSound } from "@/hooks/use-sound";

interface LevelUpDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  stageName: string;
  stageImageUrl: string;
  nextLevelXp: number | null;
  progressPercentage?: number;
}

export function LevelUpDialog({
  open,
  onOpenChange,
  stageName,
  stageImageUrl,
  nextLevelXp,
  progressPercentage = 0,
}: LevelUpDialogProps) {
  const { playSound } = useSound();

  useEffect(() => {
    if (open) {
      playSound('level_up');
    }
  }, [open, playSound]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl text-center">Évolution!</DialogTitle>
        </DialogHeader>
        
        <div className="flex flex-col items-center gap-6 py-4">
          <img 
            src={stageImageUrl} 
            alt={stageName}
            className="w-32 h-32 object-contain"
          />
          
          <h3 className="text-xl font-bold">{stageName}</h3>
          
          {nextLevelXp !== null && (
            <>
              <p className="text-sm text-muted-foreground text-center">
                XP requis pour le niveau suivant
              </p>
              
              <div className="w-full space-y-2">
                <div className="relative w-full h-4 bg-black border-2 border-border rounded-full overflow-hidden">
                  <div 
                    className="absolute top-0 left-0 h-full bg-white transition-all duration-300"
                    style={{ width: `${progressPercentage}%` }}
                  />
                </div>
                <p className="text-center font-mono text-lg font-bold">
                  {nextLevelXp} XP
                </p>
              </div>
            </>
          )}
          
          {nextLevelXp === null && (
            <p className="text-sm text-muted-foreground text-center">
              Niveau maximum atteint!
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
