import { useCustomIcons } from "@/hooks/use-custom-icons";

interface CustomIconProps {
  type: "rewards" | "tasks" | "time" | "xp";
  className?: string;
}

export function CustomIcon({ type, className = "w-5 h-5" }: CustomIconProps) {
  const { rewardsIcon, tasksIcon, timeIcon, xpIcon } = useCustomIcons();
  
  const icon = type === "rewards" ? rewardsIcon : type === "tasks" ? tasksIcon : type === "time" ? timeIcon : xpIcon;

  if (icon.imageUrl) {
    return <img src={icon.imageUrl} alt={type} className={className} />;
  }

  return <span className={className.includes('w-') ? className : 'text-xl'}>{icon.emoji}</span>;
}
