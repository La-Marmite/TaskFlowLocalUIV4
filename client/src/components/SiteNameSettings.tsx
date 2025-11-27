import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getSetting, setSetting } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { useNotification } from "@/hooks/use-notification";
import { Upload } from "lucide-react";

const fontOptions = [
  { value: "inherit", label: "Par défaut" },
  { value: "Inter, sans-serif", label: "Inter" },
  { value: "'JetBrains Mono', monospace", label: "JetBrains Mono" },
  { value: "Arial, sans-serif", label: "Arial" },
  { value: "Georgia, serif", label: "Georgia" },
  { value: "'Courier New', monospace", label: "Courier New" },
  { value: "'Times New Roman', serif", label: "Times New Roman" },
  { value: "Verdana, sans-serif", label: "Verdana" },
  { value: "'Comic Sans MS', cursive", label: "Comic Sans MS" },
  { value: "custom", label: "Personnalisée..." },
];

export function SiteNameSettings() {
  const { notify } = useNotification();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [siteName, setSiteName] = useState("");
  const [siteFont, setSiteFont] = useState("inherit");
  const [customFont, setCustomFont] = useState("");
  const [isCustomFont, setIsCustomFont] = useState(false);
  const [customFontUrl, setCustomFontUrl] = useState<string>("");
  const [uploading, setUploading] = useState(false);

  const { data: siteNameData } = useQuery({
    queryKey: ['/api/settings/site_name'],
    queryFn: () => getSetting('site_name'),
  });

  const { data: siteFontData } = useQuery({
    queryKey: ['/api/settings/site_font'],
    queryFn: () => getSetting('site_font'),
  });

  const { data: customFontUrlData } = useQuery({
    queryKey: ['/api/settings/site_font_url'],
    queryFn: () => getSetting('site_font_url'),
  });

  // Initialize state when data loads
  useEffect(() => {
    if (siteNameData?.value) {
      setSiteName(siteNameData.value);
    } else if (siteNameData === null) {
      setSiteName("SouthFlows");
    }
  }, [siteNameData]);

  useEffect(() => {
    if (customFontUrlData?.value) {
      setCustomFontUrl(customFontUrlData.value);
    }
  }, [customFontUrlData]);

  useEffect(() => {
    if (siteFontData?.value) {
      const fontValue = siteFontData.value;
      // Check if the font is in our predefined list
      const isPredefined = fontOptions.some(opt => opt.value === fontValue);
      
      if (isPredefined) {
        setSiteFont(fontValue);
        setIsCustomFont(false);
      } else {
        // Custom font
        setSiteFont("custom");
        setCustomFont(fontValue);
        setIsCustomFont(true);
      }
    }
  }, [siteFontData]);

  const updateNameMutation = useMutation({
    mutationFn: (value: string) => setSetting('site_name', value),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/settings/site_name'] });
      queryClient.invalidateQueries({ queryKey: ["app-sections"] });
      notify({ title: "✓ Nom du site mis à jour!" });
    },
  });

  const updateFontMutation = useMutation({
    mutationFn: (value: string) => setSetting('site_font', value),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/settings/site_font'] });
      queryClient.invalidateQueries({ queryKey: ["app-sections"] });
      notify({ title: "✓ Police mise à jour!" });
    },
  });

  const handleSaveName = () => {
    if (!siteName.trim()) {
      notify({
        title: "✗ Le nom ne peut pas être vide",
        variant: "destructive",
      });
      return;
    }
    updateNameMutation.mutate(siteName);
  };

  const handleSaveFont = () => {
    const fontToSave = siteFont === "custom" ? customFont : siteFont;
    
    if (siteFont === "custom" && !customFont.trim()) {
      notify({
        title: "✗ Veuillez entrer une police personnalisée",
        variant: "destructive",
      });
      return;
    }
    
    updateFontMutation.mutate(fontToSave);
  };

  const handleFontChange = (value: string) => {
    setSiteFont(value);
    setIsCustomFont(value === "custom");
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const validTypes = ['.ttf', '.otf', '.woff', '.woff2'];
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
    
    if (!validTypes.includes(fileExtension)) {
      notify({
        title: "Format invalide",
        description: "Formats acceptés: .ttf, .otf, .woff, .woff2",
        variant: "destructive",
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      notify({
        title: "Fichier trop volumineux",
        description: "Taille maximale: 5 MB",
        variant: "destructive",
      });
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('font', file);

      const res = await fetch('/api/upload/site-font', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) throw new Error('Upload failed');
      
      const data = await res.json();
      
      await setSetting("site_font_url", data.url);
      await setSetting("site_font", "SiteCustomFont");
      
      setCustomFontUrl(data.url);
      setSiteFont("inherit");
      setCustomFont("");
      setIsCustomFont(false);
      
      queryClient.invalidateQueries({ queryKey: ['/api/settings/site_font'] });
      queryClient.invalidateQueries({ queryKey: ['/api/settings/site_font_url'] });
      
      notify({ title: "✓ Police uploadée avec succès!" });
    } catch (error) {
      console.error('Upload error:', error);
      notify({
        title: "Erreur",
        description: "Échec de l'upload de la police",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDeleteCustomFont = async () => {
    try {
      await setSetting("site_font_url", "");
      await setSetting("site_font", "inherit");
      setCustomFontUrl("");
      setSiteFont("inherit");
      queryClient.invalidateQueries({ queryKey: ['/api/settings/site_font'] });
      queryClient.invalidateQueries({ queryKey: ['/api/settings/site_font_url'] });
      notify({ title: "✓ Police personnalisée supprimée" });
    } catch (error) {
      notify({
        title: "Erreur",
        description: "Échec de la suppression",
        variant: "destructive",
      });
    }
  };

  return (
    <Card className="p-4 sm:p-6">
      <h3 className="text-lg font-semibold mb-4">Nom du site</h3>
      
      {customFontUrl && (
        <style>{`
          @font-face {
            font-family: 'SiteCustomFont';
            src: url('${customFontUrl}');
          }
        `}</style>
      )}
      
      <div className="space-y-6">
        {/* Site Name */}
        <div className="space-y-2">
          <Label htmlFor="site-name">Nom affiché</Label>
          <p className="text-sm text-muted-foreground mb-2">
            Le nom qui s'affiche en haut à gauche de la sidebar. Cliquez dessus pour rafraîchir le site.
          </p>
          <div className="flex gap-2">
            <Input
              id="site-name"
              value={siteName}
              onChange={(e) => setSiteName(e.target.value)}
              placeholder="SouthFlows"
              className="flex-1"
            />
            <Button onClick={handleSaveName} disabled={updateNameMutation.isPending}>
              {updateNameMutation.isPending ? "..." : "Enregistrer"}
            </Button>
          </div>
        </div>

        {/* Font Upload */}
        <div className="space-y-2">
          <Label>Police uploadée</Label>
          <p className="text-sm text-muted-foreground mb-2">
            Importez votre propre fichier de police (.ttf, .otf, .woff, .woff2, max 5MB)
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="gap-2"
            >
              <Upload className="w-4 h-4" />
              {uploading ? "Upload en cours..." : "Importer une police"}
            </Button>
            {customFontUrl && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleDeleteCustomFont}
              >
                Supprimer
              </Button>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".ttf,.otf,.woff,.woff2"
            onChange={handleFileUpload}
            className="hidden"
          />
          <p className="text-xs text-muted-foreground">
            Formats acceptés: .ttf, .otf, .woff, .woff2 (max 5MB)
          </p>
          {customFontUrl && (
            <p className="text-xs text-green-600 dark:text-green-400">
              ✓ Police personnalisée active
            </p>
          )}
        </div>

        {/* Font Selection */}
        {!customFontUrl && (
          <>
            <div className="space-y-2">
              <Label htmlFor="site-font">Ou choisissez une police</Label>
              <p className="text-sm text-muted-foreground mb-2">
                Sélectionnez une police système ou entrez votre propre police CSS
              </p>
              <div className="flex gap-2">
                <Select value={siteFont} onValueChange={handleFontChange} disabled={!!customFontUrl}>
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Sélectionner une police" />
                  </SelectTrigger>
                  <SelectContent>
                    {fontOptions.map((font) => (
                      <SelectItem key={font.value} value={font.value}>
                        <span style={{ fontFamily: font.value !== "custom" ? font.value : "inherit" }}>
                          {font.label}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button onClick={handleSaveFont} disabled={updateFontMutation.isPending || !!customFontUrl}>
                  {updateFontMutation.isPending ? "..." : "Enregistrer"}
                </Button>
              </div>
            </div>

            {/* Custom Font Input */}
            {isCustomFont && (
              <div className="space-y-2">
                <Label htmlFor="custom-font">Police personnalisée (CSS)</Label>
                <p className="text-sm text-muted-foreground mb-2">
                  Entrez le nom CSS de votre police (ex: "Montserrat, sans-serif" ou "'Poppins', sans-serif")
                </p>
                <Input
                  id="custom-font"
                  value={customFont}
                  onChange={(e) => setCustomFont(e.target.value)}
                  placeholder="'Votre Police', sans-serif"
                  className="font-mono text-sm"
                  disabled={!!customFontUrl}
                />
              </div>
            )}
          </>
        )}
        
        {customFontUrl && (
          <p className="text-sm text-muted-foreground">
            Supprimez la police uploadée pour utiliser une police système
          </p>
        )}

        {/* Preview */}
        <div className="space-y-2">
          <Label>Aperçu</Label>
          <div className="p-4 bg-muted rounded-md">
            <h1 
              className="text-2xl font-bold"
              style={{ fontFamily: customFontUrl ? "SiteCustomFont" : (siteFont === "custom" ? customFont : siteFont) }}
            >
              {siteName || "SouthFlows"}
            </h1>
          </div>
        </div>
      </div>
    </Card>
  );
}
