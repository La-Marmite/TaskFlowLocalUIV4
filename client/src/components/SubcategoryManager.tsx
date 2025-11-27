import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, X, Upload, Edit, Trash2 } from "lucide-react";
import { HexColorPicker } from "react-colorful";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  getSubcategories, 
  createSubcategory, 
  updateSubcategory, 
  deleteSubcategory,
  uploadSubcategoryImage 
} from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Category, Subcategory, InsertSubcategory } from "@shared/schema";

interface SubcategoryManagerProps {
  categories: Category[];
}

export function SubcategoryManager({ categories }: SubcategoryManagerProps) {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const editFileInputRef = useRef<HTMLInputElement>(null);

  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("");
  const [newSubcategory, setNewSubcategory] = useState({
    name: "",
    emoji: "",
    imageUrl: null as string | null,
    color: "#9C27B0",
    defaultXp: 10,
  });
  const [uploading, setUploading] = useState(false);
  const [editingSubcategory, setEditingSubcategory] = useState<Subcategory | null>(null);
  const [editUploading, setEditUploading] = useState(false);

  const { data: subcategories = [], isError } = useQuery({
    queryKey: ['/api/subcategories', selectedCategoryId],
    queryFn: () => getSubcategories(selectedCategoryId || undefined),
  });

  // Show error toast if query fails
  useEffect(() => {
    if (isError && selectedCategoryId) {
      toast({
        title: "Erreur",
        description: "Impossible de charger les sous-catégories",
        variant: "destructive",
      });
    }
  }, [isError, selectedCategoryId]);

  const createMutation = useMutation({
    mutationFn: createSubcategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ 
        predicate: (query) => query.queryKey[0] === '/api/subcategories'
      });
      toast({ title: "Sous-catégorie créée!" });
      setNewSubcategory({ name: "", emoji: "", imageUrl: null, color: "#9C27B0", defaultXp: 10 });
      if (fileInputRef.current) fileInputRef.current.value = "";
    },
    onError: () => {
      toast({ 
        title: "Erreur", 
        description: "Impossible de créer la sous-catégorie",
        variant: "destructive" 
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<InsertSubcategory> }) => 
      updateSubcategory(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ 
        predicate: (query) => query.queryKey[0] === '/api/subcategories'
      });
      toast({ title: "Sous-catégorie mise à jour!" });
      setEditingSubcategory(null);
    },
    onError: () => {
      toast({ 
        title: "Erreur", 
        description: "Impossible de mettre à jour la sous-catégorie",
        variant: "destructive" 
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteSubcategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ 
        predicate: (query) => query.queryKey[0] === '/api/subcategories'
      });
      toast({ title: "Sous-catégorie supprimée!" });
    },
    onError: () => {
      toast({ 
        title: "Erreur", 
        description: "Impossible de supprimer la sous-catégorie",
        variant: "destructive" 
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
      const { imageUrl } = await uploadSubcategoryImage(file);
      setNewSubcategory({ ...newSubcategory, imageUrl, emoji: "" });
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
    setNewSubcategory({ ...newSubcategory, imageUrl: null, emoji: "" });
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleEditFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingSubcategory) return;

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
      const { imageUrl } = await uploadSubcategoryImage(file);
      setEditingSubcategory({ ...editingSubcategory, imageUrl, emoji: null });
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
    if (editingSubcategory) {
      setEditingSubcategory({ ...editingSubcategory, imageUrl: null, emoji: "" });
      if (editFileInputRef.current) editFileInputRef.current.value = "";
    }
  };

  const handleAddSubcategory = () => {
    if (!newSubcategory.name || !selectedCategoryId) return;
    if (!newSubcategory.emoji && !newSubcategory.imageUrl) {
      toast({
        title: "Emoji ou image requis",
        description: "Veuillez ajouter un emoji ou uploader une image",
        variant: "destructive",
      });
      return;
    }

    const subcategory: InsertSubcategory = {
      name: newSubcategory.name,
      categoryId: selectedCategoryId,
      emoji: newSubcategory.emoji || null,
      imageUrl: newSubcategory.imageUrl || null,
      color: newSubcategory.color,
      defaultXp: newSubcategory.defaultXp,
    };

    createMutation.mutate(subcategory);
  };

  const handleUpdateSubcategory = () => {
    if (!editingSubcategory || !editingSubcategory.name) return;
    if (!editingSubcategory.emoji && !editingSubcategory.imageUrl) {
      toast({
        title: "Emoji ou image requis",
        description: "Veuillez ajouter un emoji ou uploader une image",
        variant: "destructive",
      });
      return;
    }

    const data: Partial<InsertSubcategory> = {
      name: editingSubcategory.name,
      emoji: editingSubcategory.emoji || null,
      imageUrl: editingSubcategory.imageUrl || null,
      color: editingSubcategory.color,
      defaultXp: editingSubcategory.defaultXp,
    };

    updateMutation.mutate({ id: editingSubcategory.id, data });
  };

  return (
    <div className="space-y-6">
      <Card className="p-4 sm:p-6">
        <h3 className="text-lg font-semibold mb-4">Sélectionner une catégorie</h3>
        <Select value={selectedCategoryId} onValueChange={setSelectedCategoryId}>
          <SelectTrigger>
            <SelectValue placeholder="Choisir une catégorie..." />
          </SelectTrigger>
          <SelectContent>
            {categories.map((category) => (
              <SelectItem key={category.id} value={category.id}>
                <div className="flex items-center gap-2">
                  {category.imageUrl ? (
                    <img src={category.imageUrl} alt="" className="w-5 h-5 rounded" />
                  ) : category.emoji ? (
                    <span>{category.emoji}</span>
                  ) : null}
                  {category.name}
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Card>

      <Card className="p-4 sm:p-6">
        <h3 className="text-lg font-semibold mb-4">Ajouter une sous-catégorie</h3>
        {!selectedCategoryId && (
          <p className="text-sm text-muted-foreground mb-4">
            Veuillez d'abord sélectionner une catégorie ci-dessus
          </p>
        )}
            <div className="space-y-4">
              <div>
                <Label htmlFor="subcategory-name">Nom</Label>
                <Input
                  id="subcategory-name"
                  value={newSubcategory.name}
                  onChange={(e) => setNewSubcategory({ ...newSubcategory, name: e.target.value })}
                  placeholder="Nom de la sous-catégorie"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="subcategory-emoji">Emoji</Label>
                  <Input
                    id="subcategory-emoji"
                    value={newSubcategory.emoji}
                    onChange={(e) => setNewSubcategory({ ...newSubcategory, emoji: e.target.value, imageUrl: null })}
                    placeholder="😊"
                    disabled={!!newSubcategory.imageUrl}
                  />
                </div>

                <div>
                  <Label>Image</Label>
                  <div className="flex gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleFileUpload}
                      disabled={uploading || !!newSubcategory.emoji}
                    />
                    {newSubcategory.imageUrl ? (
                      <div className="flex items-center gap-2 flex-1">
                        <img src={newSubcategory.imageUrl} alt="" className="w-8 h-8 rounded object-cover" />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={clearImage}
                          disabled={uploading}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploading || !!newSubcategory.emoji}
                        className="flex-1"
                      >
                        <Upload className="h-4 w-4 mr-2" />
                        {uploading ? "Upload..." : "Upload"}
                      </Button>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <Label>Couleur</Label>
                <HexColorPicker
                  color={newSubcategory.color}
                  onChange={(color) => setNewSubcategory({ ...newSubcategory, color })}
                  style={{ width: "100%", height: "150px" }}
                />
              </div>

              <div>
                <Label htmlFor="subcategory-xp">XP par défaut</Label>
                <Input
                  id="subcategory-xp"
                  type="number"
                  step="0.01"
                  value={newSubcategory.defaultXp}
                  onChange={(e) => {
                    const value = e.target.value === '' ? 0 : parseFloat(e.target.value);
                    setNewSubcategory({ ...newSubcategory, defaultXp: isNaN(value) ? 0 : value });
                  }}
                />
              </div>

              <Button 
                onClick={handleAddSubcategory} 
                className="w-full"
                disabled={!selectedCategoryId}
              >
                <Plus className="h-4 w-4 mr-2" />
                Ajouter
              </Button>
            </div>
          </Card>

          {selectedCategoryId && (
            <Card className="p-4 sm:p-6">
              <h3 className="text-lg font-semibold mb-4">Sous-catégories existantes</h3>
            {subcategories.length === 0 ? (
              <p className="text-sm text-muted-foreground">Aucune sous-catégorie</p>
            ) : (
              <div className="space-y-2">
                {subcategories.map((subcategory) => (
                  <Card key={subcategory.id} className="p-3">
                    {editingSubcategory?.id === subcategory.id ? (
                      <div className="space-y-3">
                        <Input
                          value={editingSubcategory.name}
                          onChange={(e) => setEditingSubcategory({ ...editingSubcategory, name: e.target.value })}
                        />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <Input
                            value={editingSubcategory.emoji || ""}
                            onChange={(e) => setEditingSubcategory({ ...editingSubcategory, emoji: e.target.value, imageUrl: null })}
                            placeholder="😊"
                            disabled={!!editingSubcategory.imageUrl}
                          />
                          <div className="flex gap-2">
                            <input
                              ref={editFileInputRef}
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={handleEditFileUpload}
                              disabled={editUploading || !!editingSubcategory.emoji}
                            />
                            {editingSubcategory.imageUrl ? (
                              <>
                                <img src={editingSubcategory.imageUrl} alt="" className="w-8 h-8 rounded object-cover" />
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={clearEditImage}
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </>
                            ) : (
                              <Button
                                type="button"
                                variant="outline"
                                onClick={() => editFileInputRef.current?.click()}
                                disabled={editUploading || !!editingSubcategory.emoji}
                                size="sm"
                              >
                                <Upload className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </div>
                        <HexColorPicker
                          color={editingSubcategory.color}
                          onChange={(color) => setEditingSubcategory({ ...editingSubcategory, color })}
                          style={{ width: "100%", height: "120px" }}
                        />
                        <Input
                          type="number"
                          step="0.01"
                          value={editingSubcategory.defaultXp}
                          onChange={(e) => {
                            const value = e.target.value === '' ? 0 : parseFloat(e.target.value);
                            setEditingSubcategory({ ...editingSubcategory, defaultXp: isNaN(value) ? 0 : value });
                          }}
                        />
                        <div className="flex gap-2">
                          <Button onClick={handleUpdateSubcategory} size="sm" className="flex-1">
                            Sauvegarder
                          </Button>
                          <Button onClick={() => setEditingSubcategory(null)} variant="outline" size="sm" className="flex-1">
                            Annuler
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {subcategory.imageUrl ? (
                            <img src={subcategory.imageUrl} alt="" className="w-6 h-6 rounded object-cover" />
                          ) : subcategory.emoji ? (
                            <span className="text-xl">{subcategory.emoji}</span>
                          ) : null}
                          <div>
                            <p className="font-medium">{subcategory.name}</p>
                            <p className="text-xs text-muted-foreground">XP: {subcategory.defaultXp}</p>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setEditingSubcategory(subcategory)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              if (confirm('Supprimer cette sous-catégorie ?')) {
                                deleteMutation.mutate(subcategory.id);
                              }
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            )}
            </Card>
          )}
    </div>
  );
}
