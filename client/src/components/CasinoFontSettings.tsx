import { useState, useEffect, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { getSetting, setSetting } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Upload } from "lucide-react";

const DEFAULT_FONT = "inherit";

export function CasinoFontSettings() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [fontFamily, setFontFamily] = useState<string>(DEFAULT_FONT);
  const [customFontUrl, setCustomFontUrl] = useState<string>("");
  const [uploading, setUploading] = useState(false);

  const { data: settingsData } = useQuery({
    queryKey: ["setting", "casino_font"],
    queryFn: () => getSetting("casino_font"),
  });

  const { data: customFontData } = useQuery({
    queryKey: ["setting", "casino_font_url"],
    queryFn: () => getSetting("casino_font_url"),
  });

  useEffect(() => {
    if (settingsData?.value) {
      setFontFamily(settingsData.value);
    }
  }, [settingsData]);

  useEffect(() => {
    if (customFontData?.value) {
      setCustomFontUrl(customFontData.value);
    }
  }, [customFontData]);

  const saveMutation = useMutation({
    mutationFn: async (font: string) => {
      return setSetting("casino_font", font);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["setting", "casino_font"] });
      toast({ title: "Police sauvegardée!" });
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de sauvegarder la police",
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    saveMutation.mutate(fontFamily);
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const validTypes = ['.ttf', '.otf', '.woff', '.woff2'];
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
    
    if (!validTypes.includes(fileExtension)) {
      toast({
        title: "Format invalide",
        description: "Formats acceptés: .ttf, .otf, .woff, .woff2",
        variant: "destructive",
      });
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('font', file);

      const res = await fetch('/api/upload/casino-font', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) throw new Error('Upload failed');
      
      const data = await res.json();
      
      await setSetting("casino_font_url", data.url);
      await setSetting("casino_font", "'CasinoCustomFont', sans-serif");
      
      setCustomFontUrl(data.url);
      setFontFamily("'CasinoCustomFont', sans-serif");
      
      queryClient.invalidateQueries({ queryKey: ["setting", "casino_font"] });
      queryClient.invalidateQueries({ queryKey: ["setting", "casino_font_url"] });
      
      toast({ title: "Police personnalisée importée!" });
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible d'uploader la police",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const commonFonts = [
    { name: "Par défaut", value: "inherit" },
    { name: "Arial", value: "Arial, sans-serif" },
    { name: "Times New Roman", value: "'Times New Roman', serif" },
    { name: "Courier New", value: "'Courier New', monospace" },
    { name: "Georgia", value: "Georgia, serif" },
    { name: "Verdana", value: "Verdana, sans-serif" },
    { name: "Comic Sans MS", value: "'Comic Sans MS', cursive" },
    { name: "Impact", value: "Impact, fantasy" },
    { name: "Brush Script MT", value: "'Brush Script MT', cursive" },
  ];

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4">Typographie du Casino</h3>
      <p className="text-sm text-muted-foreground mb-6">
        Personnalisez la police utilisée pour les titres et textes dans tous les embeds du Casino.
      </p>

      {customFontUrl && (
        <style>{`
          @font-face {
            font-family: 'CasinoCustomFont';
            src: url('${customFontUrl}');
          }
        `}</style>
      )}
      
      <div className="space-y-4">
        <div className="space-y-2">
          <Label>Police personnalisée</Label>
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
                onClick={async () => {
                  await setSetting("casino_font_url", "");
                  await setSetting("casino_font", "inherit");
                  setCustomFontUrl("");
                  setFontFamily("inherit");
                  queryClient.invalidateQueries({ queryKey: ["setting", "casino_font"] });
                  queryClient.invalidateQueries({ queryKey: ["setting", "casino_font_url"] });
                  toast({ title: "Police personnalisée supprimée" });
                }}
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
            Formats acceptés: .ttf, .otf, .woff, .woff2
          </p>
          {customFontUrl && (
            <p className="text-xs text-green-600 dark:text-green-400">
              ✓ Police personnalisée active
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="font-family">Ou choisissez une police système</Label>
          <Input
            id="font-family"
            type="text"
            value={fontFamily}
            onChange={(e) => setFontFamily(e.target.value)}
            placeholder="Ex: 'Arial', sans-serif"
            className="max-w-md"
            disabled={!!customFontUrl}
          />
          <p className="text-xs text-muted-foreground">
            {customFontUrl ? "Supprimez la police personnalisée pour utiliser une police système" : "Ou sélectionnez une police courante ci-dessous"}
          </p>
        </div>

        {!customFontUrl && (
          <div className="space-y-2">
            <Label>Polices courantes</Label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {commonFonts.map((font) => (
                <Button
                  key={font.value}
                  variant={fontFamily === font.value ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFontFamily(font.value)}
                  style={{ fontFamily: font.value }}
                  className="justify-start"
                >
                  {font.name}
                </Button>
              ))}
            </div>
          </div>
        )}

        <div className="pt-4 border-t">
          <Label className="mb-2 block">Aperçu</Label>
          <div 
            className="text-3xl font-bold text-orange-500"
            style={{ fontFamily }}
          >
            Tutti Fruity
          </div>
        </div>

        <Button 
          onClick={handleSave}
          disabled={saveMutation.isPending}
          className="w-full sm:w-auto"
        >
          {saveMutation.isPending ? "Sauvegarde..." : "Sauvegarder"}
        </Button>
      </div>
    </Card>
  );
}
