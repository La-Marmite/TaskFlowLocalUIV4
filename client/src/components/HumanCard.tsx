import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { getXpStats, getEvolutionStages, getSetting, getWalletBalance, getTasks, getRewards } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { MoreVertical } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PointLogo } from "@/components/PointLogo";
import { CustomIcon } from "@/components/CustomIcon";
import { LevelUpDialog } from "@/components/LevelUpDialog";
import { calculateAge } from "@/lib/dateUtils";

export function HumanCard() {
  const [timeframe, setTimeframe] = useState<'days' | 'weeks' | 'months' | 'years' | 'percent-remaining' | 'percent-lived'>('days');
  const [levelUpDialogOpen, setLevelUpDialogOpen] = useState(false);
  const [levelUpStage, setLevelUpStage] = useState<any>(null);
  const [animatedProgress, setAnimatedProgress] = useState(0);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('humanCardTimeframe');
      if (saved) {
        setTimeframe(saved as any);
      }
    }
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('humanCardTimeframe', timeframe);
    }
  }, [timeframe]);

  const { data: xpStats } = useQuery({
    queryKey: ["/api/xp/stats"],
    queryFn: getXpStats,
  });

  const { data: stages = [] } = useQuery({
    queryKey: ["/api/evolution-stages"],
    queryFn: getEvolutionStages,
  });

  const { data: birthDateSetting } = useQuery({
    queryKey: ["setting", "birth_date"],
    queryFn: () => getSetting("birth_date"),
  });

  const { data: deathAgeSetting } = useQuery({
    queryKey: ["setting", "death_age"],
    queryFn: () => getSetting("death_age"),
  });

  const { data: balance } = useQuery({
    queryKey: ["/api/wallet/balance"],
    queryFn: getWalletBalance,
  });

  const { data: allTasks = [] } = useQuery({
    queryKey: ["/api/tasks/all"],
    queryFn: () => getTasks(),
  });

  const { data: rewards = [] } = useQuery({
    queryKey: ["/api/rewards"],
    queryFn: () => getRewards(),
  });

  const currentStage = stages.find((s: any) => s.id === xpStats?.currentStageId) || stages[0];
  
  // Calculate XP progression
  const sortedStages = [...stages].sort((a: any, b: any) => a.xpThreshold - b.xpThreshold);
  const currentStageIndex = sortedStages.findIndex((s: any) => s.id === currentStage?.id);
  const nextStage = sortedStages[currentStageIndex + 1];
  
  const currentXp = xpStats?.totalXp || 0;
  const currentThreshold = currentStage?.xpThreshold || 0;
  const nextThreshold = nextStage?.xpThreshold || currentThreshold;
  const xpInCurrentLevel = currentXp - currentThreshold;
  const xpNeededForNext = nextThreshold - currentThreshold;
  const progressPercentage = nextStage ? Math.min(100, (xpInCurrentLevel / xpNeededForNext) * 100) : 100;
  
  const birthDate = birthDateSetting?.value ? String(birthDateSetting.value) : null;
  const deathAge = deathAgeSetting?.value ? Number(deathAgeSetting.value) : 80;
  
  const currentAge = birthDate ? calculateAge(birthDate) : 25;
  const yearsLived = currentAge;
  const monthsLived = Math.round(yearsLived * 12);
  const weeksLived = Math.floor(yearsLived * 52.14);
  const daysLived = Math.round(yearsLived * 365);
  const percentRemaining = deathAge > 0 ? Math.round(((deathAge - yearsLived) / deathAge) * 100) : 0;

  const completedTasks = allTasks.filter((t: any) => t.status === 'completed').length;
  const totalRewards = rewards.length;

  const getTimeValue = () => {
    switch(timeframe) {
      case 'days': return daysLived;
      case 'weeks': return weeksLived;
      case 'months': return monthsLived;
      case 'years': return Math.round(yearsLived);
      case 'percent-remaining': return deathAge > 0 ? (((deathAge - yearsLived) / deathAge) * 100).toFixed(2) : '0.00';
      case 'percent-lived': return deathAge > 0 ? ((yearsLived / deathAge) * 100).toFixed(2) : '0.00';
      default: return daysLived;
    }
  };

  const getTimeLabel = () => {
    switch(timeframe) {
      case 'days': return 'D';
      case 'weeks': return 'W';
      case 'months': return 'M';
      case 'years': return 'Y';
      case 'percent-remaining': return '%';
      case 'percent-lived': return '%';
      default: return 'D';
    }
  };

  const avatarUrl = currentStage?.imageUrl || "/avatar-default.png";

  // Animation de la barre de progression
  useEffect(() => {
    if (xpStats && currentStage) {
      // Petit délai pour commencer l'animation de gauche à droite
      const timer = setTimeout(() => {
        setAnimatedProgress(progressPercentage);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [progressPercentage, xpStats, currentStage]);

  useEffect(() => {
    if (!currentStage || !xpStats) return;

    const lastStageId = localStorage.getItem('lastSeenStageId');
    const currentStageId = currentStage.id;

    if (lastStageId && lastStageId !== currentStageId) {
      const lastStageIndex = sortedStages.findIndex((s: any) => s.id === lastStageId);
      const currentStageIndex = sortedStages.findIndex((s: any) => s.id === currentStageId);
      
      if (currentStageIndex > lastStageIndex) {
        setLevelUpStage(currentStage);
        setLevelUpDialogOpen(true);
      }
    }

    localStorage.setItem('lastSeenStageId', currentStageId);
  }, [currentStage?.id, xpStats, sortedStages]);

  return (
    <>
    <Card className="w-full border-2 relative">
      <div className="absolute top-4 right-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="p-1 hover:bg-secondary rounded-md transition-colors">
              <MoreVertical className="w-5 h-5" />
            </button>
          </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => setTimeframe('days')}>
            <span className={`font-bold ${timeframe === 'days' ? 'text-primary' : ''}`}>D</span>
            <span className="ml-2">Jours</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setTimeframe('weeks')}>
            <span className={`font-bold ${timeframe === 'weeks' ? 'text-primary' : ''}`}>W</span>
            <span className="ml-2">Semaines</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setTimeframe('months')}>
            <span className={`font-bold ${timeframe === 'months' ? 'text-primary' : ''}`}>M</span>
            <span className="ml-2">Mois</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setTimeframe('years')}>
            <span className={`font-bold ${timeframe === 'years' ? 'text-primary' : ''}`}>Y</span>
            <span className="ml-2">Années</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setTimeframe('percent-remaining')}>
            <span className={`font-bold ${timeframe === 'percent-remaining' ? 'text-primary' : ''}`}>%</span>
            <span className="ml-2">% Restant</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setTimeframe('percent-lived')}>
            <span className={`font-bold ${timeframe === 'percent-lived' ? 'text-primary' : ''}`}>%</span>
            <span className="ml-2">% Écoulé</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      </div>
      <CardContent className="p-3 sm:p-6">
        <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
          <div className="flex flex-col items-center gap-2">
            <img 
              key={currentStage?.id || 'default'}
              src={avatarUrl} 
              alt="Avatar" 
              className="w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 object-contain rounded-lg"
            />
            <div className="w-full max-w-[180px] sm:w-48 space-y-1">
              <div className="relative w-full h-2 bg-black border border-border rounded-full overflow-hidden">
                <div 
                  className="absolute top-0 left-0 h-full transition-all duration-1000 ease-out"
                  style={{ 
                    width: `${animatedProgress}%`,
                    background: `linear-gradient(to right, ${currentStage?.gradientColor1 || '#9333ea'}, ${currentStage?.gradientColor2 || '#06b6d4'})`
                  }}
                />
              </div>
              <p className="text-[10px] sm:text-xs text-right text-muted-foreground font-mono">
                {nextStage 
                  ? `XP restant : ${Math.max(0, xpNeededForNext - xpInCurrentLevel).toFixed(2).replace('.', ',')} XP`
                  : `Niveau maximum atteint`
                }
              </p>
            </div>
          </div>

          <div className="flex-1 w-full grid grid-cols-2 sm:grid-cols-2 gap-2 sm:gap-3">
            <div className="flex items-center gap-1.5 sm:gap-2 p-2 sm:p-3 rounded-md bg-muted/50">
              <CustomIcon type="xp" className="w-5 h-5 sm:w-6 sm:h-6 flex-shrink-0" />
              <span className="font-mono text-xs sm:text-sm">{currentXp} XP</span>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 p-2 sm:p-3 rounded-md bg-muted/50">
              <CustomIcon type="time" className="w-5 h-5 sm:w-6 sm:h-6 flex-shrink-0" />
              <span className="font-mono text-xs sm:text-sm">{getTimeValue()} {getTimeLabel()}</span>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 p-2 sm:p-3 rounded-md bg-muted/50">
              <PointLogo type="coin" className="w-5 h-5 sm:w-6 sm:h-6 flex-shrink-0" />
              <span className="font-mono text-xs sm:text-sm">{balance?.coinBalance || 0}</span>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 p-2 sm:p-3 rounded-md bg-muted/50">
              <PointLogo type="ticket" className="w-5 h-5 sm:w-6 sm:h-6 flex-shrink-0" />
              <span className="font-mono text-xs sm:text-sm">{balance?.ticketBalance || 0}</span>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 p-2 sm:p-3 rounded-md bg-muted/50">
              <CustomIcon type="rewards" className="w-5 h-5 sm:w-6 sm:h-6 flex-shrink-0" />
              <span className="font-mono text-xs sm:text-sm">{totalRewards}</span>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 p-2 sm:p-3 rounded-md bg-muted/50">
              <CustomIcon type="tasks" className="w-5 h-5 sm:w-6 sm:h-6 flex-shrink-0" />
              <span className="font-mono text-xs sm:text-sm">{completedTasks}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    {levelUpStage && (
      <LevelUpDialog
        open={levelUpDialogOpen}
        onOpenChange={setLevelUpDialogOpen}
        stageName={levelUpStage.name}
        stageImageUrl={levelUpStage.imageUrl || "/avatar-default.png"}
        nextLevelXp={nextStage?.xpThreshold || null}
        progressPercentage={progressPercentage}
      />
    )}
    </>
  );
}
