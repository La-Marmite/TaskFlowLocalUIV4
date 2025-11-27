import { useState } from "react";
import { CategoryManager } from "@/components/CategoryManager";
import { SubcategoryManager } from "@/components/SubcategoryManager";
import { WheelItemManager } from "@/components/WheelItemManager";
import { CasinoFontSettings } from "@/components/CasinoFontSettings";
import { PointsManager } from "@/components/PointsManager";
import { EvolutionSettings } from "@/components/EvolutionSettings";
import { RewardManager } from "@/components/RewardManager";
import { SectionOrderSettings } from "@/components/SectionOrderSettings";
import { DashboardChartOrderSettings } from "@/components/DashboardChartOrderSettings";
import { SoundSettings } from "@/components/SoundSettings";
import { DashboardColorSettings } from "@/components/DashboardColorSettings";
import { PilsSettings } from "@/components/PilsSettings";
import { BackupsManager } from "@/components/BackupsManager";
import { SiteNameSettings } from "@/components/SiteNameSettings";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/ThemeProvider";
import { Upload, FileUp, Download } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { getCategories } from "@/lib/api";
import { useNotification } from "@/hooks/use-notification";
import { cn } from "@/lib/utils";

type SettingsSection = 
  | "general" 
  | "categories"
  | "subcategories" 
  | "points" 
  | "rewards" 
  | "evolution" 
  | "graphiques"
  | "wheel" 
  | "backups"
  | "export"
  | "sounds"
  | "pils";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { notify } = useNotification();
  const [activeSection, setActiveSection] = useState<SettingsSection>("general");
  const [isDragging, setIsDragging] = useState(false);

  const { data: categories = [] } = useQuery({
    queryKey: ['/api/categories'],
    queryFn: getCategories,
  });


  const handleExportCSV = () => {
    window.open('/api/export/csv', '_blank');
    notify({
      title: "✓ Export démarré!",
    });
  };

  const importCSVMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/import/csv', {
        method: 'POST',
        body: formData,
      });
      if (!res.ok) throw new Error('Import failed');
      return res.json();
    },
    onSuccess: (data: any) => {
      notify({
        title: "✓ Données importées!",
      });
      window.location.reload();
    },
    onError: (error: any) => {
      notify({
        title: "✗ Erreur d'import",
        variant: "destructive",
      });
    },
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      importCSVMutation.mutate(file);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.name.endsWith('.csv')) {
      importCSVMutation.mutate(file);
    } else {
      notify({
        title: "✗ Fichier invalide",
        variant: "destructive",
      });
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const menuItems = [
    { id: "general" as const, label: "General" },
    { id: "categories" as const, label: "Categories" },
    { id: "subcategories" as const, label: "Sous-catégories" },
    { id: "points" as const, label: "Logo" },
    { id: "rewards" as const, label: "Récompenses" },
    { id: "evolution" as const, label: "Évolution" },
    { id: "graphiques" as const, label: "Graphiques" },
    { id: "wheel" as const, label: "Casino" },
    { id: "backups" as const, label: "Sauvegardes" },
    { id: "export" as const, label: "Export / Import" },
    { id: "sounds" as const, label: "Sounds" },
    { id: "pils" as const, label: "Santé" },
  ];

  const renderContent = () => {
    switch (activeSection) {
      case "general":
        return (
          <div className="space-y-6">
            <SiteNameSettings />
            
            <Card className="p-4 sm:p-6">
              <h3 className="text-lg font-semibold mb-4">Appearance</h3>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="dark-mode">Dark Mode</Label>
                  <p className="text-sm text-muted-foreground">
                    Switch between light and dark theme
                  </p>
                </div>
                <Switch
                  id="dark-mode"
                  checked={theme === "dark"}
                  onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
                  data-testid="switch-dark-mode"
                />
              </div>
            </Card>

            <SectionOrderSettings />
          </div>
        );
      
      case "graphiques":
        return (
          <div className="space-y-6">
            <DashboardColorSettings />
            <DashboardChartOrderSettings />
          </div>
        );
      
      case "categories":
        return <CategoryManager categories={categories} />;
      
      case "subcategories":
        return <SubcategoryManager categories={categories} />;
      
      case "points":
        return <PointsManager />;
      
      case "rewards":
        return <RewardManager />;
      
      case "evolution":
        return <EvolutionSettings />;
      
      case "wheel":
        return (
          <div className="space-y-6">
            <CasinoFontSettings />
            <WheelItemManager />
          </div>
        );
      
      case "pils":
        return <PilsSettings />;
      
      case "backups":
        return <BackupsManager />;
      
      case "export":
        return (
          <Card className="p-4 sm:p-6">
            <h3 className="text-lg font-semibold mb-4">Export / Import CSV</h3>
            <p className="text-sm text-muted-foreground mb-6">
              Exportez toutes vos données au format CSV pour analyse, ou importez des données depuis un fichier CSV.
            </p>
            
            {/* Export Section */}
            <div className="space-y-4 mb-6">
              <div>
                <h4 className="font-medium mb-3">Exporter les données</h4>
                <Button
                  onClick={handleExportCSV}
                  className="w-full gap-2"
                  data-testid="button-export-csv"
                >
                  <Download className="w-4 h-4" />
                  Télécharger CSV
                </Button>
              </div>
            </div>

            {/* Import Section */}
            <div className="space-y-4">
              <div>
                <h4 className="font-medium mb-3">Importer les données</h4>
                
                {/* Drag & Drop Zone */}
                <div
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  className={cn(
                    "border-2 border-dashed rounded-lg p-8 text-center transition-colors",
                    isDragging ? "border-primary bg-primary/10" : "border-muted-foreground/25",
                    importCSVMutation.isPending && "opacity-50 pointer-events-none"
                  )}
                >
                  <FileUp className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground mb-4">
                    {importCSVMutation.isPending
                      ? "Import en cours..."
                      : "Glissez-déposez un fichier CSV ici"}
                  </p>
                  <p className="text-xs text-muted-foreground mb-4">ou</p>
                  
                  {/* File Input */}
                  <label htmlFor="csv-upload">
                    <input
                      id="csv-upload"
                      type="file"
                      accept=".csv"
                      onChange={handleFileSelect}
                      className="hidden"
                      disabled={importCSVMutation.isPending}
                    />
                    <Button
                      variant="outline"
                      className="gap-2"
                      onClick={() => document.getElementById('csv-upload')?.click()}
                      disabled={importCSVMutation.isPending}
                      type="button"
                    >
                      <Upload className="w-4 h-4" />
                      Sélectionner un fichier
                    </Button>
                  </label>
                </div>
              </div>
            </div>
          </Card>
        );
      
      case "sounds":
        return (
          <Card className="p-4 sm:p-6">
            <SoundSettings />
          </Card>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen p-3 sm:p-6">
      <h1 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-6">Settings</h1>

      <div className="flex flex-col lg:flex-row gap-4 sm:gap-6">
        {/* Navigation Sidebar */}
        <Card className="lg:w-80 flex-shrink-0 p-3 sm:p-4">
          <div className="mb-3 sm:mb-4 px-3 sm:px-4 py-2 bg-muted/50 rounded-lg">
            <h2 className="font-semibold text-sm sm:text-base">SouthFlow</h2>
          </div>
          <nav className="space-y-1">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={cn(
                  "w-full text-left px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg text-sm sm:text-base transition-colors",
                  activeSection === item.id
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                )}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </Card>

        {/* Content Area */}
        <div className="flex-1 min-w-0">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}
