import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { XpLogo } from "@/components/XpLogo";
import type { Category, SavedTask, InsertCalendarEvent, Subcategory } from "@shared/schema";

interface AddSavedTaskToCalendarDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task: SavedTask;
  onAdd: (event: InsertCalendarEvent) => void;
  categories: Category[];
  subcategories?: Subcategory[];
}

export function AddSavedTaskToCalendarDialog({ 
  open, 
  onOpenChange, 
  task, 
  onAdd, 
  categories,
  subcategories = [] 
}: AddSavedTaskToCalendarDialogProps) {
  // Utiliser la date et l'heure actuelle par défaut
  const now = new Date();
  const currentDate = now.toISOString().split('T')[0]; // Format YYYY-MM-DD
  const currentTime = now.toTimeString().slice(0, 5); // Format HH:MM
  
  const [date, setDate] = useState(currentDate);
  const [time, setTime] = useState(currentTime);

  const handleAdd = () => {
    if (!date || !time) return;

    const eventDate = new Date(`${date}T${time}`);

    onAdd({
      title: task.title,
      date: eventDate,
      time: time,
      categoryId: task.categoryId || null,
      subcategoryId: task.subcategoryId || null,
      pointType: task.pointType,
      points: task.points,
      xp: task.xp,
    });

    // Reset to current date/time
    const now = new Date();
    setDate(now.toISOString().split('T')[0]);
    setTime(now.toTimeString().slice(0, 5));
  };

  const category = categories.find(c => c.id === task.categoryId);
  const subcategory = subcategories.find(s => s.id === task.subcategoryId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Ajouter au calendrier</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-4">
          <div className="p-4 bg-muted rounded-lg">
            <h3 className="font-semibold mb-2">{task.title}</h3>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              {category && (
                <>
                  {category.imageUrl ? (
                    <img src={category.imageUrl} alt={category.name} className="w-4 h-4 object-contain" />
                  ) : (
                    <span>{category.emoji}</span>
                  )}
                  <span>{category.name}</span>
                </>
              )}
              {subcategory && <span>• {subcategory.name}</span>}
              <span className="flex items-center gap-1">
                • <XpLogo className="w-4 h-4" /> {task.xp} XP
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="calendar-date">Date</Label>
            <Input
              id="calendar-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="calendar-time">Heure</Label>
            <Input
              id="calendar-time"
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              required
            />
          </div>

          <Button 
            onClick={handleAdd} 
            className="w-full" 
            disabled={!date || !time}
          >
            Ajouter au calendrier
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
