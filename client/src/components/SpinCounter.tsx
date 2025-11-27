import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { getWheelMetrics } from "@/lib/api";

type Period = "day" | "week" | "month" | "all";

export function SpinCounter() {
  const [selectedPeriod, setSelectedPeriod] = useState<Period>("all");

  const { data: metrics } = useQuery({
    queryKey: ["/api/wheel/metrics", selectedPeriod],
    queryFn: () => getWheelMetrics(selectedPeriod === "all" ? undefined : selectedPeriod),
  });

  const periods: { value: Period; label: string }[] = [
    { value: "day", label: "Jour" },
    { value: "week", label: "Semaine" },
    { value: "month", label: "Mois" },
    { value: "all", label: "Depuis toujours" },
  ];

  return (
    <Card className="p-4 bg-gradient-to-br from-purple-50 to-indigo-50 dark:from-purple-950/20 dark:to-indigo-950/20 border-2 border-purple-200 dark:border-purple-800">
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <h4 className="text-sm font-medium text-purple-700 dark:text-purple-300 mb-1">
            Compteur SPEEN
          </h4>
          <p className="text-3xl font-bold font-mono text-purple-900 dark:text-purple-100">
            {metrics?.count ?? 0}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            spin{(metrics?.count ?? 0) > 1 ? "s" : ""} réalisé{(metrics?.count ?? 0) > 1 ? "s" : ""}
          </p>
        </div>
        
        <div className="flex gap-1">
          {periods.map((period) => (
            <button
              key={period.value}
              onClick={() => setSelectedPeriod(period.value)}
              className={`
                w-2 h-2 rounded-full transition-all
                ${selectedPeriod === period.value 
                  ? "bg-purple-600 dark:bg-purple-400 scale-125" 
                  : "bg-purple-300 dark:bg-purple-700 hover:bg-purple-400 dark:hover:bg-purple-600"
                }
              `}
              title={period.label}
              aria-label={period.label}
            />
          ))}
        </div>
      </div>
      
      <div className="mt-3 pt-3 border-t border-purple-200 dark:border-purple-800 flex gap-2 justify-end">
        {periods.map((period) => (
          <button
            key={period.value}
            onClick={() => setSelectedPeriod(period.value)}
            className={`
              text-xs px-2 py-1 rounded-md transition-all font-medium
              ${selectedPeriod === period.value
                ? "bg-purple-600 dark:bg-purple-500 text-white"
                : "bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 hover:bg-purple-200 dark:hover:bg-purple-800"
              }
            `}
          >
            {period.label}
          </button>
        ))}
      </div>
    </Card>
  );
}
