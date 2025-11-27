import { useState, useRef, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useMutation } from "@tanstack/react-query";
import { updateReward, uploadCategoryImage } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Reward } from "@shared/schema";
import { PointLogo } from "@/components/PointLogo";
import { Upload, X } from "lucide-react";

interface EditRewardDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reward: Reward;
}

export function EditRewardDialog({ open, onOpenChange, reward }: EditRewardDialogProps) {
  const { toast } = useToast();
  const [name, setName] = useState(reward.name);
  const [emoji, setEmoji] = useState(reward.emoji || "");
  const [imageUrl, setImageUrl] = useState<string | null>(reward.imageUrl);
  const [color, setColor] = useState(reward.color);
  const [pointType, setPointType] = useState(reward.pointType);
  const [cost, setCost] = useState(String(reward.cost));
  const [xp, setXp] = useState(String(reward.xp));
  const [isInfinite, setIsInfinite] = useState(reward.isInfinite);
  const [maxQuantity, setMaxQuantity] = useState(String(reward.maxQuantity || 10));
  const [isProgressionEnabled, setIsProgressionEnabled] = useState(reward.isProgressionEnabled || false);
  const [progressionGoal, setProgressionGoal] = useState(String(reward.progressionGoal || 100));
  const [progressionColor1, setProgressionColor1] = useState(reward.progressionColor1 || "#3b82f6");
  const [progressionColor2, setProgressionColor2] = useState(reward.progressionColor2 || "#8b5cf6");
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setName(reward.name);
      setEmoji(reward.emoji || "");
      setImageUrl(reward.imageUrl);
      setColor(reward.color);
      setPointType(reward.pointType);
      setCost(String(reward.cost));
      setXp(String(reward.xp));
      setIsInfinite(reward.isInfinite);
      setMaxQuantity(String(reward.maxQuantity || 10));
      setIsProgressionEnabled(reward.isProgressionEnabled || false);
      setProgressionGoal(String(reward.progressionGoal || 100));
      setProgressionColor1(reward.progressionColor1 || "#3b82f6");
      setProgressionColor2(reward.progressionColor2 || "#8b5cf6");
    }
  }, [open, reward]);

  const updateMutation = useMutation({
    mutationFn: (data: any) => updateReward(reward.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/rewards'] });
      toast({ title: "Récompense modifiée!" });
      onOpenChange(false);
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de modifier la récompense",
        variant: "destructive",
      });
    },
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "Fichier trop lourd",
        description: "L'image doit faire moins de 5MB",
        variant: "destructive",
      });
      return;
    }

    setUploading(true);
    try {
      const { imageUrl: uploadedUrl } = await uploadCategoryImage(file);
      setImageUrl(uploadedUrl);
      setEmoji("");
      toast({ title: "Image uploadée!" });
    } catch (error) {
      toast({
        title: "Échec de l'upload",
        description: "Impossible d'uploader l'image",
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

  const handleUpdate = () => {
    if (!name) return;

    if (!emoji && !imageUrl) {
      toast({
        title: "Emoji ou image requis",
        description: "Veuillez ajouter un emoji ou une image pour la récompense",
        variant: "destructive",
      });
      return;
    }

    const updatedReward = {
      name,
      emoji: emoji || null,
      imageUrl,
      color,
      pointType: pointType as "ticket" | "coin",
      cost: parseInt(cost),
      xp: parseFloat(xp),
      isInfinite,
      maxQuantity: isInfinite ? null : parseInt(maxQuantity),
      currentQuantity: isInfinite ? null : (reward.currentQuantity || parseInt(maxQuantity)),
      isProgressionEnabled,
      progressionGoal: isProgressionEnabled ? parseInt(progressionGoal) : undefined,
      progressionColor1: isProgressionEnabled ? progressionColor1 : undefined,
      progressionColor2: isProgressionEnabled ? progressionColor2 : undefined,
    };

    updateMutation.mutate(updatedReward);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Modifier la récompense</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="reward-name">Nom de la récompense</Label>
            <Input
              id="reward-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Pause café, Sortie cinéma..."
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
                <SelectTrigger id="point-type">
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
            />
            <p className="text-xs text-muted-foreground">
              L'utilisateur gagnera {xp} points d'expérience en débloquant cette récompense
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="availability">Disponibilité</Label>
              <Select value={isInfinite ? "infinite" : "limited"} onValueChange={(val) => setIsInfinite(val === "infinite")}>
                <SelectTrigger id="availability">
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
            onClick={handleUpdate}
            disabled={!name || updateMutation.isPending}
            className="w-full"
          >
            {updateMutation.isPending ? "Modification..." : "Modifier la récompense"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
