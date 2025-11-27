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
import type { Category } from "@shared/schema";
import { PointLogo } from "@/components/PointLogo";
import { getSubcategories } from "@/lib/api";

interface EditTaskDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: Category[];
  task: {
    id: string;
    title: string;
    categoryId: string;
    subcategoryId?: string;
    pointType: string;
    points: number;
  } | null;
  onEditTask?: (taskData: any) => void;
}

export function EditTaskDialog({ 
  open, 
  onOpenChange, 
  categories, 
  task,
  onEditTask 
}: EditTaskDialogProps) {
  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [subcategoryId, setSubcategoryId] = useState("");
  const [pointType, setPointType] = useState("coin");
  const [points, setPoints] = useState("1");

  const { data: subcategories = [] } = useQuery({
    queryKey: ['/api/subcategories', categoryId],
    queryFn: () => getSubcategories(categoryId || undefined),
  });

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setCategoryId(task.categoryId || "");
      setSubcategoryId(task.subcategoryId || "");
      setPointType(task.pointType || "coin");
      setPoints(task.points?.toString() || "1");
    }
  }, [task]);

  useEffect(() => {
    // Reset subcategory when category changes
    if (task && categoryId !== task.categoryId) {
      setSubcategoryId("");
    }
  }, [categoryId, task]);

  const handleSave = () => {
    if (!title || !task) return;

    onEditTask?.({
      id: task.id,
      title,
      categoryId: categoryId || null,
      subcategoryId: subcategoryId || null,
      pointType,
      points: parseInt(points),
    });

    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Modifier la tâche</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="edit-task-title">Titre</Label>
            <Input
              id="edit-task-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Entrer le titre"
              data-testid="input-edit-task-title"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="edit-category">Catégorie</Label>
            <Select value={categoryId || undefined} onValueChange={setCategoryId}>
              <SelectTrigger id="edit-category" data-testid="select-edit-category">
                <SelectValue placeholder="Sélectionner catégorie" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.imageUrl ? (
                      <div className="flex items-center gap-2">
                        <img src={cat.imageUrl} alt={cat.name} className="w-4 h-4 object-contain" />
                        <span>{cat.name}</span>
                      </div>
                    ) : (
                      <span>{cat.emoji} {cat.name}</span>
                    )}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {categoryId && subcategories.length > 0 && (
            <div className="space-y-2">
              <Label htmlFor="edit-subcategory">Sous-catégorie (Optionnel)</Label>
              <Select value={subcategoryId} onValueChange={setSubcategoryId}>
                <SelectTrigger id="edit-subcategory" data-testid="select-edit-subcategory">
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
                <SelectTrigger id="edit-point-type" data-testid="select-edit-point-type">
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
                data-testid="input-edit-points"
              />
            </div>
          </div>

          <Button 
            onClick={handleSave} 
            className="w-full" 
            data-testid="button-save-task" 
            disabled={!title}
          >
            Enregistrer
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
