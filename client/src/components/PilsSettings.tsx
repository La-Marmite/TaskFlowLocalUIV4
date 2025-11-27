import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Trash2, Plus, Pencil, MoreVertical, Upload } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CreateMedicationTypeDialog } from "@/components/CreateMedicationTypeDialog";
import { HexColorPicker } from "react-colorful";

interface MedicationType {
  id: string;
  name: string;
  imageUrl?: string;
  color?: string;
  composition?: string;
  prescription?: string;
  referenceDoses?: string;
  intakeTracking?: string;
  additionalDetails?: string;
  displayOrder: number;
}

interface DoseOption {
  id: string;
  name: string;
  displayOrder: number;
}

export function PilsSettings() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [createTypeDialogOpen, setCreateTypeDialogOpen] = useState(false);
  const [newDoseName, setNewDoseName] = useState("");
  const [editTypeDialog, setEditTypeDialog] = useState<{
    open: boolean;
    type?: MedicationType;
  }>({ open: false });
  const [editTypeForm, setEditTypeForm] = useState({
    name: "",
    color: "#10b981",
    composition: "",
    prescription: "",
    referenceDoses: "",
    intakeTracking: "",
    additionalDetails: "",
  });
  const [editSelectedImage, setEditSelectedImage] = useState<File | null>(null);
  const [editImagePreview, setEditImagePreview] = useState<string>("");

  const { data: chartColors } = useQuery({
    queryKey: ['/api/settings/pils_charts_colors'],
    queryFn: async () => {
      const res = await fetch('/api/settings/pils_charts_colors');
      if (!res.ok) {
        return {
          sleepAnalysis: "#9333ea",
          drugInteractions: "#3b82f6",
          pillOrganizer: "#10b981",
          qualitySleep: "#10b981",
          avgQuality: "#888888",
          stayAwakePositive: "#10b981",
          stayAwakeNegative: "#ef4444",
        };
      }
      const data = await res.json();
      return data.value;
    },
  });

  const [colors, setColors] = useState({
    sleepAnalysis: "#9333ea",
    drugInteractions: "#3b82f6",
    pillOrganizer: "#10b981",
    qualitySleep: "#10b981",
    avgQuality: "#888888",
    stayAwakePositive: "#10b981",
    stayAwakeNegative: "#ef4444",
  });

  useEffect(() => {
    if (chartColors) {
      setColors({
        sleepAnalysis: chartColors.sleepAnalysis || "#9333ea",
        drugInteractions: chartColors.drugInteractions || "#3b82f6",
        pillOrganizer: chartColors.pillOrganizer || "#10b981",
        qualitySleep: chartColors.qualitySleep || "#10b981",
        avgQuality: chartColors.avgQuality || "#888888",
        stayAwakePositive: chartColors.stayAwakePositive || "#10b981",
        stayAwakeNegative: chartColors.stayAwakeNegative || "#ef4444",
      });
    }
  }, [chartColors]);

  const { data: medicationTypes = [] } = useQuery<MedicationType[]>({
    queryKey: ["medication-types"],
    queryFn: async () => {
      const res = await fetch("/api/medication-types");
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
  });

  const { data: doseOptions = [] } = useQuery<DoseOption[]>({
    queryKey: ["dose-options"],
    queryFn: async () => {
      const res = await fetch("/api/dose-options");
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
  });

  const updateTypeMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<MedicationType> }) => {
      const res = await fetch(`/api/medication-types/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to update");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["medication-types"] });
      setEditTypeDialog({ open: false });
      toast({ title: "Type modifié avec succès" });
    },
    onError: (error: Error) => {
      toast({ 
        title: "Erreur", 
        description: error.message,
        variant: "destructive" 
      });
    },
  });

  const addDoseMutation = useMutation({
    mutationFn: async (name: string) => {
      const res = await fetch("/api/dose-options", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          displayOrder: doseOptions.length,
        }),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to add");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dose-options"] });
      setNewDoseName("");
      toast({ title: "Dose ajoutée avec succès" });
    },
    onError: (error: Error) => {
      toast({ 
        title: "Erreur", 
        description: error.message,
        variant: "destructive" 
      });
    },
  });

  const deleteTypeMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/medication-types/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["medication-types"] });
      toast({ title: "Type supprimé" });
    },
  });

  const deleteDoseMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/dose-options/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dose-options"] });
      toast({ title: "Dose supprimée" });
    },
  });

  const updateChartColorsMutation = useMutation({
    mutationFn: async (newColors: typeof colors) => {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          key: 'pils_charts_colors',
          value: newColors 
        }),
      });
      if (!res.ok) throw new Error('Failed to update colors');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/settings/pils_charts_colors'] });
      toast({ title: "Couleurs mises à jour!" });
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de mettre à jour les couleurs",
        variant: "destructive",
      });
    },
  });

  const handleColorChange = (chart: keyof typeof colors, color: string) => {
    setColors(prev => ({ ...prev, [chart]: color }));
  };

  const handleSaveColors = () => {
    updateChartColorsMutation.mutate(colors);
  };

  const handleResetColors = () => {
    const defaultColors = {
      sleepAnalysis: "#9333ea",
      drugInteractions: "#3b82f6",
      pillOrganizer: "#10b981",
      qualitySleep: "#10b981",
      avgQuality: "#888888",
      stayAwakePositive: "#10b981",
      stayAwakeNegative: "#ef4444",
    };
    setColors(defaultColors);
    updateChartColorsMutation.mutate(defaultColors);
  };

  const openEditTypeDialog = (type: MedicationType) => {
    setEditTypeForm({
      name: type.name,
      color: type.color || "#10b981",
      composition: type.composition || "",
      prescription: type.prescription || "",
      referenceDoses: type.referenceDoses || "",
      intakeTracking: type.intakeTracking || "",
      additionalDetails: type.additionalDetails || "",
    });
    setEditSelectedImage(null);
    setEditImagePreview(type.imageUrl || "");
    setEditTypeDialog({ open: true, type });
  };

  const handleEditImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setEditSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadImageMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("image", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      if (!res.ok) throw new Error("Échec du téléchargement de l'image");
      return res.json();
    },
  });

  const handleUpdateType = async () => {
    if (!editTypeDialog.type) return;
    
    let imageUrl: string | undefined;
    if (editSelectedImage) {
      try {
        const uploadResult = await uploadImageMutation.mutateAsync(editSelectedImage);
        imageUrl = uploadResult.url;
      } catch (error) {
        toast({
          title: "Erreur",
          description: "Échec du téléchargement de l'image",
          variant: "destructive",
        });
        return;
      }
    }

    updateTypeMutation.mutate({
      id: editTypeDialog.type.id,
      data: imageUrl ? { ...editTypeForm, imageUrl } : editTypeForm,
    });
  };

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Types de médicaments</h3>
        <div className="space-y-3">
          {medicationTypes.map((type) => (
            <div key={type.id} className="flex items-center justify-between p-2 rounded border">
              <span>{type.name}</span>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => openEditTypeDialog(type)}>
                    <Pencil className="h-4 w-4 mr-2" />
                    Modifier
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => deleteTypeMutation.mutate(type.id)}
                    className="text-destructive focus:text-destructive"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Supprimer
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ))}
          <div className="mt-4">
            <Button
              onClick={() => setCreateTypeDialogOpen(true)}
              className="w-full"
            >
              <Plus className="h-4 w-4 mr-2" />
              Créer un type
            </Button>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Options de dose</h3>
        <div className="space-y-3">
          {doseOptions.map((dose) => (
            <div key={dose.id} className="flex items-center justify-between p-2 rounded border">
              <span>{dose.name}</span>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => deleteDoseMutation.mutate(dose.id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
          <div className="flex gap-2 mt-4">
            <Input
              placeholder="Nouvelle dose..."
              value={newDoseName}
              onChange={(e) => setNewDoseName(e.target.value)}
            />
            <Button
              onClick={() => newDoseName && addDoseMutation.mutate(newDoseName)}
              disabled={!newDoseName}
            >
              <Plus className="h-4 w-4 mr-2" />
              Ajouter
            </Button>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Couleurs des graphiques</h3>
        <p className="text-sm text-muted-foreground mb-6">
          Personnalisez les couleurs des graphiques dans l'onglet Récapitulatif
        </p>
        <div className="space-y-6">
          <div className="space-y-3">
            <Label>Sleep Analysis</Label>
            <div className="flex gap-4">
              <div className="flex-1">
                <HexColorPicker color={colors.sleepAnalysis} onChange={(color) => handleColorChange('sleepAnalysis', color)} />
              </div>
              <div className="flex-1 flex flex-col gap-2">
                <Input
                  type="text"
                  value={colors.sleepAnalysis}
                  onChange={(e) => handleColorChange('sleepAnalysis', e.target.value)}
                  placeholder="#9333ea"
                />
                <div 
                  className="h-12 rounded-md border"
                  style={{ backgroundColor: colors.sleepAnalysis }}
                />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <Label>Drug Interactions</Label>
            <div className="flex gap-4">
              <div className="flex-1">
                <HexColorPicker color={colors.drugInteractions} onChange={(color) => handleColorChange('drugInteractions', color)} />
              </div>
              <div className="flex-1 flex flex-col gap-2">
                <Input
                  type="text"
                  value={colors.drugInteractions}
                  onChange={(e) => handleColorChange('drugInteractions', e.target.value)}
                  placeholder="#3b82f6"
                />
                <div 
                  className="h-12 rounded-md border"
                  style={{ backgroundColor: colors.drugInteractions }}
                />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <Label>Pill Organizer</Label>
            <div className="flex gap-4">
              <div className="flex-1">
                <HexColorPicker color={colors.pillOrganizer} onChange={(color) => handleColorChange('pillOrganizer', color)} />
              </div>
              <div className="flex-1 flex flex-col gap-2">
                <Input
                  type="text"
                  value={colors.pillOrganizer}
                  onChange={(e) => handleColorChange('pillOrganizer', e.target.value)}
                  placeholder="#10b981"
                />
                <div 
                  className="h-12 rounded-md border"
                  style={{ backgroundColor: colors.pillOrganizer }}
                />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <Label>Qualité du sommeil</Label>
            <div className="flex gap-4">
              <div className="flex-1">
                <HexColorPicker color={colors.qualitySleep} onChange={(color) => handleColorChange('qualitySleep', color)} />
              </div>
              <div className="flex-1 flex flex-col gap-2">
                <Input
                  type="text"
                  value={colors.qualitySleep}
                  onChange={(e) => handleColorChange('qualitySleep', e.target.value)}
                  placeholder="#10b981"
                />
                <div 
                  className="h-12 rounded-md border"
                  style={{ backgroundColor: colors.qualitySleep }}
                />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <Label>Qualité moyenne</Label>
            <div className="flex gap-4">
              <div className="flex-1">
                <HexColorPicker color={colors.avgQuality} onChange={(color) => handleColorChange('avgQuality', color)} />
              </div>
              <div className="flex-1 flex flex-col gap-2">
                <Input
                  type="text"
                  value={colors.avgQuality}
                  onChange={(e) => handleColorChange('avgQuality', e.target.value)}
                  placeholder="#888888"
                />
                <div 
                  className="h-12 rounded-md border"
                  style={{ backgroundColor: colors.avgQuality }}
                />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <Label>Stay Awake - Barres positives</Label>
            <div className="flex gap-4">
              <div className="flex-1">
                <HexColorPicker color={colors.stayAwakePositive} onChange={(color) => handleColorChange('stayAwakePositive', color)} />
              </div>
              <div className="flex-1 flex flex-col gap-2">
                <Input
                  type="text"
                  value={colors.stayAwakePositive}
                  onChange={(e) => handleColorChange('stayAwakePositive', e.target.value)}
                  placeholder="#10b981"
                />
                <div 
                  className="h-12 rounded-md border"
                  style={{ backgroundColor: colors.stayAwakePositive }}
                />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <Label>Stay Awake - Barres négatives</Label>
            <div className="flex gap-4">
              <div className="flex-1">
                <HexColorPicker color={colors.stayAwakeNegative} onChange={(color) => handleColorChange('stayAwakeNegative', color)} />
              </div>
              <div className="flex-1 flex flex-col gap-2">
                <Input
                  type="text"
                  value={colors.stayAwakeNegative}
                  onChange={(e) => handleColorChange('stayAwakeNegative', e.target.value)}
                  placeholder="#ef4444"
                />
                <div 
                  className="h-12 rounded-md border"
                  style={{ backgroundColor: colors.stayAwakeNegative }}
                />
              </div>
            </div>
          </div>

          <div className="flex gap-2 mt-6">
            <Button 
              onClick={handleSaveColors} 
              disabled={updateChartColorsMutation.isPending}
              className="flex-1"
            >
              Enregistrer
            </Button>
            <Button 
              variant="outline" 
              onClick={handleResetColors}
              disabled={updateChartColorsMutation.isPending}
              className="flex-1"
            >
              Réinitialiser
            </Button>
          </div>
        </div>
      </Card>

      <Dialog open={editTypeDialog.open} onOpenChange={(open) => setEditTypeDialog({ open })}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Modifier le type de médicament</DialogTitle>
            <DialogDescription>
              Ajoutez toutes les informations détaillées pour ce type de médicament
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="name">Nom du type</Label>
              <Input
                id="name"
                value={editTypeForm.name}
                onChange={(e) => setEditTypeForm({ ...editTypeForm, name: e.target.value })}
              />
            </div>

            <div>
              <Label>Couleur du type</Label>
              <div className="flex items-center gap-4">
                <div className="flex flex-col gap-2">
                  <HexColorPicker
                    color={editTypeForm.color}
                    onChange={(color) => setEditTypeForm({ ...editTypeForm, color })}
                    style={{ width: "200px", height: "150px" }}
                  />
                  <Input
                    value={editTypeForm.color}
                    onChange={(e) => setEditTypeForm({ ...editTypeForm, color: e.target.value })}
                    placeholder="#10b981"
                    className="font-mono"
                  />
                </div>
                <div
                  className="w-16 h-16 rounded-md border"
                  style={{ backgroundColor: editTypeForm.color }}
                />
              </div>
            </div>

            <div>
              <Label>Image du médicament</Label>
              <div className="mt-2 flex items-center gap-4">
                <label className="cursor-pointer">
                  <div className="flex items-center gap-2 px-4 py-2 border border-input rounded-md hover:bg-accent hover:text-accent-foreground transition-colors">
                    <Upload className="h-4 w-4" />
                    <span className="text-sm">
                      {editSelectedImage ? "Changer l'image" : editImagePreview ? "Modifier l'image" : "Télécharger une image"}
                    </span>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleEditImageChange}
                    className="hidden"
                  />
                </label>
                {editImagePreview && (
                  <img
                    src={editImagePreview}
                    alt="Aperçu"
                    className="h-16 w-16 rounded-md object-cover"
                  />
                )}
              </div>
            </div>

            <div>
              <Label htmlFor="composition">Composition du médicament</Label>
              <Textarea
                id="composition"
                placeholder="Substances actives, excipients..."
                value={editTypeForm.composition}
                onChange={(e) => setEditTypeForm({ ...editTypeForm, composition: e.target.value })}
                rows={2}
              />
              <p className="text-sm text-muted-foreground mt-1">
                Détaillez les composants du médicament
              </p>
            </div>

            <div>
              <Label htmlFor="prescription">Ordonnance</Label>
              <Textarea
                id="prescription"
                placeholder="Nom du médecin, date de prescription, durée du traitement..."
                value={editTypeForm.prescription}
                onChange={(e) => setEditTypeForm({ ...editTypeForm, prescription: e.target.value })}
                rows={2}
              />
              <p className="text-sm text-muted-foreground mt-1">
                Informations sur l'ordonnance et le prescripteur
              </p>
            </div>

            <div>
              <Label htmlFor="referenceDoses">Doses de référence</Label>
              <Textarea
                id="referenceDoses"
                placeholder="Ex: 1 comprimé matin et soir, 2ml toutes les 8h..."
                value={editTypeForm.referenceDoses}
                onChange={(e) => setEditTypeForm({ ...editTypeForm, referenceDoses: e.target.value })}
                rows={2}
              />
              <p className="text-sm text-muted-foreground mt-1">
                Posologie recommandée et fréquence
              </p>
            </div>

            <div>
              <Label htmlFor="intakeTracking">Suivi des prises</Label>
              <Textarea
                id="intakeTracking"
                placeholder="Observations sur les prises précédentes, effets constatés..."
                value={editTypeForm.intakeTracking}
                onChange={(e) => setEditTypeForm({ ...editTypeForm, intakeTracking: e.target.value })}
                rows={2}
              />
              <p className="text-sm text-muted-foreground mt-1">
                Historique et observations des prises
              </p>
            </div>

            <div>
              <Label htmlFor="additionalDetails">Détails supplémentaires</Label>
              <Textarea
                id="additionalDetails"
                placeholder="Précautions d'emploi, interactions, contre-indications..."
                value={editTypeForm.additionalDetails}
                onChange={(e) => setEditTypeForm({ ...editTypeForm, additionalDetails: e.target.value })}
                rows={2}
              />
              <p className="text-sm text-muted-foreground mt-1">
                Toute autre information pertinente
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setEditTypeDialog({ open: false })}
            >
              Annuler
            </Button>
            <Button
              type="button"
              onClick={handleUpdateType}
              disabled={updateTypeMutation.isPending}
            >
              Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <CreateMedicationTypeDialog
        open={createTypeDialogOpen}
        onOpenChange={setCreateTypeDialogOpen}
      />
    </div>
  );
}
