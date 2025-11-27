import { useState, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useMutation } from "@tanstack/react-query";
import { createReward, uploadCategoryImage } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { InsertReward } from "@shared/schema";
import { PointLogo } from "@/components/PointLogo";
import { Upload, X } from "lucide-react";

interface CreateRewardDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateRewardDialog({ open, onOpenChange }: CreateRewardDialogProps) {
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [color, setColor] = useState("#9C27B0");
  const [pointType, setPointType] = useState("coin");
  const [cost, setCost] = useState("10");
  const [xp, setXp] = useState("5");
  const [isInfinite, setIsInfinite] = useState(true);
  const [maxQuantity, setMaxQuantity] = useState("10");
  const [isProgressionEnabled, setIsProgressionEnabled] = useState(false);
  const [progressionGoal, setProgressionGoal] = useState("100");
  const [progressionColor1, setProgressionColor1] = useState("#3b82f6");
  const [progressionColor2, setProgressionColor2] = useState("#8b5cf6");
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const createMutation = useMutation({
    mutationFn: createReward,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/rewards'] });
      toast({ title: "Récompense créée!" });
      handleReset();
      onOpenChange(false);
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de créer la récompense",
        variant: "destructive",
      });
    },
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Image must be less than 5MB",
        variant: "destructive",
      });
      return;
    }

    setUploading(true);
    try {
      const { imageUrl: uploadedUrl } = await uploadCategoryImage(file);
      setImageUrl(uploadedUrl);
      setEmoji("");
      toast({ title: "Image uploaded!" });
    } catch (error) {
      toast({
        title: "Upload failed",
        description: "Failed to upload image",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const clearImage = () => {
    setImageUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleCreate = () => {
    if (!name) return;

    if (!emoji && !imageUrl) {
      toast({
        title: "Emoji ou image requis",
        description: "Veuillez ajouter un emoji ou une image pour la récompense",
        variant: "destructive",
      });
      return;
    }

    const reward: InsertReward = {
      name,
      emoji: emoji || null,
      imageUrl,
      color,
      pointType: pointType as "ticket" | "coin",
      cost: parseInt(cost),
      xp: parseFloat(xp),
      isInfinite,
      maxQuantity: isInfinite ? null : parseInt(maxQuantity),
      currentQuantity: isInfinite ? null : parseInt(maxQuantity),
      progress: 0,
      isProgressionEnabled,
      progressionCurrent: 0,
      progressionGoal: isProgressionEnabled ? parseInt(progressionGoal) : undefined,
      progressionColor1: isProgressionEnabled ? progressionColor1 : undefined,
      progressionColor2: isProgressionEnabled ? progressionColor2 : undefined,
    };

    createMutation.mutate(reward);
  };

  const handleReset = () => {
    setName("");
    setEmoji("");
    setImageUrl(null);
    setColor("#9C27B0");
    setPointType("coin");
    setCost("10");
    setXp("5");
    setIsInfinite(true);
    setMaxQuantity("10");
    setIsProgressionEnabled(false);
    setProgressionGoal("100");
    setProgressionColor1("#3b82f6");
    setProgressionColor2("#8b5cf6");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Créer une nouvelle récompense</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="reward-name">Nom de la récompense</Label>
            <Input
              id="reward-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Pause café, Sortie cinéma..."
              data-testid="input-reward-name"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="reward-emoji">Emoji</Label>
              <Input
                id="reward-emoji"
                value={emoji}
                onChange={(e) => setEmoji(e.target.value)}
                placeholder=""
                maxLength={2}
                data-testid="input-reward-emoji"
                disabled={!!imageUrl}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="reward-color">Couleur</Label>
              <Input
                id="reward-color"
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                data-testid="input-reward-color"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Image (optionnel - remplace l'emoji)</Label>
            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/webp"
                onChange={handleFileUpload}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="flex-1"
              >
                <Upload className="w-4 h-4 mr-2" />
                {uploading ? "Upload..." : "Uploader une image"}
              </Button>
              {imageUrl && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={clearImage}
                >
                  <X className="w-4 h-4" />
                </Button>
              )}
            </div>
            {imageUrl && (
              <div className="mt-2 p-2 border rounded flex items-center gap-2">
                <img src={imageUrl} alt="Preview" className="w-12 h-12 object-contain" />
                <span className="text-sm text-muted-foreground">Image uploadée</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="point-type">Type de points</Label>
              <Select value={pointType} onValueChange={setPointType}>
                <SelectTrigger id="point-type" data-testid="select-point-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ticket">
                    <div className="flex items-center gap-2">
                      <PointLogo type="ticket" className="w-4 h-4 object-contain" />
                      Ticket
                    </div>
                  </SelectItem>
                  <SelectItem value="coin">
                    <div className="flex items-center gap-2">
                      <PointLogo type="coin" className="w-4 h-4 object-contain" />
                      Coin
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="cost">Coût (points)</Label>
              <Input
                id="cost"
                type="number"
                min="1"
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                data-testid="input-reward-cost"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="xp">XP gagnés au déblocage</Label>
            <Input
              id="xp"
              type="number"
              min="0"
              step="1"
              value={xp}
              onChange={(e) => setXp(e.target.value)}
              placeholder="5"
              data-testid="input-reward-xp"
            />
            <p className="text-xs text-muted-foreground">
              L'utilisateur gagnera {xp} points d'expérience en débloquant cette récompense
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="availability">Disponibilité</Label>
              <Select value={isInfinite ? "infinite" : "limited"} onValueChange={(val) => setIsInfinite(val === "infinite")}>
                <SelectTrigger id="availability" data-testid="select-availability">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="infinite">♾️ Infini</SelectItem>
                  <SelectItem value="limited">📦 Limité</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {!isInfinite && (
              <div className="space-y-2">
                <Label htmlFor="max-quantity">Quantité maximale</Label>
                <Input
                  id="max-quantity"
                  type="number"
                  min="1"
                  value={maxQuantity}
                  onChange={(e) => setMaxQuantity(e.target.value)}
                  data-testid="input-max-quantity"
                />
              </div>
            )}
          </div>

          <div className="space-y-3 pt-2 border-t">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="progression-enabled">Système de progression</Label>
                <p className="text-xs text-muted-foreground">
                  Permettre l'ajout progressif de pièces
                </p>
              </div>
              <Switch
                id="progression-enabled"
                checked={isProgressionEnabled}
                onCheckedChange={setIsProgressionEnabled}
              />
            </div>

            {isProgressionEnabled && (
              <div className="space-y-3">
                <div className="space-y-2">
                  <Label htmlFor="progression-goal">Objectif de progression (pièces)</Label>
                  <Input
                    id="progression-goal"
                    type="number"
                    min="1"
                    value={progressionGoal}
                    onChange={(e) => setProgressionGoal(e.target.value)}
                    placeholder="Nombre de pièces à accumuler"
                  />
                  <p className="text-xs text-muted-foreground">
                    L'utilisateur devra accumuler {progressionGoal} pièces pour débloquer cette récompense
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="progression-color1">Couleur 1</Label>
                    <Input
                      id="progression-color1"
                      type="color"
                      value={progressionColor1}
                      onChange={(e) => setProgressionColor1(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="progression-color2">Couleur 2</Label>
                    <Input
                      id="progression-color2"
                      type="color"
                      value={progressionColor2}
                      onChange={(e) => setProgressionColor2(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          <Button
            onClick={handleCreate}
            disabled={!name || createMutation.isPending}
            className="w-full"
            data-testid="button-create-reward"
          >
            {createMutation.isPending ? "Création..." : "Créer la récompense"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
