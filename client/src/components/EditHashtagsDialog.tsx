import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { getCategories, getSubcategories, updateNote } from "@/lib/api";
import { Note } from "@shared/schema";

interface EditHashtagsDialogProps {
  note: Note | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditHashtagsDialog({ note, open, onOpenChange }: EditHashtagsDialogProps) {
  const queryClient = useQueryClient();
  const [categoryId, setCategoryId] = useState<string>("none");
  const [subcategoryId, setSubcategoryId] = useState<string>("none");

  const { data: categories = [] } = useQuery({
    queryKey: ["/api/categories"],
    queryFn: getCategories,
  });

  const { data: subcategories = [] } = useQuery({
    queryKey: ["/api/subcategories", categoryId],
    queryFn: () => getSubcategories(categoryId === "none" ? undefined : categoryId),
    enabled: categoryId !== "none",
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Note> }) =>
      updateNote(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notes"] });
      onOpenChange(false);
    },
  });

  useEffect(() => {
    if (note && open) {
      setCategoryId(note.categoryId || "none");
      setSubcategoryId(note.subcategoryId || "none");
    }
  }, [note, open]);

  useEffect(() => {
    if (!open) {
      setCategoryId("none");
      setSubcategoryId("none");
    }
  }, [open]);

  useEffect(() => {
    if (categoryId === "none") {
      setSubcategoryId("none");
    }
  }, [categoryId]);

  const handleSave = () => {
    if (note?.id) {
      updateMutation.mutate({
        id: note.id,
        data: {
          categoryId: categoryId === "none" ? null : categoryId,
          subcategoryId: subcategoryId === "none" ? null : subcategoryId,
        },
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Modifier les hashtags</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="hashtag-category">Catégorie</Label>
            <Select value={categoryId} onValueChange={setCategoryId}>
              <SelectTrigger id="hashtag-category">
                <SelectValue placeholder="Sélectionner" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Aucune catégorie</SelectItem>
                {categories.map((category: any) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.emoji && <span className="mr-2">{category.emoji}</span>}
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {categoryId !== "none" && subcategories.length > 0 && (
            <div className="space-y-2">
              <Label htmlFor="hashtag-subcategory">Sous-catégorie</Label>
              <Select value={subcategoryId} onValueChange={setSubcategoryId}>
                <SelectTrigger id="hashtag-subcategory">
                  <SelectValue placeholder="Sélectionner" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Aucune sous-catégorie</SelectItem>
                  {subcategories.map((subcategory: any) => (
                    <SelectItem key={subcategory.id} value={subcategory.id}>
                      {subcategory.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-4">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Annuler
            </Button>
            <Button onClick={handleSave}>
              Enregistrer
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
