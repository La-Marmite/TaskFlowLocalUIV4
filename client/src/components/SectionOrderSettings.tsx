import { useState, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { getAppSections, updateAppSection, uploadSectionIcon } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import * as Icons from "lucide-react";
import { GripVertical, Edit, Upload, X } from "lucide-react";
import { useNotification } from "@/hooks/use-notification";
import { IconPicker } from "@/components/IconPicker";
import { useToast } from "@/hooks/use-toast";

interface AppSection {
  id: string;
  key: string;
  title: string;
  url: string;
  icon: string;
  customIconUrl?: string | null;
  isVisible: boolean;
  displayOrder: number;
  canHide: boolean;
  hasSeparatorAfter: boolean;
}

export function SectionOrderSettings() {
  const { notify } = useNotification();
  const { toast } = useToast();
  const [editingSection, setEditingSection] = useState<AppSection | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: sections = [], refetch } = useQuery({
    queryKey: ["app-sections"],
    queryFn: getAppSections,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<AppSection> }) =>
      updateAppSection(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["app-sections"] });
      refetch();
      notify({ title: "✓ Section mise à jour!" });
    },
  });

  const handleEditSave = async () => {
    if (!editingSection) return;
    
    await updateMutation.mutateAsync({
      id: editingSection.id,
      data: {
        title: editingSection.title,
        icon: editingSection.icon,
        customIconUrl: editingSection.customIconUrl,
      },
    });
    
    setEditOpen(false);
    setEditingSection(null);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingSection) return;

    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "Fichier trop volumineux",
        description: "L'image doit faire moins de 5MB",
        variant: "destructive",
      });
      return;
    }

    setUploading(true);
    try {
      const { iconUrl } = await uploadSectionIcon(file);
      setEditingSection({
        ...editingSection,
        customIconUrl: iconUrl,
        icon: "Custom",
      });
      toast({ title: "Icône uploadée avec succès!" });
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Échec de l'upload de l'icône",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const clearCustomIcon = () => {
    if (!editingSection) return;
    setEditingSection({
      ...editingSection,
      customIconUrl: null,
      icon: "HelpCircle",
    });
  };

  const moveSection = async (index: number, direction: "up" | "down") => {
    const sortedSections = [...sections].sort((a, b) => a.displayOrder - b.displayOrder);
    const targetIndex = direction === "up" ? index - 1 : index + 1;

    if (targetIndex < 0 || targetIndex >= sortedSections.length) return;

    const currentSection = sortedSections[index];
    const targetSection = sortedSections[targetIndex];

    await Promise.all([
      updateMutation.mutateAsync({
        id: currentSection.id,
        data: { displayOrder: targetSection.displayOrder },
      }),
      updateMutation.mutateAsync({
        id: targetSection.id,
        data: { displayOrder: currentSection.displayOrder },
      }),
    ]);
  };

  const toggleVisibility = async (section: AppSection) => {
    await updateMutation.mutateAsync({
      id: section.id,
      data: { isVisible: !section.isVisible },
    });
  };

  const toggleSeparator = async (section: AppSection) => {
    await updateMutation.mutateAsync({
      id: section.id,
      data: { hasSeparatorAfter: !section.hasSeparatorAfter },
    });
  };

  const sortedSections = [...sections].sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Ordre et visibilité des sections</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Réorganisez, renommez et personnalisez les sections du menu selon vos préférences.
        </p>

        <div className="space-y-2">
          {sortedSections.map((section, index) => (
            <div
              key={section.id}
              className={`flex flex-col sm:flex-row sm:items-center gap-3 p-3 border rounded-lg ${
                section.isVisible ? "bg-card" : "bg-secondary/20 opacity-60"
              }`}
            >
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <div className="flex flex-col gap-1">
                  <button
                    onClick={() => moveSection(index, "up")}
                    disabled={index === 0}
                    className="p-0.5 hover:bg-accent rounded disabled:opacity-30"
                  >
                    <GripVertical className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => moveSection(index, "down")}
                    disabled={index === sortedSections.length - 1}
                    className="p-0.5 hover:bg-accent rounded disabled:opacity-30"
                  >
                    <GripVertical className="w-4 h-4" />
                  </button>
                </div>

                {section.customIconUrl ? (
                  <img src={section.customIconUrl} alt={section.title} className="w-5 h-5 object-contain flex-shrink-0" />
                ) : (
                  (() => {
                    const IconComponent = (Icons as any)[section.icon] || Icons.HelpCircle;
                    return <IconComponent className="w-5 h-5 flex-shrink-0" />;
                  })()
                )}

                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{section.title}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    {section.key} - Position {index + 1}
                  </p>
                </div>

                <Button
                  variant="ghost"
                  size="icon"
                  className="flex-shrink-0"
                  onClick={() => {
                    setEditingSection(section);
                    setEditOpen(true);
                  }}
                >
                  <Edit className="w-4 h-4" />
                </Button>
              </div>

              <div className="flex items-center gap-4 justify-end sm:justify-start pl-11 sm:pl-0">
                {section.canHide && (
                  <div className="flex items-center gap-2">
                    <Label htmlFor={`section-${section.id}`} className="text-sm whitespace-nowrap">
                      Visible
                    </Label>
                    <Switch
                      id={`section-${section.id}`}
                      checked={section.isVisible}
                      onCheckedChange={() => toggleVisibility(section)}
                    />
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Label htmlFor={`separator-${section.id}`} className="text-sm whitespace-nowrap">
                    Séparateur
                  </Label>
                  <Switch
                    id={`separator-${section.id}`}
                    checked={section.hasSeparatorAfter}
                    onCheckedChange={() => toggleSeparator(section)}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Éditer la section</DialogTitle>
            </DialogHeader>
            {editingSection && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="section-title">Nom de la section</Label>
                  <Input
                    id="section-title"
                    value={editingSection.title}
                    onChange={(e) =>
                      setEditingSection({ ...editingSection, title: e.target.value })
                    }
                  />
                </div>

                <IconPicker
                  value={editingSection.icon}
                  onChange={(icon) =>
                    setEditingSection({ ...editingSection, icon, customIconUrl: null })
                  }
                  label="Icône de la bibliothèque"
                />

                <div className="space-y-2">
                  <Label>Ou uploader une icône personnalisée</Label>
                  <div className="flex items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/jpg,image/webp"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                      className="flex-1"
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      {uploading ? "Upload..." : "Uploader une image"}
                    </Button>
                    {editingSection.customIconUrl && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={clearCustomIcon}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                  {editingSection.customIconUrl && (
                    <div className="mt-2 p-2 border rounded flex items-center gap-2">
                      <img
                        src={editingSection.customIconUrl}
                        alt="Preview"
                        className="w-12 h-12 object-contain"
                      />
                      <span className="text-sm text-muted-foreground">
                        Image uploadée
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setEditOpen(false)}>
                    Annuler
                  </Button>
                  <Button onClick={handleEditSave} disabled={updateMutation.isPending}>
                    Sauvegarder
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
