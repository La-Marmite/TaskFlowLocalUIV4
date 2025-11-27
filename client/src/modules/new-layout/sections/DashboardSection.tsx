import { HumanCard } from "@/components/HumanCard";
import DynamicChart from "@/components/charts/DynamicChart";
import ChartWizard from "@/components/charts/ChartWizard";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { Plus } from "lucide-react";
import { useEffect, useState } from "react";

interface ChartConfig {
  id: string;
  key: string;
  name: string;
  displayOrder: number;
  isVisible: boolean;
}

export function DashboardSection() {
  const [charts, setCharts] = useState<ChartConfig[]>([]);
  const [isAdminDialogOpen, setIsAdminDialogOpen] = useState(false);
  const [editingChartId, setEditingChartId] = useState<string | null>(null);
  const [deleteChartId, setDeleteChartId] = useState<string | null>(null);
  const { toast } = useToast();

  const loadCharts = async () => {
    try {
      const res = await fetch('/api/charts');
      if (res.ok) {
        const data = await res.json();
        const activeCharts = data
          .filter((c: ChartConfig) => c.isVisible)
          .sort((a: ChartConfig, b: ChartConfig) => a.displayOrder - b.displayOrder);
        setCharts(activeCharts);
      }
    } catch (err) {
      console.error('Failed to load charts:', err);
    }
  };

  const handleEdit = (chartId: string) => {
    setEditingChartId(chartId);
    setIsAdminDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteChartId) return;

    try {
      const res = await fetch(`/api/charts/${deleteChartId}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        toast({
          title: "Graphique supprimé",
          description: "Le graphique a été supprimé avec succès.",
        });
        await loadCharts();
      } else {
        throw new Error('Failed to delete chart');
      }
    } catch (err) {
      console.error('Failed to delete chart:', err);
      toast({
        title: "Erreur",
        description: "Impossible de supprimer le graphique.",
        variant: "destructive",
      });
    } finally {
      setDeleteChartId(null);
    }
  };

  const handleExpand = (chartKey: string) => {
    console.log('Expand chart:', chartKey);
  };

  const handleDialogClose = (open: boolean) => {
    setIsAdminDialogOpen(open);
    if (!open) {
      setEditingChartId(null);
    }
  };

  useEffect(() => {
    loadCharts();
  }, []);

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <HumanCard />
      </div>

      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Graphiques</h2>
        <Button onClick={() => setIsAdminDialogOpen(true)} size="sm">
          <Plus className="h-4 w-4 mr-2" />
          Créer un graphique
        </Button>
      </div>

      {charts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {charts.map((chart) => (
            <DynamicChart
              key={chart.id}
              chartKey={chart.key}
              chartTitle={chart.name}
              onEdit={() => handleEdit(chart.id)}
              onDelete={() => setDeleteChartId(chart.id)}
              onExpand={() => handleExpand(chart.key)}
            />
          ))}
        </div>
      ) : (
        <p className="text-center text-muted-foreground py-8">
          Aucun graphique configuré. Utilisez l'interface d'administration pour créer des graphiques.
        </p>
      )}

      <ChartWizard
        open={isAdminDialogOpen}
        onOpenChange={handleDialogClose}
        chartId={editingChartId}
        onSuccess={loadCharts}
      />

      <AlertDialog open={!!deleteChartId} onOpenChange={(open) => !open && setDeleteChartId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer ce graphique ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. Le graphique sera définitivement supprimé.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
