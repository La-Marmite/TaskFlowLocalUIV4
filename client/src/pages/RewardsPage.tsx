import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { RewardCard } from "@/components/RewardCard";
import { RewardWheel } from "@/components/RewardWheel";
import { PurchaseConfirmDialog } from "@/components/PurchaseConfirmDialog";
import { AddProgressionDialog } from "@/components/AddProgressionDialog";
import { RewardUnlockDialog } from "@/components/RewardUnlockDialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getRewards, purchaseReward, getWalletBalance } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { useNotification } from "@/hooks/use-notification";
import { useSound } from "@/hooks/use-sound";
import { PointLogo } from "@/components/PointLogo";
import type { Reward } from "@shared/schema";

export default function RewardsPage() {
  const { notify } = useNotification();
  const { playSound } = useSound();
  const [purchaseDialogReward, setPurchaseDialogReward] = useState<Reward | null>(null);
  const [progressionDialogReward, setProgressionDialogReward] = useState<Reward | null>(null);
  const [unlockedReward, setUnlockedReward] = useState<Reward | null>(null);
  
  const { data: allRewards = [], isLoading } = useQuery({
    queryKey: ['/api/rewards'],
    queryFn: getRewards,
  });

  const { data: walletBalance } = useQuery({
    queryKey: ['/api/wallet/balance'],
    queryFn: getWalletBalance,
  });

  const purchaseMutation = useMutation({
    mutationFn: ({ rewardId, reward }: { rewardId: string; reward: Reward }) => purchaseReward(rewardId),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/rewards'] });
      queryClient.invalidateQueries({ queryKey: ['/api/wallet/stats'] });
      queryClient.invalidateQueries({ queryKey: ['/api/wallet/balance'] });
      
      playSound('reward_purchase');
      setUnlockedReward(variables.reward);
      setPurchaseDialogReward(null);
    },
    onError: (error: any) => {
      const errorData = error?.response?.data || error?.data;
      if (errorData?.shortage) {
        notify({
          title: `Vous n'avez pas assez de ${errorData.pointTypeName}`,
          description: `Il vous manque ${errorData.shortage} ${errorData.pointTypeName} pour obtenir cette récompense.`,
          variant: "destructive",
        });
      } else {
        notify({
          title: "✗ Erreur",
          description: errorData?.error || "Une erreur est survenue",
          variant: "destructive",
        });
      }
      setPurchaseDialogReward(null);
    },
  });

  const coinRewards = allRewards.filter((r: any) => r.pointType === 'coin');

  if (isLoading) {
    return <div className="p-6">Chargement des récompenses...</div>;
  }

  return (
    <div className="p-3 sm:p-6 max-w-7xl mx-auto overflow-x-hidden">
      <div className="mb-4 sm:mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold">Récompenses</h1>
      </div>

      <Tabs defaultValue="coins" className="space-y-4 sm:space-y-6">
        <TabsList className="w-full sm:w-auto">
          <TabsTrigger value="coins" data-testid="tab-coins" className="gap-1 sm:gap-2 flex-1 sm:flex-initial text-sm sm:text-base">
            <PointLogo type="coin" className="w-4 h-4 sm:w-5 sm:h-5 object-contain" />
            <span className="hidden sm:inline">Rewards</span>
            <span className="sm:hidden">Coins</span>
          </TabsTrigger>
          <TabsTrigger value="wheel" data-testid="tab-wheel" className="gap-1 sm:gap-2 flex-1 sm:flex-initial text-sm sm:text-base">
            <PointLogo type="ticket" className="w-4 h-4 sm:w-5 sm:h-5 object-contain" />
            Tutti Fruity
          </TabsTrigger>
        </TabsList>

        <TabsContent value="coins">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {coinRewards.length === 0 ? (
              <p className="text-muted-foreground col-span-full text-center py-8">
                Aucune récompense disponible. Allez dans Settings → Récompenses pour en créer!
              </p>
            ) : (
              coinRewards.map((reward: Reward) => (
                <RewardCard
                  key={reward.id}
                  id={reward.id}
                  name={reward.name}
                  cost={reward.cost}
                  color={reward.color}
                  emoji={reward.emoji ?? undefined}
                  imageUrl={reward.imageUrl ?? undefined}
                  isInfinite={reward.isInfinite}
                  maxQuantity={reward.maxQuantity ?? undefined}
                  currentQuantity={reward.currentQuantity ?? undefined}
                  isProgressionEnabled={reward.isProgressionEnabled}
                  progressionCurrent={reward.progressionCurrent ?? undefined}
                  progressionGoal={reward.progressionGoal ?? undefined}
                  progressionColor1={reward.progressionColor1 ?? undefined}
                  progressionColor2={reward.progressionColor2 ?? undefined}
                  pointType="coin"
                  userBalance={walletBalance}
                  onBuy={() => setPurchaseDialogReward(reward)}
                  onAddProgression={() => setProgressionDialogReward(reward)}
                  hideIfOutOfStock={true}
                />
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="wheel">
          <div className="max-w-sm sm:max-w-md mx-auto">
            <RewardWheel />
          </div>
        </TabsContent>
      </Tabs>

      <PurchaseConfirmDialog
        open={!!purchaseDialogReward}
        onOpenChange={(open) => !open && setPurchaseDialogReward(null)}
        reward={purchaseDialogReward ? {
          id: purchaseDialogReward.id,
          name: purchaseDialogReward.name,
          emoji: purchaseDialogReward.emoji ?? undefined,
          imageUrl: purchaseDialogReward.imageUrl ?? undefined,
          cost: purchaseDialogReward.cost,
          pointType: purchaseDialogReward.pointType as "ticket" | "coin",
          color: purchaseDialogReward.color,
        } : null}
        onConfirm={() => purchaseDialogReward && purchaseMutation.mutate({ 
          rewardId: purchaseDialogReward.id, 
          reward: purchaseDialogReward 
        })}
        isPending={purchaseMutation.isPending}
        userBalance={walletBalance}
      />

      {progressionDialogReward && (
        <AddProgressionDialog
          open={!!progressionDialogReward}
          onOpenChange={(open) => !open && setProgressionDialogReward(null)}
          reward={progressionDialogReward}
          currentBalance={
            progressionDialogReward.pointType === 'coin' 
              ? (walletBalance?.coinBalance || 0)
              : (walletBalance?.ticketBalance || 0)
          }
          onUnlock={(reward) => {
            setProgressionDialogReward(null);
            setUnlockedReward(reward);
          }}
        />
      )}

      <RewardUnlockDialog
        open={!!unlockedReward}
        onOpenChange={(open) => !open && setUnlockedReward(null)}
        reward={unlockedReward}
      />
    </div>
  );
}
