import { useState, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, X, Upload, MoreVertical, Edit, Trash2 } from "lucide-react";
import { HexColorPicker } from "react-colorful";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { createCategory, updateCategory, deleteCategory, uploadCategoryImage } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Category, InsertCategory } from "@shared/schema";

interface CategoryManagerProps {
  categories: Category[];
}

export function CategoryManager({ categories }: CategoryManagerProps) {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const editFileInputRef = useRef<HTMLInputElement>(null);

  const [newCategory, setNewCategory] = useState({
    name: "",
    emoji: "",
    imageUrl: null as string | null,
    color: "#9C27B0",
    subcategory: "",
    defaultXp: 10,
  });
  const [uploading, setUploading] = useState(false);

  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [editUploading, setEditUploading] = useState(false);

  const createMutation = useMutation({
    mutationFn: createCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/categories'] });
      toast({ title: "Category created!" });
      setNewCategory({ name: "", emoji: "", imageUrl: null, color: "#9C27B0", subcategory: "", defaultXp: 10 });
      if (fileInputRef.current) fileInputRef.current.value = "";
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => updateCategory(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/categories'] });
      toast({ title: "Catégorie mise à jour!" });
      setEditingCategory(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/categories'] });
      toast({ title: "Category deleted!" });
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
      const { imageUrl } = await uploadCategoryImage(file);
      setNewCategory({ ...newCategory, imageUrl, emoji: "" });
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
    setNewCategory({ ...newCategory, imageUrl: null, emoji: "" });
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleEditFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingCategory) return;

    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "Fichier trop lourd",
        description: "L'image doit faire moins de 5MB",
        variant: "destructive",
      });
      return;
    }

    setEditUploading(true);
    try {
      const { imageUrl } = await uploadCategoryImage(file);
      setEditingCategory({ ...editingCategory, imageUrl, emoji: null });
      toast({ title: "Image uploadée!" });
    } catch (error) {
      toast({
        title: "Échec de l'upload",
        description: "Impossible d'uploader l'image",
        variant: "destructive",
      });
    } finally {
      setEditUploading(false);
    }
  };

  const clearEditImage = () => {
    if (editingCategory) {
      setEditingCategory({ ...editingCategory, imageUrl: null, emoji: "" });
      if (editFileInputRef.current) editFileInputRef.current.value = "";
    }
  };

  const handleUpdateCategory = () => {
    if (!editingCategory || !editingCategory.name) return;
    if (!editingCategory.emoji && !editingCategory.imageUrl) {
      toast({
        title: "Emoji ou image requis",
        description: "Veuillez ajouter un emoji ou uploader une image",
        variant: "destructive",
      });
      return;
    }

    const category: InsertCategory = {
      name: editingCategory.name,
      emoji: editingCategory.emoji || null,
      imageUrl: editingCategory.imageUrl || null,
      color: editingCategory.color,
      subcategories: editingCategory.subcategories || [],
      defaultXp: editingCategory.defaultXp,
    };

    updateMutation.mutate({ id: editingCategory.id, data: category });
  };

  const handleAddCategory = () => {
    if (!newCategory.name) return;
    if (!newCategory.emoji && !newCategory.imageUrl) {
      toast({
        title: "Emoji or image required",
        description: "Please add an emoji or upload an image",
        variant: "destructive",
      });
      return;
    }

    const category: InsertCategory = {
      name: newCategory.name,
      emoji: newCategory.emoji || null,
      imageUrl: newCategory.imageUrl || null,
      color: newCategory.color,
      subcategories: newCategory.subcategory ? [newCategory.subcategory] : [],
      defaultXp: newCategory.defaultXp,
    };

    createMutation.mutate(category);
  };

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Create New Category</h3>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="cat-name">Category Name</Label>
              <Input
                id="cat-name"
                value={newCategory.name}
                onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                placeholder="Enter category name"
                data-testid="input-category-name"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="cat-emoji">Emoji</Label>
              <Input
                id="cat-emoji"
                value={newCategory.emoji}
                onChange={(e) => setNewCategory({ ...newCategory, emoji: e.target.value })}
                placeholder=""
                maxLength={2}
                data-testid="input-category-emoji"
                disabled={!!newCategory.imageUrl}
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
              {newCategory.imageUrl && (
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
            {newCategory.imageUrl && (
              <div className="mt-2 p-2 border rounded flex items-center gap-2">
                <img src={newCategory.imageUrl} alt="Preview" className="w-12 h-12 object-contain" />
                <span className="text-sm text-muted-foreground">Image uploadée</span>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label>Color Picker</Label>
            <HexColorPicker
              color={newCategory.color}
              onChange={(color) => setNewCategory({ ...newCategory, color })}
            />
            <div className="flex items-center gap-2 mt-2">
              <div
                className="w-10 h-10 rounded-md border"
                style={{ backgroundColor: newCategory.color }}
              />
              <Input
                value={newCategory.color}
                onChange={(e) => setNewCategory({ ...newCategory, color: e.target.value })}
                className="font-mono"
                data-testid="input-category-color"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="cat-sub">Subcategory (Optional)</Label>
            <Input
              id="cat-sub"
              value={newCategory.subcategory}
              onChange={(e) => setNewCategory({ ...newCategory, subcategory: e.target.value })}
              placeholder="Enter subcategory"
              data-testid="input-subcategory"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="cat-default-xp">XP par défaut</Label>
            <Input
              id="cat-default-xp"
              type="number"
              value={newCategory.defaultXp}
              onChange={(e) => {
                const value = e.target.value === '' ? 0 : parseFloat(e.target.value);
                setNewCategory({ ...newCategory, defaultXp: isNaN(value) ? 0 : value });
              }}
              placeholder="10"
              min="0"
              step="0.01"
              data-testid="input-default-xp"
            />
            <p className="text-xs text-muted-foreground">
              Les tâches créées avec cette catégorie auront cette valeur XP par défaut (modifiable)
            </p>
          </div>

          <Button
            onClick={handleAddCategory}
            className="w-full gap-2"
            data-testid="button-add-category"
            disabled={!newCategory.name || createMutation.isPending}
          >
            <Plus className="w-4 h-4" />
            Add Category
          </Button>
        </div>
      </Card>

      <div className="space-y-3">
        <h3 className="text-lg font-semibold">Existing Categories</h3>
        {categories.map((cat) => (
          <Card key={cat.id} className="p-4">
            {editingCategory?.id === cat.id ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-semibold">Modifier la catégorie</h4>
                  <Button variant="ghost" size="sm" onClick={() => setEditingCategory(null)}>
                    <X className="w-4 h-4" />
                  </Button>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Nom de la catégorie</Label>
                    <Input
                      value={editingCategory.name}
                      onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                      placeholder="Nom de la catégorie"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Emoji</Label>
                    <Input
                      value={editingCategory.emoji || ""}
                      onChange={(e) => setEditingCategory({ ...editingCategory, emoji: e.target.value })}
                      placeholder=""
                      maxLength={2}
                      disabled={!!editingCategory.imageUrl}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Image (optionnel - remplace l'emoji)</Label>
                  <div className="flex items-center gap-2">
                    <input
                      ref={editFileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/jpg,image/webp"
                      onChange={handleEditFileUpload}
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
                    {editingCategory.imageUrl && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={clearEditImage}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                  {editingCategory.imageUrl && (
                    <div className="mt-2 p-2 border rounded flex items-center gap-2">
                      <img src={editingCategory.imageUrl} alt="Preview" className="w-12 h-12 object-contain" />
                      <span className="text-sm text-muted-foreground">Image uploadée</span>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Couleur</Label>
                  <HexColorPicker
                    color={editingCategory.color}
                    onChange={(color) => setEditingCategory({ ...editingCategory, color })}
                  />
                  <div className="flex items-center gap-2 mt-2">
                    <div
                      className="w-10 h-10 rounded-md border"
                      style={{ backgroundColor: editingCategory.color }}
                    />
                    <Input
                      value={editingCategory.color}
                      onChange={(e) => setEditingCategory({ ...editingCategory, color: e.target.value })}
                      className="font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Sous-catégories (séparées par virgules)</Label>
                  <Input
                    value={editingCategory.subcategories?.join(", ") || ""}
                    onChange={(e) => setEditingCategory({
                      ...editingCategory,
                      subcategories: e.target.value ? e.target.value.split(",").map(s => s.trim()) : []
                    })}
                    placeholder="Sous-catégorie 1, Sous-catégorie 2"
                  />
                </div>

                <div className="space-y-2">
                  <Label>XP par défaut</Label>
                  <Input
                    type="number"
                    value={editingCategory.defaultXp}
                    onChange={(e) => {
                      const value = e.target.value === '' ? 0 : parseFloat(e.target.value);
                      setEditingCategory({
                        ...editingCategory,
                        defaultXp: isNaN(value) ? 0 : value
                      });
                    }}
                    placeholder="10"
                    min="0"
                    step="0.01"
                  />
                  <p className="text-xs text-muted-foreground">
                    Les tâches créées avec cette catégorie auront cette valeur XP par défaut
                  </p>
                </div>

                <Button
                  onClick={handleUpdateCategory}
                  className="w-full"
                  disabled={!editingCategory.name || updateMutation.isPending}
                >
                  Sauvegarder les modifications
                </Button>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-md flex items-center justify-center text-2xl"
                    style={{ backgroundColor: `${cat.color}30` }}
                  >
                    {cat.imageUrl ? (
                      <img src={cat.imageUrl} alt={cat.name} className="w-8 h-8 object-contain" />
                    ) : (
                      cat.emoji
                    )}
                  </div>
                  <div>
                    <h4 className="font-medium">{cat.name}</h4>
                    {cat.subcategories && cat.subcategories.length > 0 && (
                      <p className="text-sm text-muted-foreground">
                        {cat.subcategories.join(", ")}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      XP par défaut: {cat.defaultXp}
                    </p>
                  </div>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => setEditingCategory(cat)}>
                      <Edit className="w-4 h-4 mr-2" />
                      Modifier
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => deleteMutation.mutate(cat.id)}
                      className="text-destructive"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Supprimer
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
