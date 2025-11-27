import { usePointLogos } from "@/hooks/use-point-logos";

interface PointLogoProps {
  type: "ticket" | "coin";
  className?: string;
}

const convertTextSizeToImageSize = (className: string): string => {
  const sizeMap: Record<string, string> = {
    'text-xs': 'w-3 h-3',
    'text-sm': 'w-3.5 h-3.5',
    'text-base': 'w-4 h-4',
    'text-lg': 'w-4 h-4',
    'text-xl': 'w-5 h-5',
    'text-2xl': 'w-6 h-6',
    'text-3xl': 'w-8 h-8',
    'text-4xl': 'w-9 h-9',
    'text-5xl': 'w-12 h-12',
    'text-6xl': 'w-16 h-16',
  };
  
  const classes = className.split(' ');
  const textSizePattern = /^(.*:)?text-(xs|sm|base|lg|xl|2xl|3xl|4xl|5xl|6xl)$/;
  const nonSizeClasses = classes.filter(c => !textSizePattern.test(c));
  
  let sizeClass = "w-5 h-5";
  for (const cls of classes) {
    const baseClass = cls.split(':').pop() || '';
    if (sizeMap[baseClass]) {
      sizeClass = sizeMap[baseClass];
      break;
    }
  }
  
  return `${sizeClass} object-contain ${nonSizeClasses.join(' ')}`.trim();
};

export function PointLogo({ type, className = "text-xl" }: PointLogoProps) {
  const { ticketLogo, coinLogo } = usePointLogos();
  const logo = type === "ticket" ? ticketLogo : coinLogo;

  if (logo.imageUrl) {
    return <img src={logo.imageUrl} alt={type} className={convertTextSizeToImageSize(className)} />;
  }

  return <span className={className}>{logo.emoji}</span>;
}
