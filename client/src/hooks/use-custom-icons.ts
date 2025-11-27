import { useQuery } from "@tanstack/react-query";
import { getSetting } from "@/lib/api";

// Ajoutez cette interface
interface IconSettings {
  emoji: string;
  imageUrl: string | null;
}

export function useCustomIcons() {
  const { data: rewardsSettings } = useQuery({
    queryKey: ["/api/settings/rewards_logo"],
    queryFn: () => getSetting("rewards_logo"),
  });

  const { data: tasksSettings } = useQuery({
    queryKey: ["/api/settings/tasks_logo"],
    queryFn: () => getSetting("tasks_logo"),
  });

  const { data: timeSettings } = useQuery({
    queryKey: ["/api/settings/time_logo"],
    queryFn: () => getSetting("time_logo"),
  });

  const { data: xpSettings } = useQuery({
    queryKey: ["/api/settings/xp_logo"],
    queryFn: () => getSetting("xp_logo"),
  });

  const parseSettings = (data: any, defaultEmoji: string): IconSettings => {
    if (!data?.value) return { emoji: defaultEmoji, imageUrl: null };
    
    try {
      const settings = typeof data.value === 'string' 
        ? JSON.parse(data.value) 
        : data.value;
      return {
        emoji: settings.emoji || defaultEmoji,
        imageUrl: settings.imageUrl || null
      };
    } catch {
      return { emoji: defaultEmoji, imageUrl: null };
    }
  };

  const rewardsIcon = parseSettings(rewardsSettings, "🏆");
  const tasksIcon = parseSettings(tasksSettings, "✅");
  const timeIcon = parseSettings(timeSettings, "⚰️");
  const xpIcon = parseSettings(xpSettings, "⭐");

  return {
    rewardsIcon,
    tasksIcon,
    timeIcon,
    xpIcon,
  };
}