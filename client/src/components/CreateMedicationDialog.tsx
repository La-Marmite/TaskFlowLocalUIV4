import { useEffect } from "react";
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
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createMedication, updateMedication, getCategories, getSubcategories } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { PointLogo } from "@/components/PointLogo";
import { Clock } from "lucide-react";

const medicationSchema = z.object({
  medicationDate: z.string(),
  medicationTypeId: z.string().min(1, "Type requis"),
  dose: z.string().min(1, "Dose requise"),
  notes: z.string().optional(),
  categoryId: z.string().optional(),
  subcategoryId: z.string().optional(),
  pointType: z.string(),
  points: z.number().min(1),
  xp: z.number().min(0),
  hasTimer: z.boolean(),
});

type MedicationFormData = z.infer<typeof medicationSchema>;

interface CreateMedicationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  medication?: any;
  selectedDate?: Date;
}

export function CreateMedicationDialog({
  open,
  onOpenChange,
  medication,
  selectedDate,
}: CreateMedicationDialogProps) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const isEditing = !!medication;

  const { data: medicationTypes = [] } = useQuery<{ id: string; name: string }[]>({
    queryKey: ["medication-types"],
    queryFn: async () => {
      const res = await fetch("/api/medication-types");
      if (!res.ok) throw new Error("Failed to fetch medication types");
      return res.json();
    },
  });

  const { data: doseOptions = [] } = useQuery<{ id: string; name: string }[]>({
    queryKey: ["dose-options"],
    queryFn: async () => {
      const res = await fetch("/api/dose-options");
      if (!res.ok) throw new Error("Failed to fetch dose options");
      return res.json();
    },
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['/api/categories'],
    queryFn: getCategories,
  });

  const form = useForm<MedicationFormData>({
    resolver: zodResolver(medicationSchema),
    defaultValues: {
      medicationDate: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
      medicationTypeId: "",
      dose: "",
      notes: "",
      categoryId: "",
      subcategoryId: "",
      pointType: "ticket",
      points: 1,
      xp: 0.25,
      hasTimer: false,
    },
  });

  const watchedCategoryId = form.watch("categoryId");

  const { data: subcategories = [] } = useQuery({
    queryKey: ['/api/subcategories', watchedCategoryId],
    queryFn: () => getSubcategories(watchedCategoryId || undefined),
    enabled: !!watchedCategoryId,
  });

  useEffect(() => {
    if (medication) {
      const medDate = new Date(medication.medicationDate);
      form.reset({
        medicationDate: format(medDate, "yyyy-MM-dd'T'HH:mm"),
        medicationTypeId: medication.medicationTypeId,
        dose: medication.dose,
        notes: medication.notes || "",
        categoryId: medication.categoryId || "",
        subcategoryId: medication.subcategoryId || "",
        pointType: medication.pointType || "ticket",
        points: medication.points || 1,
        xp: medication.xp || 0.25,
        hasTimer: medication.hasTimer ?? false,
      });
    } else {
      const now = new Date();
      const dateToUse = selectedDate || now;
      const dateWithTime = new Date(dateToUse);
      dateWithTime.setHours(now.getHours());
      dateWithTime.setMinutes(now.getMinutes());
      
      form.reset({
        medicationDate: format(dateWithTime, "yyyy-MM-dd'T'HH:mm"),
        medicationTypeId: "",
        dose: "",
        notes: "",
        categoryId: "",
        subcategoryId: "",
        pointType: "ticket",
        points: 1,
        xp: 0.25,
        hasTimer: false,
      });
    }
  }, [medication, form, open, selectedDate]);

  const createMutation = useMutation({
    mutationFn: createMedication,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["medications"] });
      toast({
        title: "Médicament ajouté",
        description: "La prise de médicament a été enregistrée avec succès.",
      });
      onOpenChange(false);
      form.reset();
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible d'ajouter la prise de médicament.",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: MedicationFormData) =>
      updateMedication(medication.id, {
        ...data,
        medicationDate: new Date(data.medicationDate),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["medications"] });
      toast({
        title: "Médicament modifié",
        description: "La prise de médicament a été modifiée avec succès.",
      });
      onOpenChange(false);
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de modifier la prise de médicament.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: MedicationFormData) => {
    const submitData = {
      ...data,
      medicationDate: new Date(data.medicationDate),
    } as any;

    if (isEditing) {
      updateMutation.mutate(submitData);
    } else {
      createMutation.mutate(submitData);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Modifier" : "Ajouter"} une prise de médicament
          </DialogTitle>
          <DialogDescription>
            Enregistrez une prise de médicament avec la date, le type, la dose et vos notes.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="medicationDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Date et heure</FormLabel>
                  <FormControl>
                    <Input type="datetime-local" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="medicationTypeId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Type de médicament</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {medicationTypes.map((type) => (
                        <SelectItem key={type.id} value={type.id}>
                          {type.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="dose"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Dose</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {doseOptions.map((dose) => (
                        <SelectItem key={dose.id} value={dose.name}>
                          {dose.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes personnelles</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Ajoutez vos notes..."
                      {...field}
                      rows={3}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="categoryId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Catégorie (optionnel)</FormLabel>
                  <Select
                    onValueChange={(value) => {
                      field.onChange(value === "__none__" ? "" : value);
                      form.setValue("subcategoryId", "");
                    }}
                    value={field.value || "__none__"}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Sans catégorie" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="__none__">Sans catégorie</SelectItem>
                      {categories.map((cat: any) => (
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
                  <FormMessage />
                </FormItem>
              )}
            />

            {watchedCategoryId && subcategories.length > 0 && (
              <FormField
                control={form.control}
                name="subcategoryId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sous-catégorie (optionnel)</FormLabel>
                    <Select
                      onValueChange={(value) => field.onChange(value === "__none__" ? "" : value)}
                      value={field.value || "__none__"}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Sans sous-catégorie" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="__none__">Sans sous-catégorie</SelectItem>
                        {subcategories.map((sub: any) => (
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
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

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

            <FormField
              control={form.control}
              name="hasTimer"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center space-x-2 space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <FormLabel className="flex items-center gap-2 cursor-pointer font-normal">
                    <Clock className="w-4 h-4" />
                    Chronomètre
                  </FormLabel>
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
