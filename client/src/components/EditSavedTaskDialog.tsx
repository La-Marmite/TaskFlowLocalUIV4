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
import type { Category, SavedTask, InsertSavedTask } from "@shared/schema";
import { PointLogo } from "@/components/PointLogo";
import { getSubcategories } from "@/lib/api";

interface EditSavedTaskDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task: SavedTask;
  onUpdate: (id: string, data: Partial<InsertSavedTask>) => void;
  categories: Category[];
}

export function EditSavedTaskDialog({ open, onOpenChange, task, onUpdate, categories }: EditSavedTaskDialogProps) {
  const [title, setTitle] = useState(task.title);
  const [categoryId, setCategoryId] = useState(task.categoryId || "");
  const [subcategoryId, setSubcategoryId] = useState(task.subcategoryId || "");
  const [pointType, setPointType] = useState(task.pointType);
  const [points, setPoints] = useState(String(task.points));
  const [xp, setXp] = useState(String(task.xp));

  const { data: subcategories = [] } = useQuery({
    queryKey: ['/api/subcategories', categoryId],
    queryFn: () => getSubcategories(categoryId || undefined),
  });

  useEffect(() => {
    setTitle(task.title);
    setCategoryId(task.categoryId || "");
    setSubcategoryId(task.subcategoryId || "");
    setPointType(task.pointType);
    setPoints(String(task.points));
    setXp(String(task.xp));
  }, [task]);

  useEffect(() => {
    // Reset subcategory when category changes
    if (categoryId !== task.categoryId) {
      setSubcategoryId("");
    }
  }, [categoryId, task]);


  const handleUpdate = () => {
    if (!title) return;

    onUpdate(task.id, {
      title,
      categoryId: categoryId || null,
      subcategoryId: subcategoryId || null,
      pointType,
      points: parseInt(points),
      xp: parseFloat(xp),
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Modifier la tâche sauvegardée</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="edit-task-title">Titre de la tâche</Label>
            <Input
              id="edit-task-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Entrez le titre"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="edit-category">Catégorie</Label>
            <Select value={categoryId} onValueChange={setCategoryId}>
              <SelectTrigger id="edit-category">
                <SelectValue placeholder="Sélectionnez une catégorie" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    <div className="flex items-center gap-2">
                      {cat.imageUrl ? (
                        <img src={cat.imageUrl} alt={cat.name} className="w-4 h-4 object-contain" />
                      ) : (
                        <span>{cat.emoji}</span>
                      )}
                      <span>{cat.name}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {categoryId && subcategories.length > 0 && (
            <div className="space-y-2">
              <Label htmlFor="edit-subcategory">Sous-catégorie (Optionnel)</Label>
              <Select value={subcategoryId} onValueChange={setSubcategoryId}>
                <SelectTrigger id="edit-subcategory">
                  <SelectValue placeholder="Sélectionner sous-catégorie" />
                </SelectTrigger>
                <SelectContent>
                  {subcategories.map((sub) => (
                    <SelectItem key={sub.id} value={sub.id}>
                      <div className="flex items-center gap-2">
                        {sub.imageUrl ? (
                          <img src={sub.imageUrl} alt={sub.name} className="w-4 h-4 object-contain" />
                        ) : (
                          <span>{sub.emoji}</span>
                        )}
                        <span>{sub.name}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="edit-point-type">Type de points</Label>
              <Select value={pointType} onValueChange={setPointType}>
                <SelectTrigger id="edit-point-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">
                    <div className="flex items-center gap-2">
                      <span className="w-4 h-4 flex items-center justify-center text-muted-foreground">—</span>
                      Aucun
                    </div>
                  </SelectItem>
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
              <Label htmlFor="edit-points">Points</Label>
              <Input
                id="edit-points"
                type="number"
                min="0"
                value={points}
                onChange={(e) => setPoints(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-xp">Récompense XP</Label>
            <Input
              id="edit-xp"
              type="number"
              min="0"
              step="0.01"
              value={xp}
              onChange={(e) => setXp(e.target.value)}
            />
          </div>

          <Button onClick={handleUpdate} className="w-full" disabled={!title}>
            Mettre à jour
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
