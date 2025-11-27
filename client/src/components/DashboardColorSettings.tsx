import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useNotification } from "@/hooks/use-notification";
import { queryClient } from "@/lib/queryClient";

export function DashboardColorSettings() {
  const { notify } = useNotification();
  
  const { data: settings } = useQuery({
    queryKey: ['/api/settings/dashboard_colors'],
    queryFn: async () => {
      const res = await fetch('/api/settings/dashboard_colors');
      if (!res.ok) {
        return {
          jetons: "#fe2315",
          coins: "#EEAD00",
          xp: "#77BCFF",
        };
      }
      const data = await res.json();
      return data.value;
    },
  });

  const [colors, setColors] = useState({
    jetons: "#fe2315",
    coins: "#EEAD00",
    xp: "#77BCFF",
  });

  useEffect(() => {
    if (settings) {
      setColors({
        jetons: settings.jetons || "#fe2315",
        coins: settings.coins || "#EEAD00",
        xp: settings.xp || "#77BCFF",
      });
    }
  }, [settings]);

  const updateMutation = useMutation({
    mutationFn: async (newColors: typeof colors) => {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          key: 'dashboard_colors',
          value: newColors 
        }),
      });
      if (!res.ok) throw new Error('Failed to update colors');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/settings/dashboard_colors'] });
      queryClient.invalidateQueries({ queryKey: ['/api/wallet/transactions'] });
      notify({ title: "✓ Couleurs mises à jour!" });
    },
    onError: () => {
      notify({
        title: "✗ Erreur",
        variant: "destructive",
      });
    },
  });

  const handleColorChange = (asset: keyof typeof colors, color: string) => {
    setColors(prev => ({ ...prev, [asset]: color }));
  };

  const handleSave = () => {
    updateMutation.mutate(colors);
  };

  const handleReset = () => {
    const defaultColors = {
      jetons: "#fe2315",
      coins: "#EEAD00",
      xp: "#77BCFF",
    };
    setColors(defaultColors);
    updateMutation.mutate(defaultColors);
  };

  return (
    <Card className="p-4 sm:p-6">
      <h3 className="text-lg font-semibold mb-4">Couleurs des graphiques</h3>
      <p className="text-sm text-muted-foreground mb-6">
        Personnalisez les couleurs des assets dans les graphiques Spaghetti et en barres
      </p>
      
      <div className="space-y-4 mb-6">
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <Label htmlFor="color-jetons">Jetons</Label>
            <div className="flex items-center gap-2 mt-2">
              <Input
                id="color-jetons"
                type="color"
                value={colors.jetons}
                onChange={(e) => handleColorChange('jetons', e.target.value)}
                className="w-20 h-10 p-1 cursor-pointer"
              />
              <Input
                type="text"
                value={colors.jetons}
                onChange={(e) => handleColorChange('jetons', e.target.value)}
                className="flex-1 font-mono text-sm"
                placeholder="#fe2315"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex-1">
            <Label htmlFor="color-coins">Coins</Label>
            <div className="flex items-center gap-2 mt-2">
              <Input
                id="color-coins"
                type="color"
                value={colors.coins}
                onChange={(e) => handleColorChange('coins', e.target.value)}
                className="w-20 h-10 p-1 cursor-pointer"
              />
              <Input
                type="text"
                value={colors.coins}
                onChange={(e) => handleColorChange('coins', e.target.value)}
                className="flex-1 font-mono text-sm"
                placeholder="#EEAD00"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex-1">
            <Label htmlFor="color-xp">XP</Label>
            <div className="flex items-center gap-2 mt-2">
              <Input
                id="color-xp"
                type="color"
                value={colors.xp}
                onChange={(e) => handleColorChange('xp', e.target.value)}
                className="w-20 h-10 p-1 cursor-pointer"
              />
              <Input
                type="text"
                value={colors.xp}
                onChange={(e) => handleColorChange('xp', e.target.value)}
                className="flex-1 font-mono text-sm"
                placeholder="#77BCFF"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex gap-2">
        <Button onClick={handleSave} disabled={updateMutation.isPending}>
          Enregistrer
        </Button>
        <Button onClick={handleReset} variant="outline" disabled={updateMutation.isPending}>
          Réinitialiser
        </Button>
      </div>
    </Card>
  );
}
