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
import { format } from "date-fns";

interface AddTaskToCalendarDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  taskTitle: string;
  categoryId: string;
  subcategory?: string;
  pointType: string;
  points: number;
  onConfirm: (data: { date: string; time: string }) => void;
}

export function AddTaskToCalendarDialog({
  open,
  onOpenChange,
  taskTitle,
  onConfirm,
}: AddTaskToCalendarDialogProps) {
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [time, setTime] = useState("09:00");

  const handleConfirm = () => {
    onConfirm({ date, time });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Ajouter au calendrier</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-4">
          <div>
            <p className="text-sm text-muted-foreground mb-4">
              Planifier: <strong>{taskTitle}</strong>
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="calendar-date">Date</Label>
            <Input
              id="calendar-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              data-testid="input-calendar-date"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="calendar-time">Heure</Label>
            <Input
              id="calendar-time"
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              data-testid="input-calendar-time"
            />
          </div>

          <Button
            onClick={handleConfirm}
            className="w-full"
            data-testid="button-confirm-add-to-calendar"
          >
            Ajouter au calendrier
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
