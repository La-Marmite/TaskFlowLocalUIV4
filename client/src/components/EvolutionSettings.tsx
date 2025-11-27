import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { getEvolutionStages, createEvolutionStage, updateEvolutionStage, deleteEvolutionStage, getSetting, setSetting, uploadWheelImage, uploadFont } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Trash2, Edit, X, MoreVertical, ArrowDown } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useNotification } from "@/hooks/use-notification";
import { calculateAge } from "@/lib/dateUtils";

export function EvolutionSettings() {
  const { notify } = useNotification();
  const [newStage, setNewStage] = useState({ name: "", imageUrl: "", portraitUrl: "", customFontUrl: "", xpThreshold: "", order: 0, gradientColor1: "#9333ea", gradientColor2: "#06b6d4" });
  const [editingStage, setEditingStage] = useState<any>(null);
  const [birthDate, setBirthDate] = useState("");
  const [deathAge, setDeathAge] = useState("");
  const [isUploadingNew, setIsUploadingNew] = useState(false);
  const [isUploadingEdit, setIsUploadingEdit] = useState(false);
  const [isUploadingNewPortrait, setIsUploadingNewPortrait] = useState(false);
  const [isUploadingEditPortrait, setIsUploadingEditPortrait] = useState(false);
  const [isUploadingNewFont, setIsUploadingNewFont] = useState(false);
  const [isUploadingEditFont, setIsUploadingEditFont] = useState(false);

  const { data: stages = [] } = useQuery({
    queryKey: ["/api/evolution-stages"],
    queryFn: getEvolutionStages,
  });

  const { data: birthDateSetting } = useQuery({
    queryKey: ["setting", "birth_date"],
    queryFn: () => getSetting("birth_date"),
  });

  const { data: deathAgeSetting } = useQuery({
    queryKey: ["setting", "death_age"],
    queryFn: () => getSetting("death_age"),
  });

  useEffect(() => {
    if (birthDateSetting?.value && !birthDate) {
      setBirthDate(String(birthDateSetting.value));
    }
  }, [birthDateSetting]);

  useEffect(() => {
    if (deathAgeSetting?.value && !deathAge) {
      setDeathAge(String(deathAgeSetting.value));
    }
  }, [deathAgeSetting]);

  const sortedStages = [...stages].sort((a: any, b: any) => a.xpThreshold - b.xpThreshold);

  const createMutation = useMutation({
    mutationFn: createEvolutionStage,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/evolution-stages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/xp/stats"] });
      setNewStage({ name: "", imageUrl: "", portraitUrl: "", customFontUrl: "", xpThreshold: "", order: stages.length, gradientColor1: "#9333ea", gradientColor2: "#06b6d4" });
      notify({ title: "✓ Stade créé!" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => updateEvolutionStage(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/evolution-stages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/xp/stats"] });
      setEditingStage(null);
      notify({ title: "✓ Stade mis à jour!" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteEvolutionStage,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/evolution-stages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/xp/stats"] });
      notify({ title: "✓ Supprimé!" });
    },
  });

  const saveAgeSettingMutation = useMutation({
    mutationFn: ({ key, value }: { key: string; value: string }) => setSetting(key, value),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["setting"] });
      notify({ title: "✓ Paramètres sauvegardés!" });
    },
  });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, isEdit: boolean = false) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (isEdit) setIsUploadingEdit(true);
    else setIsUploadingNew(true);

    try {
      const result = await uploadWheelImage(file);
      if (isEdit && editingStage) {
        setEditingStage({ ...editingStage, imageUrl: result.imageUrl });
      } else {
        setNewStage({ ...newStage, imageUrl: result.imageUrl });
      }
      notify({ title: "✓ Image uploadée!" });
    } catch (error) {
      notify({ title: "✗ Échec de l'upload", variant: "destructive" });
    } finally {
      if (isEdit) setIsUploadingEdit(false);
      else setIsUploadingNew(false);
    }
  };

  const handlePortraitUpload = async (e: React.ChangeEvent<HTMLInputElement>, isEdit: boolean = false) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (isEdit) setIsUploadingEditPortrait(true);
    else setIsUploadingNewPortrait(true);

    try {
      const result = await uploadWheelImage(file);
      if (isEdit && editingStage) {
        setEditingStage({ ...editingStage, portraitUrl: result.imageUrl });
      } else {
        setNewStage({ ...newStage, portraitUrl: result.imageUrl });
      }
      notify({ title: "✓ Portrait uploadé!" });
    } catch (error) {
      notify({ title: "✗ Échec de l'upload", variant: "destructive" });
    } finally {
      if (isEdit) setIsUploadingEditPortrait(false);
      else setIsUploadingNewPortrait(false);
    }
  };

  const handleFontUpload = async (e: React.ChangeEvent<HTMLInputElement>, isEdit: boolean = false) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.match(/\.(ttf|otf|woff|woff2)$/i)) {
      notify({ title: "✗ Format de police invalide. Utilisez TTF, OTF, WOFF ou WOFF2", variant: "destructive" });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      notify({ title: "✗ La police ne doit pas dépasser 5 Mo", variant: "destructive" });
      return;
    }

    if (isEdit) setIsUploadingEditFont(true);
    else setIsUploadingNewFont(true);

    try {
      const result = await uploadFont(file);
      if (isEdit && editingStage) {
        setEditingStage({ ...editingStage, customFontUrl: result.fontUrl });
      } else {
        setNewStage({ ...newStage, customFontUrl: result.fontUrl });
      }
      notify({ title: "✓ Police uploadée!" });
    } catch (error) {
      notify({ title: "✗ Échec de l'upload", variant: "destructive" });
    } finally {
      if (isEdit) setIsUploadingEditFont(false);
      else setIsUploadingNewFont(false);
    }
  };

  const handleCreateStage = () => {
    if (!newStage.name || !newStage.xpThreshold) {
      notify({ title: "✗ Nom et seuil XP requis", variant: "destructive" });
      return;
    }
    const xpThreshold = parseFloat(newStage.xpThreshold);
    if (isNaN(xpThreshold) || xpThreshold < 0) {
      notify({ title: "✗ Seuil XP invalide", variant: "destructive" });
      return;
    }
    createMutation.mutate({ 
      ...newStage, 
      xpThreshold,
      order: stages.length,
      imageUrl: newStage.imageUrl || undefined,
      portraitUrl: newStage.portraitUrl || undefined,
      customFontUrl: newStage.customFontUrl || undefined,
      gradientColor1: newStage.gradientColor1 || "#9333ea",
      gradientColor2: newStage.gradientColor2 || "#06b6d4"
    });
  };

  const handleUpdateStage = () => {
    if (!editingStage || !editingStage.name || !editingStage.xpThreshold) {
      notify({ title: "✗ Nom et seuil XP requis", variant: "destructive" });
      return;
    }
    const xpThreshold = typeof editingStage.xpThreshold === 'string' 
      ? parseFloat(editingStage.xpThreshold) 
      : editingStage.xpThreshold;
    if (isNaN(xpThreshold) || xpThreshold < 0) {
      notify({ title: "✗ Seuil XP invalide", variant: "destructive" });
      return;
    }
    updateMutation.mutate({ 
      id: editingStage.id, 
      data: {
        name: editingStage.name,
        xpThreshold,
        emoji: editingStage.emoji || undefined,
        imageUrl: editingStage.imageUrl || undefined,
        portraitUrl: editingStage.portraitUrl || undefined,
        customFontUrl: editingStage.customFontUrl || undefined,
        gradientColor1: editingStage.gradientColor1 || "#9333ea",
        gradientColor2: editingStage.gradientColor2 || "#06b6d4",
        order: editingStage.order
      }
    });
  };

  const handleSaveAgeSettings = () => {
    if (birthDate) saveAgeSettingMutation.mutate({ key: "birth_date", value: birthDate });
    if (deathAge) saveAgeSettingMutation.mutate({ key: "death_age", value: deathAge });
  };

  const getXpRange = (stage: any, index: number) => {
    const nextStage = sortedStages[index + 1];
    if (nextStage) {
      return `entre ${stage.xpThreshold} XP et ${nextStage.xpThreshold - 1} XP`;
    }
    return `à partir de ${stage.xpThreshold} XP`;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Paramètres de Durée de Vie</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Date de Naissance</Label>
            <Input
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              placeholder="1990-01-01"
            />
          </div>
          <div className="space-y-2">
            <Label>Âge de décès estimé</Label>
            <Input
              type="number"
              value={deathAge}
              onChange={(e) => setDeathAge(e.target.value)}
              placeholder="80"
            />
          </div>
          
          {birthDate && deathAge && Number(deathAge) > 0 && (() => {
            const currentAge = calculateAge(birthDate);
            return (
              <div className="p-4 bg-muted rounded-lg space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Âge actuel :</span>
                  <span className="text-sm font-semibold">
                    {Math.floor(currentAge)} ans
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Pourcentage de vie vécu :</span>
                  <span className="text-sm font-semibold">
                    {Math.round((currentAge / Number(deathAge)) * 100)}%
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Pourcentage de vie restant :</span>
                  <span className="text-sm font-semibold">
                    {Math.max(0, Math.round(((Number(deathAge) - currentAge) / Number(deathAge)) * 100))}%
                  </span>
                </div>
              </div>
            );
          })()}
          
          <Button onClick={handleSaveAgeSettings}>Sauvegarder</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Stades d'Évolution</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {sortedStages.map((stage: any, index: number) => (
            <div key={stage.id}>
              {editingStage?.id === stage.id ? (
                <div className="space-y-3 p-4 border-2 rounded-lg bg-secondary/10">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold">Éditer le stade</p>
                    <Button variant="ghost" size="sm" onClick={() => setEditingStage(null)}>
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                  <Input
                    placeholder="Nom du stade"
                    value={editingStage.name}
                    onChange={(e) => setEditingStage({ ...editingStage, name: e.target.value })}
                  />
                  <div className="space-y-2">
                    <Label>Uploader une image (Avatar)</Label>
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, true)}
                      disabled={isUploadingEdit}
                    />
                    {editingStage.imageUrl && (
                      <div className="flex items-center gap-2">
                        <img src={editingStage.imageUrl} alt="Preview" className="w-16 h-16 object-contain border rounded" />
                        <span className="text-sm text-muted-foreground">Preview</span>
                      </div>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label>Uploader Portrait</Label>
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handlePortraitUpload(e, true)}
                      disabled={isUploadingEditPortrait}
                    />
                    {editingStage.portraitUrl && (
                      <div className="flex items-center gap-2">
                        <img src={editingStage.portraitUrl} alt="Portrait Preview" className="w-16 h-16 object-contain border rounded" />
                        <span className="text-sm text-muted-foreground">Portrait Preview</span>
                      </div>
                    )}
                  </div>
                  <Input
                    type="number"
                    placeholder="Seuil XP"
                    value={editingStage.xpThreshold}
                    onChange={(e) => setEditingStage({ ...editingStage, xpThreshold: e.target.value })}
                    min="0"
                    step="0.01"
                  />
                  <div className="space-y-2">
                    <Label>Couleur 1 du dégradé XP</Label>
                    <div className="flex gap-2">
                      <Input
                        type="color"
                        value={editingStage.gradientColor1 || "#9333ea"}
                        onChange={(e) => setEditingStage({ ...editingStage, gradientColor1: e.target.value })}
                        className="w-20"
                      />
                      <Input
                        value={editingStage.gradientColor1 || "#9333ea"}
                        onChange={(e) => setEditingStage({ ...editingStage, gradientColor1: e.target.value })}
                        placeholder="#9333ea"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Couleur 2 du dégradé XP</Label>
                    <div className="flex gap-2">
                      <Input
                        type="color"
                        value={editingStage.gradientColor2 || "#06b6d4"}
                        onChange={(e) => setEditingStage({ ...editingStage, gradientColor2: e.target.value })}
                        className="w-20"
                      />
                      <Input
                        value={editingStage.gradientColor2 || "#06b6d4"}
                        onChange={(e) => setEditingStage({ ...editingStage, gradientColor2: e.target.value })}
                        placeholder="#06b6d4"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Uploader Police Personnalisée (Optionnel)</Label>
                    <Input
                      type="file"
                      accept=".ttf,.otf,.woff,.woff2"
                      onChange={(e) => handleFontUpload(e, true)}
                      disabled={isUploadingEditFont}
                    />
                    {editingStage.customFontUrl && (
                      <div className="p-3 border rounded bg-secondary/20">
                        <p className="text-xs text-muted-foreground mb-2">Aperçu de la police:</p>
                        <style dangerouslySetInnerHTML={{
                          __html: `@font-face { font-family: 'CustomStageFont-${editingStage.id}'; src: url('${editingStage.customFontUrl}'); }`
                        }} />
                        <p style={{ fontFamily: `CustomStageFont-${editingStage.id}, sans-serif` }} className="text-xl">
                          {editingStage.name} - {editingStage.xpThreshold} XP
                        </p>
                      </div>
                    )}
                  </div>
                  <Button onClick={handleUpdateStage} className="w-full" disabled={isUploadingEdit || isUploadingEditFont}>
                    Sauvegarder
                  </Button>
                </div>
              ) : (
                <div className="border-2 rounded-lg p-4 bg-card hover:bg-secondary/30 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      {stage.imageUrl && (
                        <img src={stage.imageUrl} alt={stage.name} className="w-20 h-20 object-contain rounded" />
                      )}
                      <div>
                        <p className="font-bold text-lg">{stage.name}</p>
                        <p className="text-sm text-muted-foreground">{getXpRange(stage, index)}</p>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setEditingStage(stage)}>
                          <Edit className="w-4 h-4 mr-2" /> Modifier
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => deleteMutation.mutate(stage.id)}
                          className="text-destructive"
                        >
                          <Trash2 className="w-4 h-4 mr-2" /> Supprimer
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              )}
              
              {index < sortedStages.length - 1 && (
                <div className="flex justify-center my-2">
                  <ArrowDown className="w-6 h-6 text-muted-foreground" />
                </div>
              )}
            </div>
          ))}

          <div className="space-y-3 p-4 border-2 border-dashed rounded-lg bg-secondary/10">
            <p className="font-semibold">Nouveau Stade</p>
            <Input
              placeholder="Nom du stade"
              value={newStage.name}
              onChange={(e) => setNewStage({ ...newStage, name: e.target.value })}
            />
            <div className="space-y-2">
              <Label>Uploader une image (Avatar)</Label>
              <Input
                type="file"
                accept="image/*"
                onChange={(e) => handleImageUpload(e, false)}
                disabled={isUploadingNew}
              />
              {newStage.imageUrl && (
                <div className="flex items-center gap-2">
                  <img src={newStage.imageUrl} alt="Preview" className="w-16 h-16 object-contain border rounded" />
                  <span className="text-sm text-muted-foreground">Preview</span>
                </div>
              )}
            </div>
            <div className="space-y-2">
              <Label>Uploader Portrait</Label>
              <Input
                type="file"
                accept="image/*"
                onChange={(e) => handlePortraitUpload(e, false)}
                disabled={isUploadingNewPortrait}
              />
              {newStage.portraitUrl && (
                <div className="flex items-center gap-2">
                  <img src={newStage.portraitUrl} alt="Portrait Preview" className="w-16 h-16 object-contain border rounded" />
                  <span className="text-sm text-muted-foreground">Portrait Preview</span>
                </div>
              )}
            </div>
            <Input
              type="number"
              placeholder="Seuil XP"
              value={newStage.xpThreshold}
              onChange={(e) => setNewStage({ ...newStage, xpThreshold: e.target.value })}
              min="0"
              step="0.01"
            />
            <div className="space-y-2">
              <Label>Couleur 1 du dégradé XP</Label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={newStage.gradientColor1}
                  onChange={(e) => setNewStage({ ...newStage, gradientColor1: e.target.value })}
                  className="w-20"
                />
                <Input
                  value={newStage.gradientColor1}
                  onChange={(e) => setNewStage({ ...newStage, gradientColor1: e.target.value })}
                  placeholder="#9333ea"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Couleur 2 du dégradé XP</Label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={newStage.gradientColor2}
                  onChange={(e) => setNewStage({ ...newStage, gradientColor2: e.target.value })}
                  className="w-20"
                />
                <Input
                  value={newStage.gradientColor2}
                  onChange={(e) => setNewStage({ ...newStage, gradientColor2: e.target.value })}
                  placeholder="#06b6d4"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Uploader Police Personnalisée (Optionnel)</Label>
              <Input
                type="file"
                accept=".ttf,.otf,.woff,.woff2"
                onChange={(e) => handleFontUpload(e, false)}
                disabled={isUploadingNewFont}
              />
              {newStage.customFontUrl && (
                <div className="p-3 border rounded bg-secondary/20">
                  <p className="text-xs text-muted-foreground mb-2">Aperçu de la police:</p>
                  <style dangerouslySetInnerHTML={{
                    __html: `@font-face { font-family: 'CustomStageFont-new'; src: url('${newStage.customFontUrl}'); }`
                  }} />
                  <p style={{ fontFamily: 'CustomStageFont-new, sans-serif' }} className="text-xl">
                    {newStage.name || 'Nom du stade'} - {newStage.xpThreshold || '0'} XP
                  </p>
                </div>
              )}
            </div>
            <Button onClick={handleCreateStage} className="w-full" disabled={isUploadingNew || isUploadingNewFont}>
              <Plus className="w-4 h-4 mr-2" /> Ajouter
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
