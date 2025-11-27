import { useQuery, useMutation } from "@tanstack/react-query";
import { getDashboardCharts, updateDashboardChart } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { GripVertical } from "lucide-react";
import { useNotification } from "@/hooks/use-notification";

interface DashboardChart {
  id: string;
  key: string;
  title: string;
  isVisible: boolean;
  displayOrder: number;
  canHide: boolean;
}

export function DashboardChartOrderSettings() {
  const { notify } = useNotification();

  const { data: charts = [], refetch } = useQuery({
    queryKey: ["dashboard-charts"],
    queryFn: getDashboardCharts,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<DashboardChart> }) =>
      updateDashboardChart(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard-charts"] });
      refetch();
      notify({ title: "✓ Graphique mis à jour!" });
    },
  });

  const moveChart = async (index: number, direction: "up" | "down") => {
    const sortedCharts = [...charts].sort((a, b) => a.displayOrder - b.displayOrder);
    const targetIndex = direction === "up" ? index - 1 : index + 1;

    if (targetIndex < 0 || targetIndex >= sortedCharts.length) return;

    const currentChart = sortedCharts[index];
    const targetChart = sortedCharts[targetIndex];

    await Promise.all([
      updateMutation.mutateAsync({
        id: currentChart.id,
        data: { displayOrder: targetChart.displayOrder },
      }),
      updateMutation.mutateAsync({
        id: targetChart.id,
        data: { displayOrder: currentChart.displayOrder },
      }),
    ]);
  };

  const toggleVisibility = async (chart: DashboardChart) => {
    await updateMutation.mutateAsync({
      id: chart.id,
      data: { isVisible: !chart.isVisible },
    });
  };

  const sortedCharts = [...charts].sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Ordre et visibilité des graphiques</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Réorganisez et masquez/affichez les graphiques du Dashboard selon vos préférences.
        </p>

        <div className="space-y-2">
          {sortedCharts.map((chart, index) => (
            <div
              key={chart.id}
              className={`flex items-center gap-3 p-3 border rounded-lg ${
                chart.isVisible ? "bg-card" : "bg-secondary/20 opacity-60"
              }`}
            >
              <div className="flex flex-col gap-1">
                <button
                  onClick={() => moveChart(index, "up")}
                  disabled={index === 0}
                  className="p-0.5 hover:bg-accent rounded disabled:opacity-30"
                >
                  <GripVertical className="w-4 h-4" />
                </button>
                <button
                  onClick={() => moveChart(index, "down")}
                  disabled={index === sortedCharts.length - 1}
                  className="p-0.5 hover:bg-accent rounded disabled:opacity-30"
                >
                  <GripVertical className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{chart.title}</p>
                <p className="text-xs text-muted-foreground truncate">
                  {chart.key} - Position {index + 1}
                </p>
              </div>

              {chart.canHide && (
                <div className="flex items-center gap-2">
                  <Label htmlFor={`chart-${chart.id}`} className="text-sm whitespace-nowrap">
                    Visible
                  </Label>
                  <Switch
                    id={`chart-${chart.id}`}
                    checked={chart.isVisible}
                    onCheckedChange={() => toggleVisibility(chart)}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
