import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Upload } from "lucide-react";
import { HexColorPicker } from "react-colorful";

const medicationTypeSchema = z.object({
  name: z.string().min(1, "Le nom est requis"),
  color: z.string().optional(),
  composition: z.string().optional(),
  prescription: z.string().optional(),
  referenceDoses: z.string().optional(),
  intakeTracking: z.string().optional(),
  additionalDetails: z.string().optional(),
});

type MedicationTypeFormData = z.infer<typeof medicationTypeSchema>;

interface EditMedicationTypeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  medication: {
    id: string;
    name: string;
    color?: string;
    imageUrl?: string;
    composition?: string;
    prescription?: string;
    referenceDoses?: string;
    intakeTracking?: string;
    additionalDetails?: string;
  } | null;
}

export function EditMedicationTypeDialog({
  open,
  onOpenChange,
  medication,
}: EditMedicationTypeDialogProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");

  const form = useForm<MedicationTypeFormData>({
    resolver: zodResolver(medicationTypeSchema),
    defaultValues: {
      name: "",
      color: "#10b981",
      composition: "",
      prescription: "",
      referenceDoses: "",
      intakeTracking: "",
      additionalDetails: "",
    },
  });

  useEffect(() => {
    if (medication && open) {
      form.reset({
        name: medication.name || "",
        color: medication.color || "#10b981",
        composition: medication.composition || "",
        prescription: medication.prescription || "",
        referenceDoses: medication.referenceDoses || "",
        intakeTracking: medication.intakeTracking || "",
        additionalDetails: medication.additionalDetails || "",
      });
      setImagePreview(medication.imageUrl || "");
      setSelectedImage(null);
    }
  }, [medication, open, form]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const updateMutation = useMutation({
    mutationFn: async (data: MedicationTypeFormData & { imageUrl?: string }) => {
      if (!medication?.id) {
        throw new Error("ID du médicament manquant");
      }
      
      const res = await fetch(`/api/medication-types/${medication.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const error = await res.text();
        throw new Error(error || "Échec de la modification");
      }

      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["medication-types"] });
      toast({
        title: "Type modifié",
        description: "Le type de médicament a été modifié avec succès.",
      });
      form.reset();
      setSelectedImage(null);
      setImagePreview("");
      onOpenChange(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Erreur",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      if (!res.ok) {
        throw new Error("Échec du téléchargement de l'image");
      }

      return res.json();
    },
  });

  const onSubmit = async (data: MedicationTypeFormData) => {
    if (!medication?.id) {
      toast({
        title: "Erreur",
        description: "Aucun médicament sélectionné",
        variant: "destructive",
      });
      return;
    }
    
    let imageUrl: string | undefined;

    if (selectedImage) {
      try {
        const uploadResult = await uploadMutation.mutateAsync(selectedImage);
        imageUrl = uploadResult.url;
      } catch (error) {
        toast({
          title: "Erreur",
          description: "Échec du téléchargement de l'image",
          variant: "destructive",
        });
        return;
      }
    } else if (imagePreview && !selectedImage) {
      imageUrl = medication.imageUrl;
    }

    updateMutation.mutate({ 
      ...data, 
      imageUrl,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Modifier le médicament</DialogTitle>
          <DialogDescription>
            Modifiez les informations du type de médicament
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nom du type *</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Ex: Paracétamol" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="color"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Couleur du type</FormLabel>
                  <div className="flex items-center gap-4">
                    <FormControl>
                      <div className="flex flex-col gap-2">
                        <HexColorPicker
                          color={field.value || "#10b981"}
                          onChange={field.onChange}
                          style={{ width: "200px", height: "150px" }}
                        />
                        <Input
                          {...field}
                          value={field.value || "#10b981"}
                          onChange={(e) => field.onChange(e.target.value)}
                          placeholder="#10b981"
                          className="font-mono"
                        />
                      </div>
                    </FormControl>
                    <div
                      className="w-16 h-16 rounded-md border"
                      style={{ backgroundColor: field.value || "#10b981" }}
                    />
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div>
              <FormLabel>Image du médicament</FormLabel>
              <div className="mt-2 flex items-center gap-4">
                <label className="cursor-pointer">
                  <div className="flex items-center gap-2 px-4 py-2 border border-input rounded-md hover:bg-accent hover:text-accent-foreground transition-colors">
                    <Upload className="h-4 w-4" />
                    <span className="text-sm">
                      {selectedImage ? "Changer l'image" : imagePreview ? "Modifier l'image" : "Télécharger une image"}
                    </span>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
                {imagePreview && (
                  <img
                    src={imagePreview}
                    alt="Aperçu"
                    className="h-16 w-16 rounded-md object-cover"
                  />
                )}
              </div>
            </div>

            <FormField
              control={form.control}
              name="composition"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Composition du médicament</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Substances actives, excipients..."
                      rows={3}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="prescription"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Ordonnance</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Médecin prescripteur, date, durée du traitement..."
                      rows={3}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="referenceDoses"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Doses de référence</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Posologie recommandée, fréquence..."
                      rows={3}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="intakeTracking"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Suivi des prises</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Observations, effets constatés..."
                      rows={3}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="additionalDetails"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Détails supplémentaires</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Précautions, interactions, contre-indications..."
                      rows={3}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  onOpenChange(false);
                }}
              >
                Annuler
              </Button>
              <Button type="submit" disabled={updateMutation.isPending || uploadMutation.isPending}>
                {updateMutation.isPending || uploadMutation.isPending ? "Enregistrement..." : "Enregistrer"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
