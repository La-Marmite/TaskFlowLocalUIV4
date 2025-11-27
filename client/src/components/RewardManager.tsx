import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { CreateRewardDialog } from "./CreateRewardDialog";
import { EditRewardDialog } from "./EditRewardDialog";
import { RewardCard } from "./RewardCard";
import { getRewards, deleteReward, getWalletBalance } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { useNotification } from "@/hooks/use-notification";
import type { Reward } from "@shared/schema";

export function RewardManager() {
  const { notify } = useNotification();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [selectedReward, setSelectedReward] = useState<Reward | null>(null);

  const { data: allRewards = [], isLoading } = useQuery({
    queryKey: ['/api/rewards'],
    queryFn: () => getRewards(true),
  });

  const { data: walletBalance } = useQuery({
    queryKey: ['/api/wallet/balance'],
    queryFn: getWalletBalance,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteReward,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/rewards'] });
      notify({ title: "✓ Supprimé!" });
    },
    onError: () => {
      notify({
        title: "✗ Erreur",
        variant: "destructive",
      });
    },
  });

  const coinRewards = allRewards.filter((r: any) => r.pointType === 'coin');

  return (
    <div className="space-y-4 sm:space-y-6">
      <Card className="p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 mb-4">
          <h3 className="text-base sm:text-lg font-semibold">Gestion des Récompenses</h3>
          <Button 
            onClick={() => setShowCreateDialog(true)} 
            data-testid="button-add-reward"
            size="sm"
            className="w-full sm:w-auto"
          >
            <Plus className="w-4 h-4 mr-2" />
            Ajouter
          </Button>
        </div>

        <p className="text-xs sm:text-sm text-muted-foreground mb-4">
          Créez et gérez vos récompenses avec des images personnalisées.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {coinRewards.length === 0 ? (
            <p className="text-xs sm:text-sm text-muted-foreground col-span-full text-center py-8">
              Aucune récompense disponible.
            </p>
          ) : (
            coinRewards.map((reward: any) => (
              <RewardCard
                key={reward.id}
                {...reward}
                pointType="coin"
                onEdit={() => {
                  setSelectedReward(reward);
                  setShowEditDialog(true);
                }}
                onDelete={() => deleteMutation.mutate(reward.id)}
                hideIfOutOfStock={false}
              />
            ))
          )}
        </div>
      </Card>

      <CreateRewardDialog 
        open={showCreateDialog} 
        onOpenChange={setShowCreateDialog} 
      />

      {selectedReward && (
        <EditRewardDialog
          open={showEditDialog}
          onOpenChange={setShowEditDialog}
          reward={selectedReward}
        />
      )}
    </div>
  );
}
