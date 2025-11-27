import { useQuery } from "@tanstack/react-query";
import { getSetting } from "@/lib/api";

// Ajoutez cette interface
interface XpSettings {
  emoji: string;
  imageUrl: string | null;
}

export function useXpLogo() {
  const { data: xpSettings } = useQuery({
    queryKey: ["/api/settings/xp_logo"],
    queryFn: () => getSetting("xp_logo"),
  });

  let xpLogo: XpSettings = { emoji: "⭐", imageUrl: null };

  if (xpSettings) {
    try {
      xpLogo = typeof xpSettings.value === 'string' 
        ? JSON.parse(xpSettings.value) as XpSettings
        : xpSettings.value as XpSettings;
    } catch (e) {
      console.error("Failed to parse xp settings", e);
    }
  }

  return xpLogo;
}