import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload, X, Ticket, Coins, Trophy, CheckSquare, Clock, Star } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { uploadCategoryImage, getSetting, setSetting } from "@/lib/api";

interface PointSettings {
  emoji: string;
  imageUrl: string | null;
}

export function PointsManager() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const ticketInputRef = useRef<HTMLInputElement>(null);
  const coinInputRef = useRef<HTMLInputElement>(null);
  const rewardsInputRef = useRef<HTMLInputElement>(null);
  const tasksInputRef = useRef<HTMLInputElement>(null);
  const timeInputRef = useRef<HTMLInputElement>(null);

  const [ticketEmoji, setTicketEmoji] = useState("🎫");
  const [ticketImageUrl, setTicketImageUrl] = useState<string | null>(null);
  const [ticketUploading, setTicketUploading] = useState(false);

  const [coinEmoji, setCoinEmoji] = useState("💰");
  const [coinImageUrl, setCoinImageUrl] = useState<string | null>(null);
  const [coinUploading, setCoinUploading] = useState(false);

  const [rewardsEmoji, setRewardsEmoji] = useState("🏆");
  const [rewardsImageUrl, setRewardsImageUrl] = useState<string | null>(null);
  const [rewardsUploading, setRewardsUploading] = useState(false);

  const [tasksEmoji, setTasksEmoji] = useState("✅");
  const [tasksImageUrl, setTasksImageUrl] = useState<string | null>(null);
  const [tasksUploading, setTasksUploading] = useState(false);

  const [timeEmoji, setTimeEmoji] = useState("⚰️");
  const [timeImageUrl, setTimeImageUrl] = useState<string | null>(null);
  const [timeUploading, setTimeUploading] = useState(false);

  const [xpEmoji, setXpEmoji] = useState("⭐");
  const [xpImageUrl, setXpImageUrl] = useState<string | null>(null);
  const [xpUploading, setXpUploading] = useState(false);
  const xpInputRef = useRef<HTMLInputElement>(null);

  const { data: ticketSettings } = useQuery({
    queryKey: ["setting", "ticket_logo"],
    queryFn: () => getSetting("ticket_logo"),
  });

  const { data: coinSettings } = useQuery({
    queryKey: ["setting", "coin_logo"],
    queryFn: () => getSetting("coin_logo"),
  });

  const { data: rewardsSettings } = useQuery({
    queryKey: ["setting", "rewards_logo"],
    queryFn: () => getSetting("rewards_logo"),
  });

  const { data: tasksSettings } = useQuery({
    queryKey: ["setting", "tasks_logo"],
    queryFn: () => getSetting("tasks_logo"),
  });

  const { data: timeSettings } = useQuery({
    queryKey: ["setting", "time_logo"],
    queryFn: () => getSetting("time_logo"),
  });

  const { data: xpSettings } = useQuery({
    queryKey: ["setting", "xp_logo"],
    queryFn: () => getSetting("xp_logo"),
  });

  useEffect(() => {
    if (ticketSettings) {
      try {
        const settings: PointSettings = typeof ticketSettings.value === 'string'
          ? JSON.parse(ticketSettings.value)
          : ticketSettings.value as PointSettings;
        setTicketEmoji(settings.emoji || "🎫");
        setTicketImageUrl(settings.imageUrl);
      } catch (e) {
        console.error("Failed to parse ticket settings", e);
      }
    }
  }, [ticketSettings]);

  useEffect(() => {
    if (coinSettings) {
      try {
        const settings: PointSettings = typeof coinSettings.value === 'string'
          ? JSON.parse(coinSettings.value)
          : coinSettings.value as PointSettings;
        setCoinEmoji(settings.emoji || "💰");
        setCoinImageUrl(settings.imageUrl);
      } catch (e) {
        console.error("Failed to parse coin settings", e);
      }
    }
  }, [coinSettings]);

  useEffect(() => {
    if (rewardsSettings) {
      try {
        const settings: PointSettings = typeof rewardsSettings.value === 'string'
          ? JSON.parse(rewardsSettings.value)
          : rewardsSettings.value as PointSettings;
        setRewardsEmoji(settings.emoji || "🏆");
        setRewardsImageUrl(settings.imageUrl);
      } catch (e) {
        console.error("Failed to parse rewards settings", e);
      }
    }
  }, [rewardsSettings]);

  useEffect(() => {
    if (tasksSettings) {
      try {
        const settings: PointSettings = typeof tasksSettings.value === 'string'
          ? JSON.parse(tasksSettings.value)
          : tasksSettings.value as PointSettings;
        setTasksEmoji(settings.emoji || "✅");
        setTasksImageUrl(settings.imageUrl);
      } catch (e) {
        console.error("Failed to parse tasks settings", e);
      }
    }
  }, [tasksSettings]);

  useEffect(() => {
    if (timeSettings) {
      try {
        const settings: PointSettings = typeof timeSettings.value === 'string'
          ? JSON.parse(timeSettings.value)
          : timeSettings.value as PointSettings;
        setTimeEmoji(settings.emoji || "⚰️");
        setTimeImageUrl(settings.imageUrl);
      } catch (e) {
        console.error("Failed to parse time settings", e);
      }
    }
  }, [timeSettings]);

  useEffect(() => {
    if (xpSettings) {
      try {
        const settings: PointSettings = typeof xpSettings.value === 'string'
          ? JSON.parse(xpSettings.value)
          : xpSettings.value as PointSettings;
        setXpEmoji(settings.emoji || "⭐");
        setXpImageUrl(settings.imageUrl);
      } catch (e) {
        console.error("Failed to parse xp settings", e);
      }
    }
  }, [xpSettings]);

  const saveSettingMutation = useMutation({
    mutationFn: ({ key, value }: { key: string; value: string }) => setSetting(key, value),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["setting", variables.key] });
      toast({ title: "Logo sauvegardé!" });
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de sauvegarder le logo",
        variant: "destructive",
      });
    },
  });

  const saveTicketSettings = (emoji: string, imageUrl: string | null) => {
    const settings: PointSettings = { emoji, imageUrl };
    saveSettingMutation.mutate({
      key: "ticket_logo",
      value: JSON.stringify(settings),
    });
  };

  const saveCoinSettings = (emoji: string, imageUrl: string | null) => {
    const settings: PointSettings = { emoji, imageUrl };
    saveSettingMutation.mutate({
      key: "coin_logo",
      value: JSON.stringify(settings),
    });
  };

  const saveRewardsSettings = (emoji: string, imageUrl: string | null) => {
    const settings: PointSettings = { emoji, imageUrl };
    saveSettingMutation.mutate({
      key: "rewards_logo",
      value: JSON.stringify(settings),
    });
  };

  const saveTasksSettings = (emoji: string, imageUrl: string | null) => {
    const settings: PointSettings = { emoji, imageUrl };
    saveSettingMutation.mutate({
      key: "tasks_logo",
      value: JSON.stringify(settings),
    });
  };

  const saveTimeSettings = (emoji: string, imageUrl: string | null) => {
    const settings: PointSettings = { emoji, imageUrl };
    saveSettingMutation.mutate({
      key: "time_logo",
      value: JSON.stringify(settings),
    });
  };

  const saveXpSettings = (emoji: string, imageUrl: string | null) => {
    const settings: PointSettings = { emoji, imageUrl };
    saveSettingMutation.mutate({
      key: "xp_logo",
      value: JSON.stringify(settings),
    });
  };

  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "ticket" | "coin" | "rewards" | "tasks" | "time" | "xp"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "Fichier trop volumineux",
        description: "L'image doit faire moins de 5MB",
        variant: "destructive",
      });
      return;
    }

    if (type === "ticket") setTicketUploading(true);
    else if (type === "coin") setCoinUploading(true);
    else if (type === "rewards") setRewardsUploading(true);
    else if (type === "tasks") setTasksUploading(true);
    else if (type === "time") setTimeUploading(true);
    else if (type === "xp") setXpUploading(true);

    try {
      const { imageUrl } = await uploadCategoryImage(file);
      
      if (type === "ticket") {
        setTicketImageUrl(imageUrl);
        setTicketEmoji("");
        saveTicketSettings("", imageUrl);
      } else if (type === "coin") {
        setCoinImageUrl(imageUrl);
        setCoinEmoji("");
        saveCoinSettings("", imageUrl);
      } else if (type === "rewards") {
        setRewardsImageUrl(imageUrl);
        setRewardsEmoji("");
        saveRewardsSettings("", imageUrl);
      } else if (type === "tasks") {
        setTasksImageUrl(imageUrl);
        setTasksEmoji("");
        saveTasksSettings("", imageUrl);
      } else if (type === "time") {
        setTimeImageUrl(imageUrl);
        setTimeEmoji("");
        saveTimeSettings("", imageUrl);
      } else if (type === "xp") {
        setXpImageUrl(imageUrl);
        setXpEmoji("");
        saveXpSettings("", imageUrl);
      }
      
      toast({ title: "Image uploadée et sauvegardée!" });
    } catch (error) {
      toast({
        title: "Échec de l'upload",
        description: "Impossible d'uploader l'image",
        variant: "destructive",
      });
    } finally {
      if (type === "ticket") setTicketUploading(false);
      else if (type === "coin") setCoinUploading(false);
      else if (type === "rewards") setRewardsUploading(false);
      else if (type === "tasks") setTasksUploading(false);
      else if (type === "time") setTimeUploading(false);
      else if (type === "xp") setXpUploading(false);
    }
  };

  const clearImage = (type: "ticket" | "coin" | "rewards" | "tasks" | "time" | "xp") => {
    if (type === "ticket") {
      setTicketImageUrl(null);
      setTicketEmoji("🎫");
      saveTicketSettings("🎫", null);
      if (ticketInputRef.current) ticketInputRef.current.value = "";
    } else if (type === "coin") {
      setCoinImageUrl(null);
      setCoinEmoji("💰");
      saveCoinSettings("💰", null);
      if (coinInputRef.current) coinInputRef.current.value = "";
    } else if (type === "rewards") {
      setRewardsImageUrl(null);
      setRewardsEmoji("🏆");
      saveRewardsSettings("🏆", null);
      if (rewardsInputRef.current) rewardsInputRef.current.value = "";
    } else if (type === "tasks") {
      setTasksImageUrl(null);
      setTasksEmoji("✅");
      saveTasksSettings("✅", null);
      if (tasksInputRef.current) tasksInputRef.current.value = "";
    } else if (type === "time") {
      setTimeImageUrl(null);
      setTimeEmoji("⚰️");
      saveTimeSettings("⚰️", null);
      if (timeInputRef.current) timeInputRef.current.value = "";
    } else if (type === "xp") {
      setXpImageUrl(null);
      setXpEmoji("⭐");
      saveXpSettings("⭐", null);
      if (xpInputRef.current) xpInputRef.current.value = "";
    }
  };

  const handleEmojiChange = (type: "ticket" | "coin" | "rewards" | "tasks" | "time" | "xp", value: string) => {
    if (type === "ticket") {
      setTicketEmoji(value);
      saveTicketSettings(value, ticketImageUrl);
    } else if (type === "coin") {
      setCoinEmoji(value);
      saveCoinSettings(value, coinImageUrl);
    } else if (type === "rewards") {
      setRewardsEmoji(value);
      saveRewardsSettings(value, rewardsImageUrl);
    } else if (type === "tasks") {
      setTasksEmoji(value);
      saveTasksSettings(value, tasksImageUrl);
    } else if (type === "time") {
      setTimeEmoji(value);
      saveTimeSettings(value, timeImageUrl);
    } else if (type === "xp") {
      setXpEmoji(value);
      saveXpSettings(value, xpImageUrl);
    }
  };

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <div className="flex items-center gap-2 mb-4">
          <Ticket className="w-5 h-5" />
          <h3 className="text-lg font-semibold">Logo Jeton</h3>
        </div>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="ticket-emoji">Emoji</Label>
            <Input
              id="ticket-emoji"
              value={ticketEmoji}
              onChange={(e) => handleEmojiChange("ticket", e.target.value)}
              placeholder="🎫"
              maxLength={2}
              disabled={!!ticketImageUrl}
            />
          </div>

          <div className="space-y-2">
            <Label>Image (optionnel - remplace l'emoji)</Label>
            <div className="flex items-center gap-2">
              <input
                ref={ticketInputRef}
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/webp"
                onChange={(e) => handleFileUpload(e, "ticket")}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => ticketInputRef.current?.click()}
                disabled={ticketUploading}
                className="flex-1"
              >
                <Upload className="w-4 h-4 mr-2" />
                {ticketUploading ? "Upload..." : "Uploader une image"}
              </Button>
              {ticketImageUrl && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => clearImage("ticket")}
                >
                  <X className="w-4 h-4" />
                </Button>
              )}
            </div>
            {ticketImageUrl && (
              <div className="mt-2 p-2 border rounded flex items-center gap-2">
                <img src={ticketImageUrl} alt="Ticket" className="w-12 h-12 object-contain" />
                <span className="text-sm text-muted-foreground">Image uploadée</span>
              </div>
            )}
          </div>
        </div>
      </Card>

      <Card className="p-4">
        <div className="flex items-center gap-2 mb-4">
          <Coins className="w-5 h-5" />
          <h3 className="text-lg font-semibold">Logo Coin</h3>
        </div>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="coin-emoji">Emoji</Label>
            <Input
              id="coin-emoji"
              value={coinEmoji}
              onChange={(e) => handleEmojiChange("coin", e.target.value)}
              placeholder="💰"
              maxLength={2}
              disabled={!!coinImageUrl}
            />
          </div>

          <div className="space-y-2">
            <Label>Image (optionnel - remplace l'emoji)</Label>
            <div className="flex items-center gap-2">
              <input
                ref={coinInputRef}
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/webp"
                onChange={(e) => handleFileUpload(e, "coin")}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => coinInputRef.current?.click()}
                disabled={coinUploading}
                className="flex-1"
              >
                <Upload className="w-4 h-4 mr-2" />
                {coinUploading ? "Upload..." : "Uploader une image"}
              </Button>
              {coinImageUrl && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => clearImage("coin")}
                >
                  <X className="w-4 h-4" />
                </Button>
              )}
            </div>
            {coinImageUrl && (
              <div className="mt-2 p-2 border rounded flex items-center gap-2">
                <img src={coinImageUrl} alt="Coin" className="w-12 h-12 object-contain" />
                <span className="text-sm text-muted-foreground">Image uploadée</span>
              </div>
            )}
          </div>
        </div>
      </Card>

      <Card className="p-4">
        <div className="flex items-center gap-2 mb-4">
          <Trophy className="w-5 h-5" />
          <h3 className="text-lg font-semibold">Logo Récompenses</h3>
        </div>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="rewards-emoji">Emoji</Label>
            <Input
              id="rewards-emoji"
              value={rewardsEmoji}
              onChange={(e) => handleEmojiChange("rewards", e.target.value)}
              placeholder="🏆"
              maxLength={2}
              disabled={!!rewardsImageUrl}
            />
          </div>

          <div className="space-y-2">
            <Label>Image (optionnel - remplace l'emoji)</Label>
            <div className="flex items-center gap-2">
              <input
                ref={rewardsInputRef}
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/webp"
                onChange={(e) => handleFileUpload(e, "rewards")}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => rewardsInputRef.current?.click()}
                disabled={rewardsUploading}
                className="flex-1"
              >
                <Upload className="w-4 h-4 mr-2" />
                {rewardsUploading ? "Upload..." : "Uploader une image"}
              </Button>
              {rewardsImageUrl && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => clearImage("rewards")}
                >
                  <X className="w-4 h-4" />
                </Button>
              )}
            </div>
            {rewardsImageUrl && (
              <div className="mt-2 p-2 border rounded flex items-center gap-2">
                <img src={rewardsImageUrl} alt="Rewards" className="w-12 h-12 object-contain" />
                <span className="text-sm text-muted-foreground">Image uploadée</span>
              </div>
            )}
          </div>
        </div>
      </Card>

      <Card className="p-4">
        <div className="flex items-center gap-2 mb-4">
          <CheckSquare className="w-5 h-5" />
          <h3 className="text-lg font-semibold">Logo Tâches accomplies</h3>
        </div>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="tasks-emoji">Emoji</Label>
            <Input
              id="tasks-emoji"
              value={tasksEmoji}
              onChange={(e) => handleEmojiChange("tasks", e.target.value)}
              placeholder="✅"
              maxLength={2}
              disabled={!!tasksImageUrl}
            />
          </div>

          <div className="space-y-2">
            <Label>Image (optionnel - remplace l'emoji)</Label>
            <div className="flex items-center gap-2">
              <input
                ref={tasksInputRef}
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/webp"
                onChange={(e) => handleFileUpload(e, "tasks")}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => tasksInputRef.current?.click()}
                disabled={tasksUploading}
                className="flex-1"
              >
                <Upload className="w-4 h-4 mr-2" />
                {tasksUploading ? "Upload..." : "Uploader une image"}
              </Button>
              {tasksImageUrl && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => clearImage("tasks")}
                >
                  <X className="w-4 h-4" />
                </Button>
              )}
            </div>
            {tasksImageUrl && (
              <div className="mt-2 p-2 border rounded flex items-center gap-2">
                <img src={tasksImageUrl} alt="Tasks" className="w-12 h-12 object-contain" />
                <span className="text-sm text-muted-foreground">Image uploadée</span>
              </div>
            )}
          </div>
        </div>
      </Card>

      <Card className="p-4">
        <div className="flex items-center gap-2 mb-4">
          <Clock className="w-5 h-5" />
          <h3 className="text-lg font-semibold">Logo Temps Restant</h3>
        </div>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="time-emoji">Emoji</Label>
            <Input
              id="time-emoji"
              value={timeEmoji}
              onChange={(e) => handleEmojiChange("time", e.target.value)}
              placeholder="⚰️"
              maxLength={2}
              disabled={!!timeImageUrl}
            />
          </div>

          <div className="space-y-2">
            <Label>Image (optionnel - remplace l'emoji)</Label>
            <div className="flex items-center gap-2">
              <input
                ref={timeInputRef}
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/webp"
                onChange={(e) => handleFileUpload(e, "time")}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => timeInputRef.current?.click()}
                disabled={timeUploading}
                className="flex-1"
              >
                <Upload className="w-4 h-4 mr-2" />
                {timeUploading ? "Upload..." : "Uploader une image"}
              </Button>
              {timeImageUrl && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => clearImage("time")}
                >
                  <X className="w-4 h-4" />
                </Button>
              )}
            </div>
            {timeImageUrl && (
              <div className="mt-2 p-2 border rounded flex items-center gap-2">
                <img src={timeImageUrl} alt="Time" className="w-12 h-12 object-contain" />
                <span className="text-sm text-muted-foreground">Image uploadée</span>
              </div>
            )}
          </div>
        </div>
      </Card>

      <Card className="p-4">
        <div className="flex items-center gap-2 mb-4">
          <Star className="w-5 h-5" />
          <h3 className="text-lg font-semibold">Logo XP</h3>
        </div>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="xp-emoji">Emoji</Label>
            <Input
              id="xp-emoji"
              value={xpEmoji}
              onChange={(e) => handleEmojiChange("xp", e.target.value)}
              placeholder="⭐"
              maxLength={2}
              disabled={!!xpImageUrl}
            />
          </div>

          <div className="space-y-2">
            <Label>Image (optionnel - remplace l'emoji)</Label>
            <div className="flex items-center gap-2">
              <input
                ref={xpInputRef}
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/webp"
                onChange={(e) => handleFileUpload(e, "xp")}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => xpInputRef.current?.click()}
                disabled={xpUploading}
                className="flex-1"
              >
                <Upload className="w-4 h-4 mr-2" />
                {xpUploading ? "Upload..." : "Uploader une image"}
              </Button>
              {xpImageUrl && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => clearImage("xp")}
                >
                  <X className="w-4 h-4" />
                </Button>
              )}
            </div>
            {xpImageUrl && (
              <div className="mt-2 p-2 border rounded flex items-center gap-2">
                <img src={xpImageUrl} alt="XP" className="w-12 h-12 object-contain" />
                <span className="text-sm text-muted-foreground">Image uploadée</span>
              </div>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
