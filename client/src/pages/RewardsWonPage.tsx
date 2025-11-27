import { WinPrizeTab } from "@/components/WinPrizeTab";

export default function RewardsWonPage() {
  return (
    <div className="p-3 sm:p-6 max-w-7xl mx-auto">
      <div className="mb-4 sm:mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold mb-2">Reward Wins</h1>
        <p className="text-sm text-muted-foreground">
          Historique de toutes vos récompenses
        </p>
      </div>
      <WinPrizeTab />
    </div>
  );
}
