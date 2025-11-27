import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Folder, Download } from "lucide-react";

interface ExportObsidianDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onExport: (exportAll: boolean, vaultPath: string) => void;
  selectedCount: number;
}

export function ExportObsidianDialog({
  open,
  onOpenChange,
  onExport,
  selectedCount,
}: ExportObsidianDialogProps) {
  const [exportMode, setExportMode] = useState<"all" | "selected">("all");
  const [vaultPath, setVaultPath] = useState("/home/runner/ObsidianVault");

  useEffect(() => {
    if (selectedCount === 0 && exportMode === "selected") {
      setExportMode("all");
    }
  }, [selectedCount]);

  const handleExport = () => {
    onExport(exportMode === "all", vaultPath);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Folder className="w-5 h-5" />
            Exporter vers Obsidian
          </DialogTitle>
          <DialogDescription>
            Choisissez les notes à exporter et le chemin du vault Obsidian
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-3">
            <Label>Sélection des notes</Label>
            <RadioGroup
              value={exportMode}
              onValueChange={(value) => setExportMode(value as "all" | "selected")}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="all" id="export-all" />
                <Label htmlFor="export-all" className="cursor-pointer font-normal">
                  Exporter toutes les notes
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem 
                  value="selected" 
                  id="export-selected"
                  disabled={selectedCount === 0}
                />
                <Label 
                  htmlFor="export-selected" 
                  className={`cursor-pointer font-normal ${selectedCount === 0 ? "opacity-50" : ""}`}
                >
                  Exporter les notes sélectionnées ({selectedCount})
                </Label>
              </div>
            </RadioGroup>
          </div>

          <div className="space-y-2">
            <Label htmlFor="vault-path">Chemin du vault Obsidian</Label>
            <Input
              id="vault-path"
              value={vaultPath}
              onChange={(e) => setVaultPath(e.target.value)}
              placeholder="/chemin/vers/vault"
            />
            <p className="text-xs text-muted-foreground">
              Le dossier vault sera créé si il n'existe pas
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button onClick={handleExport}>
            <Download className="w-4 h-4 mr-2" />
            Exporter
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface ExportLocalDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onExport: (exportAll: boolean, format: "md" | "zip", customName?: string) => void;
  selectedCount: number;
}

export function ExportLocalDialog({
  open,
  onOpenChange,
  onExport,
  selectedCount,
}: ExportLocalDialogProps) {
  const [exportMode, setExportMode] = useState<"all" | "selected">("all");
  const [format, setFormat] = useState<"md" | "zip">("md");
  const [customName, setCustomName] = useState("");

  useEffect(() => {
    if (selectedCount === 0 && exportMode === "selected") {
      setExportMode("all");
    }
  }, [selectedCount]);

  const handleExport = () => {
    const shouldExportAll = exportMode === "all" || selectedCount === 0;
    onExport(shouldExportAll, format, customName || undefined);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Download className="w-5 h-5" />
            Export Local
          </DialogTitle>
          <DialogDescription>
            Exportez vos notes en local dans le format de votre choix
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-3">
            <Label>Sélection des notes</Label>
            <RadioGroup
              value={exportMode}
              onValueChange={(value) => setExportMode(value as "all" | "selected")}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="all" id="local-export-all" />
                <Label htmlFor="local-export-all" className="cursor-pointer font-normal">
                  Exporter toutes les notes
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem 
                  value="selected" 
                  id="local-export-selected"
                  disabled={selectedCount === 0}
                />
                <Label 
                  htmlFor="local-export-selected" 
                  className={`cursor-pointer font-normal ${selectedCount === 0 ? "opacity-50" : ""}`}
                >
                  Exporter les notes sélectionnées ({selectedCount})
                </Label>
              </div>
            </RadioGroup>
          </div>

          <div className="space-y-3">
            <Label>Format d'export</Label>
            <RadioGroup
              value={format}
              onValueChange={(value) => setFormat(value as "md" | "zip")}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="md" id="format-md" />
                <Label htmlFor="format-md" className="cursor-pointer font-normal">
                  Fichier .md
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="zip" id="format-zip" />
                <Label htmlFor="format-zip" className="cursor-pointer font-normal">
                  Archive .zip
                </Label>
              </div>
            </RadioGroup>
          </div>

          {format === "zip" && (
            <div className="space-y-2">
              <Label htmlFor="custom-name">
                Nom du fichier zip
              </Label>
              <Input
                id="custom-name"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="notes-export.zip"
              />
              <p className="text-xs text-muted-foreground">
                Laissez vide pour utiliser le nom par défaut
              </p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button onClick={handleExport}>
            <Download className="w-4 h-4 mr-2" />
            Exporter
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
