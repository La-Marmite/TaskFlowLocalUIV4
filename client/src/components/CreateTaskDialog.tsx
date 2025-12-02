import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Clock } from "lucide-react";
import type { Category } from "@shared/schema";
import { PointLogo } from "@/components/PointLogo";
import { getSubcategories } from "@/lib/api";

interface CreateTaskDialogProps {
  categories: Category[];
  onCreateTask?: (task: any) => void;
  initialDate?: Date | null;
  initialTime?: string | null;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function CreateTaskDialog({ categories, onCreateTask, initialDate, initialTime, open: externalOpen, onOpenChange: externalOnOpenChange }: CreateTaskDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  
  const open = externalOpen !== undefined ? externalOpen : internalOpen;
  const setOpen = externalOnOpenChange || setInternalOpen;
  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [subcategoryId, setSubcategoryId] = useState("");
  const [pointType, setPointType] = useState("coin");
  const [points, setPoints] = useState("1");
  const [xp, setXp] = useState("10");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [hasTimer, setHasTimer] = useState(true);

  const { data: subcategories = [] } = useQuery({
    queryKey: ['/api/subcategories', categoryId],
    queryFn: () => getSubcategories(categoryId || undefined),
  });

  useEffect(() => {
    if (categoryId) {
      const selectedCategory = categories.find(cat => cat.id === categoryId);
      if (selectedCategory && selectedCategory.defaultXp !== undefined) {
        setXp(String(selectedCategory.defaultXp));
      }
    }
    // Reset subcategory when category changes
    setSubcategoryId("");
  }, [categoryId, categories]);

  useEffect(() => {
    if (open) {
      // Ne pré-remplir la date et l'heure QUE si explicitement fournis
      if (initialDate) {
        const year = initialDate.getFullYear();
        const month = String(initialDate.getMonth() + 1).padStart(2, '0');
        const day = String(initialDate.getDate()).padStart(2, '0');
        setDate(`${year}-${month}-${day}`);
      }
      
      if (initialTime) {
        setTime(initialTime);
      } else if (initialDate) {
        // Si une date est fournie mais pas l'heure, utiliser l'heure actuelle
        const now = new Date();
        setTime(`${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`);
      }
    }
  }, [open, initialDate, initialTime]);

  const resetForm = () => {
    setTitle("");
    setCategoryId("");
    setSubcategoryId("");
    setPointType("coin");
    setPoints("1");
    setXp("10");
    setDate("");
    setTime("");
    setHasTimer(true);
  };

  const handleCreate = () => {
    if (!title) return;

    onCreateTask?.({
      title,
      categoryId: categoryId || null,
      subcategoryId: subcategoryId || null,
      pointType,
      points: parseInt(points),
      xp: parseFloat(xp),
      date: date || null,
      time: time || null,
      hasTimer,
    });

    resetForm();
    setOpen(false);
  };

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    if (!newOpen) {
      resetForm();
    }
  };

  const isExternallyControlled = externalOpen !== undefined;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {!isExternallyControlled && (
        <DialogTrigger asChild>
          <Button data-testid="button-create-task" className="gap-2">
            <Plus className="w-4 h-4" />
            Create Task
          </Button>
        </DialogTrigger>
      )}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New Task</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="task-title">Task Title</Label>
            <Input
              id="task-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter task title"
              data-testid="input-task-title"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select value={categoryId} onValueChange={setCategoryId}>
              <SelectTrigger id="category" data-testid="select-category">
                <SelectValue placeholder="Select category" />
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
              <Label htmlFor="subcategory">Sous-catégorie (Optionnel)</Label>
              <Select value={subcategoryId} onValueChange={setSubcategoryId}>
                <SelectTrigger id="subcategory" data-testid="select-subcategory">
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

          <div className="space-y-2">
            <Label htmlFor="date">Date (Optional)</Label>
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              data-testid="input-date"
            />
          </div>

          {date && (
            <div className="space-y-2">
              <Label htmlFor="time">Time</Label>
              <Input
                id="time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                data-testid="input-time"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="point-type">Point Type</Label>
              <Select value={pointType} onValueChange={setPointType}>
                <SelectTrigger id="point-type" data-testid="select-point-type">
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
              <Label htmlFor="points">Points</Label>
              <Input
                id="points"
                type="number"
                min="0"
                value={points}
                onChange={(e) => setPoints(e.target.value)}
                data-testid="input-points"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="xp">XP Reward</Label>
            <Input
              id="xp"
              type="number"
              min="0"
              step="0.01"
              value={xp}
              onChange={(e) => setXp(e.target.value)}
              data-testid="input-xp"
            />
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="hasTimer"
              checked={hasTimer}
              onCheckedChange={(checked) => setHasTimer(checked as boolean)}
              data-testid="checkbox-has-timer"
            />
            <Label htmlFor="hasTimer" className="flex items-center gap-2 cursor-pointer">
              <Clock className="w-4 h-4" />
              Chronomètre
            </Label>
          </div>

          <Button onClick={handleCreate} className="w-full" data-testid="button-submit-task" disabled={!title || (!!date && !time)}>
            {date ? "Create Event" : "Create Task"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
