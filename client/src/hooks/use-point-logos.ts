import { useQuery } from "@tanstack/react-query";
import { getSetting } from "@/lib/api";

// Ajoutez cette interface au début du fichier
interface PointSettings {
  emoji: string;
  imageUrl: string | null;
}

export function usePointLogos() {
  const { data: ticketSettings } = useQuery({
    queryKey: ["/api/settings/ticket_logo"],
    queryFn: () => getSetting("ticket_logo"),
  });

  const { data: coinSettings } = useQuery({
    queryKey: ["/api/settings/coin_logo"],
    queryFn: () => getSetting("coin_logo"),
  });

  let ticketLogo: PointSettings = { emoji: "🎫", imageUrl: null };
  let coinLogo: PointSettings = { emoji: "💰", imageUrl: null };

  if (ticketSettings) {
    try {
      ticketLogo = typeof ticketSettings.value === 'string' 
        ? JSON.parse(ticketSettings.value) as PointSettings
        : ticketSettings.value as PointSettings;
    } catch (e) {
      console.error("Failed to parse ticket settings", e);
    }
  }

  if (coinSettings) {
    try {
      coinLogo = typeof coinSettings.value === 'string'
        ? JSON.parse(coinSettings.value) as PointSettings
        : coinSettings.value as PointSettings;
    } catch (e) {
      console.error("Failed to parse coin settings", e);
    }
  }

  return {
    ticketLogo,
    coinLogo,
  };
}