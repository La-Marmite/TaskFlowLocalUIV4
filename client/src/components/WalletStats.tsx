import { Card } from "@/components/ui/card";
import coinImage from "@assets/coin0_1759507264593.png";
import ticketImage from "@assets/Ticket Rouge_1759508287392.png";

interface WalletStatsProps {
  ticketBalance: number;
  coinBalance: number;
  ticketEarned: number;
  ticketSpent: number;
  coinEarned: number;
  coinSpent: number;
}

export function WalletStats({
  ticketBalance,
  coinBalance,
  ticketEarned,
  ticketSpent,
  coinEarned,
  coinSpent,
}: WalletStatsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-medium text-muted-foreground">Jeton Balance</h3>
          <img src={ticketImage} alt="Ticket" className="w-8 h-8" />
        </div>
        <p className="text-3xl font-bold font-mono mb-4" data-testid="text-ticket-balance">{ticketBalance}</p>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Earned</span>
            <span className="font-mono text-green-600 dark:text-green-400">+{ticketEarned}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Spent</span>
            <span className="font-mono text-red-600 dark:text-red-400">-{ticketSpent}</span>
          </div>
        </div>
      </Card>
      
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-medium text-muted-foreground">Coin Balance</h3>
          <img src={coinImage} alt="Coin" className="w-8 h-8" />
        </div>
        <p className="text-3xl font-bold font-mono mb-4" data-testid="text-coin-balance">{coinBalance}</p>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Earned</span>
            <span className="font-mono text-green-600 dark:text-green-400">+{coinEarned}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Spent</span>
            <span className="font-mono text-red-600 dark:text-red-400">-{coinSpent}</span>
          </div>
        </div>
      </Card>
    </div>
  );
}
