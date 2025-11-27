import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Category, InsertSavedTaskSubtask, SavedTaskSubtask } from "@shared/schema";
import { PointLogo } from "@/components/PointLogo";
import { getSubcategories } from "@/lib/api";

interface CreateSavedTaskSubtaskDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (subtask: InsertSavedTaskSubtask) => void;
  onUpdate?: (id: string, subtask: Partial<InsertSavedTaskSubtask>) => void;
  categories: Category[];
  savedTaskId: string;
  editSubtask?: SavedTaskSubtask | null;
}

export function CreateSavedTaskSubtaskDialog({
  open,
  onOpenChange,
  onCreate,
  onUpdate,
  categories,
  savedTaskId,
  editSubtask,
}: CreateSavedTaskSubtaskDialogProps) {
  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [subcategoryId, setSubcategoryId] = useState("");
  const [pointType, setPointType] = useState("coin");
  const [points, setPoints] = useState("1");
  const [xp, setXp] = useState("10");

  const { data: subcategories = [] } = useQuery({
    queryKey: ['/api/subcategories', categoryId],
    queryFn: () => getSubcategories(categoryId || undefined),
  });

  useEffect(() => {
    if (editSubtask) {
      setTitle(editSubtask.title);
      setCategoryId(editSubtask.categoryId || "");
      setSubcategoryId(editSubtask.subcategoryId || "");
      setPointType(editSubtask.pointType);
      setPoints(String(editSubtask.points));
      setXp(String(editSubtask.xp));
    } else {
      setTitle("");
      setCategoryId("");
      setSubcategoryId("");
      setPointType("coin");
      setPoints("1");
      setXp("10");
    }
  }, [editSubtask, open]);

  useEffect(() => {
    if (categoryId) {
      const selectedCategory = categories.find(cat => cat.id === categoryId);
      if (selectedCategory && selectedCategory.defaultXp !== undefined && !editSubtask) {
        setXp(String(selectedCategory.defaultXp));
      }
    }
    if (!editSubtask) {
      setSubcategoryId("");
    }
  }, [categoryId, categories, editSubtask]);

  const handleSave = () => {
    if (!title) return;

    const subtaskData = {
      title,
      savedTaskId,
      categoryId: categoryId || null,
      subcategoryId: subcategoryId || null,
      pointType,
      points: parseInt(points),
      xp: parseFloat(xp),
      displayOrder: 0,
    };

    if (editSubtask && onUpdate) {
      onUpdate(editSubtask.id, subtaskData);
    } else {
      onCreate(subtaskData);
    }

    // Reset form
    setTitle("");
    setCategoryId("");
    setSubcategoryId("");
    setPointType("coin");
    setPoints("1");
    setXp("10");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {editSubtask ? "Modifier la sous-tâche" : "Créer une sous-tâche"}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="subtask-title">Titre</Label>
            <Input
              id="subtask-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Nom de la sous-tâche"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="subtask-category">Catégorie</Label>
            <Select value={categoryId} onValueChange={setCategoryId}>
              <SelectTrigger id="subtask-category">
                <SelectValue placeholder="Sélectionner une catégorie" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    <div className="flex items-center gap-2">
                      {cat.imageUrl ? (
                        <img
                          src={cat.imageUrl}
                          alt={cat.name}
                          className="w-4 h-4 object-contain"
                        />
                      ) : (
                        <span>{cat.emoji}</span>
                      )}
                      {cat.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {categoryId && subcategories.length > 0 && (
            <div className="space-y-2">
              <Label htmlFor="subtask-subcategory">Sous-catégorie (optionnel)</Label>
              <Select value={subcategoryId} onValueChange={setSubcategoryId}>
                <SelectTrigger id="subtask-subcategory">
                  <SelectValue placeholder="Sélectionner une sous-catégorie" />
                </SelectTrigger>
                <SelectContent>
                  {subcategories.map((subcat) => (
                    <SelectItem key={subcat.id} value={subcat.id}>
                      <div className="flex items-center gap-2">
                        {subcat.imageUrl ? (
                          <img
                            src={subcat.imageUrl}
                            alt={subcat.name}
                            className="w-4 h-4 object-contain"
                          />
                        ) : (
                          subcat.emoji && <span>{subcat.emoji}</span>
                        )}
                        {subcat.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="subtask-point-type">Type de points</Label>
              <Select value={pointType} onValueChange={setPointType}>
                <SelectTrigger id="subtask-point-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">
                    <div className="flex items-center gap-2">
                      <span className="w-4 h-4 flex items-center justify-center text-muted-foreground">—</span>
                      Aucun
                    </div>
                  </SelectItem>
                  <SelectItem value="coin">
                    <div className="flex items-center gap-2">
                      <PointLogo type="coin" className="w-4 h-4" />
                      Coins
                    </div>
                  </SelectItem>
                  <SelectItem value="ticket">
                    <div className="flex items-center gap-2">
                      <PointLogo type="ticket" className="w-4 h-4" />
                      Jetons
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="subtask-points">Points</Label>
              <Input
                id="subtask-points"
                type="number"
                value={points}
                onChange={(e) => setPoints(e.target.value)}
                min="0"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="subtask-xp">XP</Label>
            <Input
              id="subtask-xp"
              type="number"
              step="0.01"
              value={xp}
              onChange={(e) => setXp(e.target.value)}
              min="0"
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Annuler
            </Button>
            <Button onClick={handleSave}>
              {editSubtask ? "Modifier" : "Créer"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
