import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { getCategories, getSubcategories } from "@/lib/api";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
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

interface CreateNoteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (data: { title: string; categoryId: string | null; subcategoryId: string | null }) => void;
}

export function CreateNoteDialog({ open, onOpenChange, onConfirm }: CreateNoteDialogProps) {
  const [title, setTitle] = useState("");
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

  useEffect(() => {
    if (!open) {
      setTitle("");
      setCategoryId("none");
      setSubcategoryId("none");
    }
  }, [open]);

  useEffect(() => {
    setSubcategoryId("none");
  }, [categoryId]);

  const handleConfirm = () => {
    onConfirm({
      title: title.trim() || "Note sans titre",
      categoryId: categoryId === "none" ? null : categoryId,
      subcategoryId: subcategoryId === "none" ? null : subcategoryId,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Nouvelle Note</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="title">Nom *</Label>
            <Input
              id="title"
              placeholder="Titre de la note"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="note-category">Catégorie (optionnel)</Label>
            <Select value={categoryId} onValueChange={setCategoryId}>
              <SelectTrigger id="note-category">
                <SelectValue placeholder="Sélectionner une catégorie" />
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
              <Label htmlFor="note-subcategory">Sous-catégorie (optionnel)</Label>
              <Select value={subcategoryId} onValueChange={setSubcategoryId}>
                <SelectTrigger id="note-subcategory">
                  <SelectValue placeholder="Sélectionner une sous-catégorie" />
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
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button onClick={handleConfirm}>
            Créer la note
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
