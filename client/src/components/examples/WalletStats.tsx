import { WalletStats } from "../WalletStats";

export default function WalletStatsExample() {
  return (
    <WalletStats
      ticketBalance={125}
      coinBalance={380}
      ticketEarned={200}
      ticketSpent={75}
      coinEarned={500}
      coinSpent={120}
    />
  );
}
