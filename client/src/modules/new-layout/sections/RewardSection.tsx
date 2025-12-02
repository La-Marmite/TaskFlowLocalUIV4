import { useState, useMemo, useEffect } from "react";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { getRewards, getWalletBalance, getRewardsWon, purchaseReward, type RewardWon } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { RewardCard } from "@/components/RewardCard";
import { PurchaseConfirmDialog } from "@/components/PurchaseConfirmDialog";
import { RewardUnlockDialog } from "@/components/RewardUnlockDialog";
import { ChevronLeft, ChevronRight, Search, Filter, X } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useNotification } from "@/hooks/use-notification";
import { useSound } from "@/hooks/use-sound";
import { PointLogo } from "@/components/PointLogo";
import type { Reward } from "@shared/schema";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export function RewardSection() {
  const { notify } = useNotification();
  const { playSound } = useSound();
  const queryClient = useQueryClient();
  const [shopPage, setShopPage] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSources, setSelectedSources] = useState<string[]>([]);
  const [purchaseDialogReward, setPurchaseDialogReward] = useState<Reward | null>(null);
  const [unlockedReward, setUnlockedReward] = useState<Reward | null>(null);

  const { data: allRewards = [] } = useQuery({
    queryKey: ['/api/rewards'],
    queryFn: getRewards,
  });

  const { data: walletBalance } = useQuery({
    queryKey: ['/api/wallet/balance'],
    queryFn: getWalletBalance,
  });

  const { data: rewardsWon = [] } = useQuery({
    queryKey: ['/api/rewards-won'],
    queryFn: getRewardsWon,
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

  const shopRewards = allRewards;
  const itemsPerPage = 8;
  const totalPages = Math.ceil(shopRewards.length / itemsPerPage);
  
  useEffect(() => {
    if (shopPage >= totalPages && totalPages > 0) {
      setShopPage(Math.max(0, totalPages - 1));
    }
  }, [shopRewards.length, totalPages]);

  const paginatedRewards = shopRewards.slice(
    shopPage * itemsPerPage,
    (shopPage + 1) * itemsPerPage
  );

  const uniqueSources = useMemo(() => 
    Array.from(new Set(rewardsWon.map(r => r.latestSource))),
    [rewardsWon]
  );

  const filteredWinPrize = useMemo(() => {
    let result = [...rewardsWon];
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter((reward) => 
        reward.name.toLowerCase().includes(query)
      );
    }
    
    if (selectedSources.length > 0) {
      result = result.filter((reward) => selectedSources.includes(reward.latestSource));
    }
    
    return result;
  }, [rewardsWon, searchQuery, selectedSources]);

  const globalTotals = useMemo(() => {
    return filteredWinPrize.reduce(
      (acc, reward) => ({
        tickets: acc.tickets + (reward.totalSpentTickets || 0),
        coins: acc.coins + (reward.totalSpentCoins || 0),
      }),
      { tickets: 0, coins: 0 }
    );
  }, [filteredWinPrize]);

  const toggleSource = (source: string) => {
    setSelectedSources(prev => 
      prev.includes(source) 
        ? prev.filter(s => s !== source)
        : [...prev, source]
    );
  };

  const clearAllFilters = () => {
    setSelectedSources([]);
    setSearchQuery("");
  };

  const hasActiveFilters = selectedSources.length > 0 || searchQuery !== "";

  return (
    <div className="p-3 sm:p-4 md:p-6 space-y-4 sm:space-y-6">
      <h2 className="text-xl sm:text-2xl font-bold">Récompenses</h2>

      {/* Section principale: Boutique - Limiter la largeur comme avant */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <Card className="p-3 sm:p-4 md:p-6">
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <h3 className="text-base sm:text-lg font-semibold">Boutique</h3>
            {totalPages > 1 && (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setShopPage(Math.max(0, shopPage - 1))}
                  disabled={shopPage === 0}
                  className="h-7 w-7 sm:h-8 sm:w-8 md:h-10 md:w-10"
                >
                  <ChevronLeft className="w-3 h-3 md:w-4 md:h-4" />
                </Button>
                <span className="text-xs md:text-sm text-muted-foreground">
                  {shopPage + 1} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setShopPage(Math.min(totalPages - 1, shopPage + 1))}
                  disabled={shopPage === totalPages - 1}
                  className="h-7 w-7 sm:h-8 sm:w-8 md:h-10 md:w-10"
                >
                  <ChevronRight className="w-3 h-3 md:w-4 md:h-4" />
                </Button>
              </div>
            )}
          </div>

          {shopRewards.length === 0 ? (
            <p className="text-muted-foreground text-center py-6 sm:py-8 text-sm sm:text-base">
              Aucune récompense disponible
            </p>
          ) : (
            <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3">
              {paginatedRewards.map((reward: any) => (
                <div key={reward.id}>
                  <RewardCard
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
                    pointType={reward.pointType}
                    userBalance={walletBalance}
                    onBuy={() => setPurchaseDialogReward(reward)}
                    hideIfOutOfStock={true}
                  />
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Win Prize - Grid 4x4 avec filtres */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Win Prize</h3>

        {/* Recherche et filtres */}
        <div className="mb-4 space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              type="text"
              placeholder="Rechercher..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="flex flex-wrap gap-2 items-center">
            {uniqueSources.length > 0 && (
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-2">
                    <Filter className="w-3 h-3" />
                    Source
                    {selectedSources.length > 0 && (
                      <Badge variant="secondary" className="ml-1 px-1.5 py-0 text-xs">
                        {selectedSources.length}
                      </Badge>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-64" align="start">
                  <div className="space-y-2">
                    <p className="text-sm font-medium mb-2">Filtrer par source</p>
                    {uniqueSources.map((source) => (
                      <div key={source} className="flex items-center gap-2">
                        <Checkbox
                          id={`source-${source}`}
                          checked={selectedSources.includes(source)}
                          onCheckedChange={() => toggleSource(source)}
                        />
                        <Label
                          htmlFor={`source-${source}`}
                          className="cursor-pointer flex-1 text-sm"
                        >
                          {source}
                        </Label>
                      </div>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>
            )}

            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearAllFilters}
                className="gap-2 text-muted-foreground"
              >
                <X className="w-3 h-3" />
                Effacer
              </Button>
            )}

            <div className="flex items-center gap-3 ml-auto">
              <span className="text-sm text-muted-foreground">
                {filteredWinPrize.length} récompense{filteredWinPrize.length > 1 ? 's' : ''}
              </span>
              {(globalTotals.tickets > 0 || globalTotals.coins > 0) && (
                <div className="flex items-center gap-2">
                  {globalTotals.tickets > 0 && (
                    <div className="flex items-center gap-1 text-sm font-medium">
                      <PointLogo type="ticket" className="w-4 h-4" />
                      <span>{globalTotals.tickets}</span>
                    </div>
                  )}
                  {globalTotals.coins > 0 && (
                    <div className="flex items-center gap-1 text-sm font-medium">
                      <PointLogo type="coin" className="w-4 h-4" />
                      <span>{globalTotals.coins}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Grid 4x4 (2 colonnes mobile, 4 colonnes desktop) */}
        {filteredWinPrize.length === 0 ? (
          <p className="text-muted-foreground text-center py-8">
            {hasActiveFilters ? "Aucune récompense trouvée" : "Aucune récompense gagnée"}
          </p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 max-h-[600px] overflow-y-auto">
            {filteredWinPrize.map((reward, index) => {
              const uniqueKey = reward.occurrences && reward.occurrences.length > 0 
                ? reward.occurrences[0].id 
                : `${reward.name}-${reward.latestDate}-${index}`;
              
              return (
                <Card
                  key={uniqueKey}
                  className="p-3 hover:shadow-lg transition-shadow"
                >
                  <div className="flex items-center gap-3">
                    {reward.imageUrl ? (
                      <img
                        src={reward.imageUrl}
                        alt={reward.name}
                        className="w-12 h-12 object-contain rounded flex-shrink-0"
                      />
                    ) : reward.emoji ? (
                      <span className="text-3xl flex-shrink-0">{reward.emoji}</span>
                    ) : (
                      <div
                        className="w-12 h-12 rounded flex items-center justify-center text-white font-bold flex-shrink-0"
                        style={{ backgroundColor: reward.color }}
                      >
                        {reward.name?.charAt(0) || '?'}
                      </div>
                    )}
                    
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm truncate">{reward.name}</h4>
                      <div className="flex items-center gap-1 flex-wrap mt-1">
                        <Badge variant="secondary" className="text-[10px]">
                          {reward.latestSource}
                        </Badge>
                        {reward.totalCount > 1 && (
                          <Badge variant="default" className="text-[10px]">
                            ×{reward.totalCount}
                          </Badge>
                        )}
                        {(reward.totalSpentTickets > 0 || reward.totalSpentCoins > 0) && (
                          <div className="flex items-center gap-1">
                            {reward.totalSpentTickets > 0 && (
                              <div className="flex items-center gap-0.5 text-[10px] font-medium">
                                <PointLogo type="ticket" className="w-3 h-3" />
                                <span>{reward.totalSpentTickets}</span>
                              </div>
                            )}
                            {reward.totalSpentCoins > 0 && (
                              <div className="flex items-center gap-0.5 text-[10px] font-medium">
                                <PointLogo type="coin" className="w-3 h-3" />
                                <span>{reward.totalSpentCoins}</span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </Card>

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

      <RewardUnlockDialog
        open={!!unlockedReward}
        onOpenChange={(open) => !open && setUnlockedReward(null)}
        reward={unlockedReward}
      />
    </div>
  );
}
