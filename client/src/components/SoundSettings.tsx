import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { getSetting, uploadAudio, setSetting } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { useNotification } from "@/hooks/use-notification";
import { Button } from "@/components/ui/button";
import { Upload, Play, X } from "lucide-react";

const soundEvents = [
  { key: "sound_task_validation", label: "Validation de tâche" },
  { key: "sound_level_up", label: "Passage de niveau" },
  { key: "sound_reward_purchase", label: "Achat de récompense" },
  { key: "sound_reward_consume", label: "Consommation de récompense" },
  { key: "sound_reward_stored", label: "Stockage de récompense" },
  { key: "sound_note_create", label: "Création de note" },
  { key: "sound_wheel_spin", label: "Lancement de roue" },
];

export function SoundSettings() {
  const { notify } = useNotification();
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);

  const settingMutation = useMutation({
    mutationFn: ({ key, value }: { key: string; value: string }) => setSetting(key, value),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: [`/api/settings/${variables.key}`] });
      queryClient.invalidateQueries({ queryKey: ['/api/settings'] });
    },
  });

  const uploadMutation = useMutation({
    mutationFn: uploadAudio,
    onSuccess: async (data: { audioUrl: string }, variables: FormData) => {
      const audioUrl = data.audioUrl;
      const settingKey = variables.get('setting_key') as string;
      
      await settingMutation.mutateAsync({
        key: settingKey,
        value: audioUrl,
      });
      
      notify({ title: "✓ Son uploadé!" });
      setUploadingKey(null);
    },
    onError: (error: any) => {
      notify({
        title: "Erreur",
        description: error.message || "Impossible d'uploader le son",
        variant: "destructive",
      });
      setUploadingKey(null);
    },
  });

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>, settingKey: string) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('audio', file);
    formData.append('setting_key', settingKey);
    
    setUploadingKey(settingKey);
    uploadMutation.mutate(formData);
  };

  const handleRemoveSound = (settingKey: string) => {
    settingMutation.mutate({
      key: settingKey,
      value: '',
    });
  };

  const handlePlaySound = (settingKey: string) => {
    const { data: setting } = queryClient.getQueryState([`/api/settings/${settingKey}`]) || {};
    const audioUrl = (setting as any)?.value;
    
    if (audioUrl) {
      const audio = new Audio(audioUrl);
      audio.volume = 1.0;
      audio.play().catch(() => {
        notify({
          title: "Erreur",
          description: "Impossible de lire le son",
          variant: "destructive",
        });
      });
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h3 className="text-base sm:text-lg font-semibold mb-4">Effets sonores</h3>
        <p className="text-xs sm:text-sm text-muted-foreground">
          Le volume des sons dépend du volume de votre appareil.
        </p>
      </div>

      <div className="space-y-3 sm:space-y-4">
        <h4 className="text-xs sm:text-sm font-medium text-muted-foreground">Sons personnalisés</h4>
        {soundEvents.map((event) => (
          <SoundEventRow
            key={event.key}
            settingKey={event.key}
            label={event.label}
            onUpload={(e) => handleFileUpload(e, event.key)}
            onRemove={() => handleRemoveSound(event.key)}
            onPlay={() => handlePlaySound(event.key)}
            uploading={uploadingKey === event.key}
          />
        ))}
      </div>

      <p className="text-[10px] sm:text-xs text-muted-foreground">
        Formats supportés : MP3, WAV, OGG, M4A (max 10 MB)
      </p>
    </div>
  );
}

interface SoundEventRowProps {
  settingKey: string;
  label: string;
  onUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onRemove: () => void;
  onPlay: () => void;
  uploading: boolean;
}

function SoundEventRow({ 
  settingKey, 
  label, 
  onUpload, 
  onRemove, 
  onPlay,
  uploading 
}: SoundEventRowProps) {
  const { data: setting } = useQuery({
    queryKey: [`/api/settings/${settingKey}`],
    queryFn: () => getSetting(settingKey),
  });

  const hasSound = !!setting?.value;

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3 p-2 sm:p-3 border rounded-lg bg-card">
      <div className="flex-1 min-w-0">
        <p className="text-xs sm:text-sm font-medium">{label}</p>
        {hasSound && (
          <p className="text-[10px] sm:text-xs text-muted-foreground truncate">
            {setting.value.split('/').pop()}
          </p>
        )}
      </div>
      <div className="flex items-center gap-1.5 sm:gap-2 w-full sm:w-auto">
        {hasSound && (
          <>
            <Button
              size="sm"
              variant="outline"
              onClick={onPlay}
              className="gap-1 text-xs flex-1 sm:flex-initial"
            >
              <Play className="w-3 h-3" />
              <span className="hidden sm:inline">Test</span>
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={onRemove}
              className="text-destructive hover:text-destructive flex-shrink-0"
            >
              <X className="w-3 h-3 sm:w-4 sm:h-4" />
            </Button>
          </>
        )}
        <label className="flex-1 sm:flex-initial">
          <input
            type="file"
            accept="audio/mp3,audio/wav,audio/ogg,audio/m4a"
            onChange={onUpload}
            className="hidden"
            disabled={uploading}
          />
          <Button
            size="sm"
            variant={hasSound ? "outline" : "default"}
            className="gap-1 w-full text-xs"
            asChild
            disabled={uploading}
          >
            <span>
              <Upload className="w-3 h-3" />
              {uploading ? "..." : hasSound ? "Changer" : "Upload"}
            </span>
          </Button>
        </label>
      </div>
    </div>
  );
}
