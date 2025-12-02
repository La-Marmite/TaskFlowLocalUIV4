import { useState, useMemo, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { getRewardsWon, type RewardWon } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Calendar, Search, Filter, ArrowUpDown, X } from "lucide-react";
import { PointLogo } from "@/components/PointLogo";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

export function WinPrizeTab() {
  const [searchQuery, setSearchQuery] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('rewardsWonSearchQuery') || '';
    }
    return '';
  });
  
  const [selectedSources, setSelectedSources] = useState<string[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('rewardsWonSelectedSources');
      if (saved) return JSON.parse(saved);
    }
    return [];
  });
  
  const [sortBy, setSortBy] = useState<"date" | "name">(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('rewardsWonSortBy');
      if (saved) return saved as "date" | "name";
    }
    return 'date';
  });
  
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('rewardsWonSortOrder');
      if (saved) return saved as "asc" | "desc";
    }
    return 'desc';
  });
  
  const [historyDialogOpen, setHistoryDialogOpen] = useState(false);
  const [selectedReward, setSelectedReward] = useState<RewardWon | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('rewardsWonSearchQuery', searchQuery);
    }
  }, [searchQuery]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('rewardsWonSelectedSources', JSON.stringify(selectedSources));
    }
  }, [selectedSources]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('rewardsWonSortBy', sortBy);
    }
  }, [sortBy]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('rewardsWonSortOrder', sortOrder);
    }
  }, [sortOrder]);

  const { data: rewardsWon = [] } = useQuery({
    queryKey: ['/api/rewards-won'],
    queryFn: getRewardsWon,
  });

  const handleShowHistory = (reward: RewardWon) => {
    setSelectedReward(reward);
    setHistoryDialogOpen(true);
  };

  const filteredAndSortedRewards = useMemo(() => {
    let result = [...rewardsWon];
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter((reward) => 
        reward.name.toLowerCase().includes(query) ||
        reward.latestSource.toLowerCase().includes(query)
      );
    }
    
    if (selectedSources.length > 0) {
      result = result.filter((reward) => selectedSources.includes(reward.latestSource));
    }
    
    result.sort((a, b) => {
      let comparison = 0;
      
      if (sortBy === "date") {
        const dateA = new Date(a.latestDate).getTime();
        const dateB = new Date(b.latestDate).getTime();
        comparison = dateB - dateA;
      } else if (sortBy === "name") {
        comparison = a.name.localeCompare(b.name);
      }
      
      return sortOrder === "asc" ? -comparison : comparison;
    });
    
    return result;
  }, [rewardsWon, searchQuery, selectedSources, sortBy, sortOrder]);
  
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
  const uniqueSources = useMemo(() => Array.from(new Set(rewardsWon.map(r => r.latestSource))), [rewardsWon]);

  // Calculate global totals from filtered rewards
  const globalTotals = useMemo(() => {
    return filteredAndSortedRewards.reduce(
      (acc, reward) => ({
        tickets: acc.tickets + (reward.totalSpentTickets || 0),
        coins: acc.coins + (reward.totalSpentCoins || 0),
      }),
      { tickets: 0, coins: 0 }
    );
  }, [filteredAndSortedRewards]);

  return (
    <>
      {/* Search & Filters Bar */}
      <div className="mb-6 space-y-3">
        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            type="text"
            placeholder="Rechercher par nom ou source..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Filters & Sort Controls */}
        <div className="flex flex-wrap gap-2 items-center">
          {/* Source Filter */}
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

          {/* Sort Options */}
          <Select value={sortBy} onValueChange={(v: any) => setSortBy(v)}>
            <SelectTrigger className="w-[130px] h-9">
              <ArrowUpDown className="w-3 h-3 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="date">Par date</SelectItem>
              <SelectItem value="name">Par nom</SelectItem>
            </SelectContent>
          </Select>

          {/* Sort Order Toggle */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSortOrder(prev => prev === "asc" ? "desc" : "asc")}
            className="gap-2"
          >
            {sortOrder === "desc" ? "↓" : "↑"}
            {sortOrder === "desc" ? "Desc" : "Asc"}
          </Button>

          {/* Clear Filters */}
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

          {/* Results Count & Global Totals */}
          <div className="flex items-center gap-3 ml-auto">
            <span className="text-sm text-muted-foreground">
              {filteredAndSortedRewards.length} récompense{filteredAndSortedRewards.length > 1 ? 's' : ''}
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

      {/* Rewards List */}
      <div className="space-y-3">
        {filteredAndSortedRewards.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-muted-foreground">
              {hasActiveFilters ? "Aucune récompense trouvée avec ces filtres" : "Aucune récompense gagnée"}
            </p>
          </Card>
        ) : (
          filteredAndSortedRewards.map((reward, index) => (
            <Card
              key={`${reward.name}-${index}`}
              className="p-3 sm:p-4 hover-elevate relative overflow-hidden"
            >
              <div
                className="absolute left-0 top-0 bottom-0 w-1"
                style={{ backgroundColor: reward.color }}
              />
              <div className="pl-2 sm:pl-3 flex items-start gap-2 sm:gap-3">
                {/* Main Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-sm sm:text-base mb-2">
                        {reward.name}
                      </h3>
                      <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap mb-2">
                        <Badge variant="secondary" className="gap-1 text-[10px] sm:text-xs">
                          <span>{reward.latestSource}</span>
                        </Badge>
                        {reward.rarity && (
                          <Badge 
                            variant="outline" 
                            className="text-[10px] sm:text-xs capitalize"
                          >
                            {reward.rarity}
                          </Badge>
                        )}
                        {reward.totalCount > 1 && (
                          <Badge 
                            variant="default" 
                            className="text-[10px] sm:text-xs font-bold"
                          >
                            ×{reward.totalCount}
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
                        <div className="flex items-center gap-1">
                          <span>{format(new Date(reward.latestDate), 'dd/MM/yyyy HH:mm')}</span>
                        </div>
                        {/* Total spent for this reward */}
                        {(reward.totalSpentTickets > 0 || reward.totalSpentCoins > 0) && (
                          <div className="flex items-center gap-2">
                            {reward.totalSpentTickets > 0 && (
                              <div className="flex items-center gap-1 text-foreground font-medium">
                                <PointLogo type="ticket" className="w-3.5 h-3.5" />
                                <span>{reward.totalSpentTickets}</span>
                              </div>
                            )}
                            {reward.totalSpentCoins > 0 && (
                              <div className="flex items-center gap-1 text-foreground font-medium">
                                <PointLogo type="coin" className="w-3.5 h-3.5" />
                                <span>{reward.totalSpentCoins}</span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Calendar Button for History */}
                    {reward.totalCount > 1 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleShowHistory(reward)}
                        className="h-8 gap-1 flex-shrink-0"
                      >
                        <Calendar className="w-3 h-3" />
                        Historique
                      </Button>
                    )}
                  </div>
                </div>

                {/* Reward Icon */}
                <div className="flex flex-col items-center gap-1 flex-shrink-0">
                  {reward.imageUrl ? (
                    <img
                      src={reward.imageUrl}
                      alt={reward.name}
                      className="w-12 h-12 sm:w-16 sm:h-16 object-contain rounded"
                    />
                  ) : reward.emoji ? (
                    <span className="text-3xl sm:text-4xl">{reward.emoji}</span>
                  ) : (
                    <div 
                      className="w-12 h-12 sm:w-16 sm:h-16 rounded flex items-center justify-center text-white font-bold"
                      style={{ backgroundColor: reward.color }}
                    >
                      {reward.name.charAt(0)}
                    </div>
                  )}
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* History Dialog */}
      <Dialog open={historyDialogOpen} onOpenChange={setHistoryDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Historique: {selectedReward?.name}</DialogTitle>
            <DialogDescription>
              Total: {selectedReward?.totalCount} obtention{(selectedReward?.totalCount || 0) > 1 ? 's' : ''}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {selectedReward?.occurrences.map((occurrence, idx) => (
              <div 
                key={`${occurrence.id}-${idx}`}
                className="p-3 border rounded-lg"
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <div className="flex items-baseline gap-1.5">
                        <p className="text-base text-white font-medium capitalize">
                          {format(new Date(occurrence.date), 'EEEE d MMMM', { locale: fr })}
                        </p>
                        <span className="text-sm text-white/80">
                          {format(new Date(occurrence.date), 'HH:mm')}
                        </span>
                        <span className="text-xs text-white/60">
                          {format(new Date(occurrence.date), 'yyyy')}
                        </span>
                      </div>
                      {occurrence.multiplier > 1 && (
                        <Badge variant="outline" className="text-xs">
                          X{occurrence.multiplier}
                        </Badge>
                      )}
                    </div>
                  </div>
                  {occurrence.rarity && (
                    <Badge variant="secondary" className="text-xs capitalize">
                      {occurrence.rarity}
                    </Badge>
                  )}
                </div>

                {/* Progression bar for progression-enabled rewards */}
                {occurrence.isProgressionEnabled && occurrence.amount && occurrence.progressionGoal && (
                  <div className="mt-2 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">
                        Pièces dépensées: {occurrence.amount}
                      </span>
                      <span className="font-medium">
                        {occurrence.progressionPercentage}%
                      </span>
                    </div>
                    <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full transition-all duration-300"
                        style={{
                          width: `${occurrence.progressionPercentage}%`,
                          background: `linear-gradient(to right, ${occurrence.progressionColor1}, ${occurrence.progressionColor2})`,
                        }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Total cumulé: {occurrence.cumulativeAmount}/{occurrence.progressionGoal}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
