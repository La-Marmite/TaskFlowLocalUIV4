import { useState, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, MoreVertical, Pencil, Trash2, Upload, X } from "lucide-react";
import { getWheelItems, createWheelItem, updateWheelItem, deleteWheelItem, uploadWheelImage } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { InsertWheelItem, WheelItem } from "@shared/schema";

export function WheelItemManager() {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const editFileInputRef = useRef<HTMLInputElement>(null);
  
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [color, setColor] = useState("#FF6B6B");
  const [effect, setEffect] = useState("");
  const [rarityName, setRarityName] = useState("");
  const [percentage, setPercentage] = useState(10);
  const [uploading, setUploading] = useState(false);

  const [editingItem, setEditingItem] = useState<WheelItem | null>(null);
  const [editName, setEditName] = useState("");
  const [editEmoji, setEditEmoji] = useState("");
  const [editImageUrl, setEditImageUrl] = useState<string | null>(null);
  const [editColor, setEditColor] = useState("");
  const [editEffect, setEditEffect] = useState("");
  const [editRarityName, setEditRarityName] = useState("");
  const [editPercentage, setEditPercentage] = useState(10);
  const [editUploading, setEditUploading] = useState(false);

  const { data: items = [] } = useQuery({
    queryKey: ['/api/wheel-items'],
    queryFn: getWheelItems,
  });

  const createMutation = useMutation({
    mutationFn: createWheelItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/wheel-items'] });
      toast({ title: "Item ajouté à la roue!" });
      setName("");
      setEmoji("");
      setImageUrl(null);
      setColor("#FF6B6B");
      setEffect("");
      setRarityName("");
      setPercentage(10);
      if (fileInputRef.current) fileInputRef.current.value = "";
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de créer l'item",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<InsertWheelItem> }) =>
      updateWheelItem(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/wheel-items'] });
      toast({ title: "Item mis à jour!" });
      setEditingItem(null);
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de mettre à jour l'item",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteWheelItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/wheel-items'] });
      toast({ title: "Item supprimé!" });
    },
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, isEdit = false) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (isEdit) setEditUploading(true);
    else setUploading(true);

    try {
      const result = await uploadWheelImage(file);
      if (isEdit) {
        setEditImageUrl(result.imageUrl);
        setEditEmoji("");
      } else {
        setImageUrl(result.imageUrl);
        setEmoji("");
      }
      toast({ title: "Image uploadée avec succès!" });
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Échec de l'upload de l'image",
        variant: "destructive",
      });
    } finally {
      if (isEdit) setEditUploading(false);
      else setUploading(false);
    }
  };

  const handleCreate = () => {
    if (!name) return;
    if (!emoji && !imageUrl) {
      toast({
        title: "Erreur",
        description: "Veuillez ajouter un emoji ou une image",
        variant: "destructive",
      });
      return;
    }

    const item: InsertWheelItem = {
      name,
      emoji: emoji || null,
      imageUrl: imageUrl || null,
      color,
      effect: effect || null,
      rarityName: rarityName || null,
      percentage,
      isActive: true,
    };

    createMutation.mutate(item);
  };

  const handleEdit = (item: WheelItem) => {
    setEditingItem(item);
    setEditName(item.name);
    setEditEmoji(item.emoji || "");
    setEditImageUrl(item.imageUrl || null);
    setEditColor(item.color);
    setEditEffect(item.effect || "");
    setEditRarityName(item.rarityName || "");
    setEditPercentage(item.percentage ?? 10);
  };

  const handleUpdate = () => {
    if (!editingItem) return;
    if (!editName) return;
    if (!editEmoji && !editImageUrl) {
      toast({
        title: "Erreur",
        description: "Veuillez ajouter un emoji ou une image",
        variant: "destructive",
      });
      return;
    }

    updateMutation.mutate({
      id: editingItem.id,
      data: {
        name: editName,
        emoji: editEmoji || null,
        imageUrl: editImageUrl || null,
        color: editColor,
        effect: editEffect || null,
        rarityName: editRarityName || null,
        percentage: editPercentage,
      } as Partial<InsertWheelItem>,
    });
  };

  const clearImage = (isEdit = false) => {
    if (isEdit) {
      setEditImageUrl(null);
      if (!editEmoji) setEditEmoji("");
      if (editFileInputRef.current) editFileInputRef.current.value = "";
    } else {
      setImageUrl(null);
      if (!emoji) setEmoji("");
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4">Tutti Fruity - Récompenses personnalisables</h3>
      <p className="text-sm text-muted-foreground mb-6">
        Créez des récompenses personnalisées avec des emojis ou des images (PNG, JPEG, WEBP sans fond)
      </p>

      <div className="space-y-6">
        <div className="border rounded-lg p-4 space-y-4">
          <h4 className="font-medium">Ajouter un nouvel item</h4>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="item-name">Nom</Label>
              <Input
                id="item-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Bubblegum, Bonbon..."
                data-testid="input-item-name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="item-emoji">Emoji</Label>
              <Input
                id="item-emoji"
                value={emoji}
                onChange={(e) => setEmoji(e.target.value)}
                placeholder=""
                maxLength={2}
                disabled={!!imageUrl}
                data-testid="input-item-emoji"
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
                onChange={(e) => handleFileUpload(e, false)}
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
                  onClick={() => clearImage(false)}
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

          <div className="space-y-2">
            <Label htmlFor="item-color">Couleur</Label>
            <div className="flex gap-2">
              <Input
                id="item-color"
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-20"
                data-testid="input-item-color"
              />
              <Input
                value={color}
                onChange={(e) => setColor(e.target.value)}
                placeholder="#FF6B6B"
                data-testid="input-item-color-text"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="item-effect">Effet (optionnel)</Label>
            <Textarea
              id="item-effect"
              value={effect}
              onChange={(e) => setEffect(e.target.value)}
              placeholder="Ex: +5 points bonus, Pause de 10 min, etc."
              data-testid="input-item-effect"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="item-rarity-name">Nom de la rareté (optionnel)</Label>
              <Input
                id="item-rarity-name"
                value={rarityName}
                onChange={(e) => setRarityName(e.target.value)}
                placeholder="Ex: Rare, Ultra Rare, Commun..."
                data-testid="input-item-rarity-name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="item-percentage">Pourcentage de chance (%)</Label>
              <Input
                id="item-percentage"
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={percentage}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  setPercentage(isNaN(val) ? 10 : val);
                }}
                placeholder="10"
                data-testid="input-item-percentage"
              />
            </div>
          </div>

          <Button
            onClick={handleCreate}
            disabled={!name || createMutation.isPending || (!emoji && !imageUrl)}
            className="w-full"
            data-testid="button-create-wheel-item"
          >
            <Plus className="w-4 h-4 mr-2" />
            {createMutation.isPending ? "Ajout..." : "Ajouter à la roue"}
          </Button>
        </div>

        <div className="space-y-3">
          <h4 className="font-medium">Items actuels ({items.length})</h4>
          {items.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              Aucun item personnalisé. Les items par défaut seront utilisés.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {items.map((item: WheelItem) => (
                <div
                  key={item.id}
                  className="border rounded-lg p-3 flex items-center justify-between"
                  style={{ borderLeftWidth: '4px', borderLeftColor: item.color }}
                >
                  <div className="flex items-center gap-3">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.name} className="w-8 h-8 object-contain" />
                    ) : (
                      <span className="text-2xl">{item.emoji}</span>
                    )}
                    <div>
                      <div className="font-medium">{item.name}</div>
                      {item.effect && (
                        <div className="text-xs text-muted-foreground">{item.effect}</div>
                      )}
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        data-testid={`button-menu-item-${item.id}`}
                      >
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() => handleEdit(item)}
                        data-testid={`button-edit-item-${item.id}`}
                      >
                        <Pencil className="w-4 h-4 mr-2" />
                        Modifier
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => deleteMutation.mutate(item.id)}
                        className="text-destructive"
                        data-testid={`button-delete-item-${item.id}`}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Supprimer
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Dialog open={!!editingItem} onOpenChange={(open) => !open && setEditingItem(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Modifier l'item</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Nom</Label>
              <Input
                id="edit-name"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="Ex: Bubblegum, Bonbon..."
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-emoji">Emoji</Label>
              <Input
                id="edit-emoji"
                value={editEmoji}
                onChange={(e) => setEditEmoji(e.target.value)}
                placeholder=""
                maxLength={2}
                disabled={!!editImageUrl}
              />
            </div>

            <div className="space-y-2">
              <Label>Image (optionnel - remplace l'emoji)</Label>
              <div className="flex items-center gap-2">
                <input
                  ref={editFileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/jpg,image/webp"
                  onChange={(e) => handleFileUpload(e, true)}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => editFileInputRef.current?.click()}
                  disabled={editUploading}
                  className="flex-1"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  {editUploading ? "Upload..." : "Uploader une image"}
                </Button>
                {editImageUrl && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => clearImage(true)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                )}
              </div>
              {editImageUrl && (
                <div className="mt-2 p-2 border rounded flex items-center gap-2">
                  <img src={editImageUrl} alt="Preview" className="w-12 h-12 object-contain" />
                  <span className="text-sm text-muted-foreground">Image uploadée</span>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-color">Couleur</Label>
              <div className="flex gap-2">
                <Input
                  id="edit-color"
                  type="color"
                  value={editColor}
                  onChange={(e) => setEditColor(e.target.value)}
                  className="w-20"
                />
                <Input
                  value={editColor}
                  onChange={(e) => setEditColor(e.target.value)}
                  placeholder="#FF6B6B"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-effect">Effet (optionnel)</Label>
              <Textarea
                id="edit-effect"
                value={editEffect}
                onChange={(e) => setEditEffect(e.target.value)}
                placeholder="Ex: +5 points bonus, Pause de 10 min, etc."
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-rarity-name">Nom de la rareté (optionnel)</Label>
                <Input
                  id="edit-rarity-name"
                  value={editRarityName}
                  onChange={(e) => setEditRarityName(e.target.value)}
                  placeholder="Ex: Rare, Ultra Rare, Commun..."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-percentage">Pourcentage de chance (%)</Label>
                <Input
                  id="edit-percentage"
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  value={editPercentage}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setEditPercentage(isNaN(val) ? 10 : val);
                  }}
                  placeholder="10"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingItem(null)}>
              Annuler
            </Button>
            <Button
              onClick={handleUpdate}
              disabled={!editName || updateMutation.isPending || (!editEmoji && !editImageUrl)}
            >
              {updateMutation.isPending ? "Mise à jour..." : "Enregistrer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
