import { HumanCard } from "@/components/HumanCard";

export default function WalletPage() {
  return (
    <div className="p-3 sm:p-6 max-w-7xl mx-auto overflow-x-hidden">
      <div className="mb-4 sm:mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold">Dashboard</h1>
      </div>

      <div className="space-y-6">
        <div className="mb-6">
          <HumanCard />
        </div>

        <p className="text-center text-muted-foreground py-8">
          Système de graphiques en cours de reconstruction...
        </p>
      </div>
    </div>
  );
}
