import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createSleepSession, updateSleepSession } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PointLogo } from "@/components/PointLogo";

const sleepSessionSchema = z.object({
  sleepDate: z.string(),
  startTime: z.string().min(1, "Heure de début requise"),
  endTime: z.string().min(1, "Heure de fin requise"),
  sleepQuality: z.number().min(1).max(10),
  wakeQuality: z.number().min(1).max(10),
  dayEnergy: z.number().min(1).max(10),
  timeToFallAsleep: z.number().optional(),
  timeToWakeUp: z.number().optional(),
  drowsinessLevel: z.number().min(1).max(10).optional(),
  notes: z.string().optional(),
  pointType: z.string(),
  points: z.number().min(1),
  xp: z.number().min(0),
});

type SleepFormData = z.infer<typeof sleepSessionSchema>;

interface CreateSleepDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  session?: any;
  selectedDate?: Date;
}

export function CreateSleepDialog({
  open,
  onOpenChange,
  session,
  selectedDate,
}: CreateSleepDialogProps) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const isEditing = !!session;

  const form = useForm<SleepFormData>({
    resolver: zodResolver(sleepSessionSchema),
    defaultValues: {
      sleepDate: format(new Date(), "yyyy-MM-dd"),
      startTime: "22:00",
      endTime: "07:00",
      sleepQuality: 7,
      wakeQuality: 7,
      dayEnergy: 7,
      timeToFallAsleep: 15,
      timeToWakeUp: 10,
      drowsinessLevel: 5,
      notes: "",
      pointType: "ticket",
      points: 1,
      xp: 0.25,
    },
  });

  useEffect(() => {
    if (session) {
      const sleepDate = new Date(session.sleepDate);
      form.reset({
        sleepDate: format(sleepDate, "yyyy-MM-dd"),
        startTime: session.startTime,
        endTime: session.endTime,
        sleepQuality: session.sleepQuality,
        wakeQuality: session.wakeQuality,
        dayEnergy: session.dayEnergy,
        timeToFallAsleep: session.timeToFallAsleep || undefined,
        timeToWakeUp: session.timeToWakeUp || undefined,
        drowsinessLevel: session.drowsinessLevel || undefined,
        notes: session.notes || "",
        pointType: session.pointType || "ticket",
        points: session.points || 1,
        xp: session.xp || 0.25,
      });
    } else {
      const dateToUse = selectedDate || new Date();
      form.reset({
        sleepDate: format(dateToUse, "yyyy-MM-dd"),
        startTime: "22:00",
        endTime: "07:00",
        sleepQuality: 7,
        wakeQuality: 7,
        dayEnergy: 7,
        timeToFallAsleep: 15,
        timeToWakeUp: 10,
        drowsinessLevel: 5,
        notes: "",
        pointType: "ticket",
        points: 1,
        xp: 0.25,
      });
    }
  }, [session, form, selectedDate]);

  const createMutation = useMutation({
    mutationFn: createSleepSession,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sleep-sessions"] });
      toast({
        title: "Session ajoutée",
        description: "La session de sommeil a été enregistrée avec succès.",
      });
      onOpenChange(false);
      form.reset();
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible d'ajouter la session de sommeil.",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: SleepFormData) =>
      updateSleepSession(session.id, {
        ...data,
        sleepDate: new Date(data.sleepDate),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sleep-sessions"] });
      toast({
        title: "Session modifiée",
        description: "La session de sommeil a été modifiée avec succès.",
      });
      onOpenChange(false);
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de modifier la session de sommeil.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: SleepFormData) => {
    const submitData = {
      ...data,
      sleepDate: new Date(data.sleepDate),
    } as any;

    if (isEditing) {
      updateMutation.mutate(submitData);
    } else {
      createMutation.mutate(submitData);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Modifier" : "Ajouter"} une session de sommeil
          </DialogTitle>
          <DialogDescription>
            Suivez la qualité de votre sommeil pour mieux comprendre vos habitudes.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="sleepDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Date</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="startTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Heure de coucher</FormLabel>
                    <FormControl>
                      <Input type="time" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="endTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Heure de réveil</FormLabel>
                    <FormControl>
                      <Input type="time" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="sleepQuality"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Qualité du sommeil: {field.value}/10</FormLabel>
                  <FormControl>
                    <Slider
                      min={1}
                      max={10}
                      step={1}
                      value={[field.value]}
                      onValueChange={(vals) => field.onChange(vals[0])}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="wakeQuality"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Qualité du réveil: {field.value}/10</FormLabel>
                  <FormControl>
                    <Slider
                      min={1}
                      max={10}
                      step={1}
                      value={[field.value]}
                      onValueChange={(vals) => field.onChange(vals[0])}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="dayEnergy"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Forme de la journée: {field.value}/10</FormLabel>
                  <FormControl>
                    <Slider
                      min={1}
                      max={10}
                      step={1}
                      value={[field.value]}
                      onValueChange={(vals) => field.onChange(vals[0])}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Remarques</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Ajoutez des remarques..."
                      {...field}
                      rows={3}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="pointType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Type de points</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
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
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="points"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Points</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="1"
                        value={field.value}
                        onChange={(e) => {
                          const value = e.target.value === '' ? 1 : parseInt(e.target.value);
                          field.onChange(isNaN(value) ? 1 : value);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="xp"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Récompense XP</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      value={field.value}
                      onChange={(e) => {
                        const value = e.target.value === '' ? 0 : parseFloat(e.target.value);
                        field.onChange(isNaN(value) ? 0 : value);
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Annuler
              </Button>
              <Button
                type="submit"
                disabled={
                  createMutation.isPending || updateMutation.isPending
                }
              >
                {isEditing ? "Modifier" : "Ajouter"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
