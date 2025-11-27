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
import { format } from "date-fns";
import type { Category } from "@shared/schema";
import { PointLogo } from "@/components/PointLogo";
import { getSubcategories } from "@/lib/api";

interface EditCalendarEventDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: Category[];
  event: {
    id: string;
    title: string;
    date: string;
    time: string;
    categoryId: string;
    subcategoryId?: string;
    pointType: string;
    points: number;
  } | null;
  onEditEvent?: (eventData: any) => void;
}

export function EditCalendarEventDialog({ 
  open, 
  onOpenChange, 
  categories, 
  event,
  onEditEvent 
}: EditCalendarEventDialogProps) {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [subcategoryId, setSubcategoryId] = useState("");
  const [pointType, setPointType] = useState("coin");
  const [points, setPoints] = useState("1");

  const { data: subcategories = [] } = useQuery({
    queryKey: ['/api/subcategories', categoryId],
    queryFn: () => getSubcategories(categoryId || undefined),
  });

  useEffect(() => {
    if (event) {
      setTitle(event.title);
      // Format date as yyyy-MM-dd if it's an ISO string
      const dateStr = event.date.includes('T') ? event.date.split('T')[0] : event.date;
      setDate(dateStr);
      setTime(event.time);
      setCategoryId(event.categoryId);
      setSubcategoryId(event.subcategoryId || "");
      setPointType(event.pointType);
      setPoints(event.points.toString());
    }
  }, [event]);

  useEffect(() => {
    // Reset subcategory when category changes
    if (event && categoryId !== event.categoryId) {
      setSubcategoryId("");
    }
  }, [categoryId, event]);

  const handleSave = () => {
    if (!title || !categoryId || !event || !date || !time) return;

    onEditEvent?.({
      id: event.id,
      title,
      date,
      time,
      categoryId,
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
          <DialogTitle>Modifier l'événement</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="edit-event-title">Titre</Label>
            <Input
              id="edit-event-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Entrer le titre"
              data-testid="input-edit-event-title"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="edit-event-date">Date</Label>
              <Input
                id="edit-event-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                data-testid="input-edit-event-date"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-event-time">Heure</Label>
              <Input
                id="edit-event-time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                data-testid="input-edit-event-time"
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="edit-event-category">Catégorie</Label>
            <Select value={categoryId} onValueChange={setCategoryId}>
              <SelectTrigger id="edit-event-category" data-testid="select-edit-event-category">
                <SelectValue placeholder="Sélectionner catégorie" />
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
              <Label htmlFor="edit-event-subcategory">Sous-catégorie (Optionnel)</Label>
              <Select value={subcategoryId} onValueChange={setSubcategoryId}>
                <SelectTrigger id="edit-event-subcategory" data-testid="select-edit-event-subcategory">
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
              <Label htmlFor="edit-event-point-type">Type de points</Label>
              <Select value={pointType} onValueChange={setPointType}>
                <SelectTrigger id="edit-event-point-type" data-testid="select-edit-event-point-type">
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
              <Label htmlFor="edit-event-points">Points</Label>
              <Input
                id="edit-event-points"
                type="number"
                min="0"
                value={points}
                onChange={(e) => setPoints(e.target.value)}
                data-testid="input-edit-event-points"
              />
            </div>
          </div>

          <Button 
            onClick={handleSave} 
            className="w-full" 
            data-testid="button-save-event" 
            disabled={!title || !categoryId || !date || !time}
          >
            Enregistrer
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
