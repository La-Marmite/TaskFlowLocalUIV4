import { useState } from "react";
import * as Icons from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Search } from "lucide-react";

interface IconPickerProps {
  value: string;
  onChange: (icon: string) => void;
  label?: string;
}

const POPULAR_ICONS = [
  // App Sections
  "CheckSquare", "Calendar", "Save", "Skull", "TrendingUp", "Wallet",
  "Trophy", "PartyPopper", "MessageSquare", "DollarSign", "Cross", "Settings",
  
  // Navigation & UI
  "Home", "Menu", "MoreVertical", "MoreHorizontal", "ChevronRight", "ChevronLeft",
  "ChevronUp", "ChevronDown", "ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown",
  "ChevronsRight", "ChevronsLeft", "ChevronsUp", "ChevronsDown",
  
  // Actions & Tools
  "Plus", "Minus", "Check", "X", "Edit", "Trash", "Copy", "Clipboard",
  "Download", "Upload", "Send", "Share", "ExternalLink", "Link",
  "Search", "Filter", "SlidersHorizontal", "Settings2", "RefreshCw",
  
  // Files & Folders
  "File", "FileText", "FilePlus", "FileEdit", "FileCheck", "FileX",
  "Folder", "FolderOpen", "FolderPlus", "Archive", "Package",
  
  // Communication
  "Mail", "Phone", "PhoneCall", "PhoneIncoming", "PhoneOutgoing",
  "MessageCircle", "MessageSquare", "Send", "Bell", "BellRing", "BellOff",
  
  // Social & Media
  "Camera", "Image", "Film", "Video", "Music", "Mic", "Radio",
  "Headphones", "Play", "Pause", "SkipBack", "SkipForward",
  
  // Business & Finance
  "Briefcase", "ShoppingCart", "ShoppingBag", "CreditCard", "Banknote",
  "Coins", "Wallet", "Receipt", "Calculator", "TrendingUp", "TrendingDown",
  "BarChart", "BarChart2", "BarChart3", "LineChart", "PieChart",
  "Activity", "DollarSign", "Euro", "PoundSterling", "Percent",
  
  // Users & People
  "User", "Users", "UserPlus", "UserMinus", "UserCheck", "UserX",
  "Contact", "Users2", "UserCircle", "UserSquare",
  
  // Objects & Items
  "Book", "BookOpen", "Bookmark", "Tag", "Tags", "Gift", "Award",
  "Flag", "Star", "Heart", "Diamond", "Crown", "Gem",
  
  // Technology
  "Laptop", "Monitor", "Smartphone", "Tablet", "Watch", "Cpu",
  "HardDrive", "Server", "Database", "Cloud",
  "Wifi", "WifiOff", "Bluetooth", "Battery", "BatteryCharging", "Plug",
  
  // Transportation
  "Car", "Bike", "Bus", "Train", "Plane", "Ship", "Truck",
  "MapPin", "Map", "Navigation", "Compass", "Anchor",
  
  // Nature & Weather
  "Sun", "Moon", "Sunset", "Sunrise", "CloudRain", "CloudSnow",
  "Snowflake", "Flame", "Droplet", "Wind", "Zap", "Leaf",
  "Trees", "Flower", "Sparkles",
  
  // Food & Drink
  "Coffee", "Beer", "Wine", "Pizza", "Cake", "IceCream",
  "Apple", "Cookie", "UtensilsCrossed", "ChefHat",
  
  // Security & Privacy
  "Lock", "Unlock", "Key", "Shield", "ShieldCheck", "ShieldAlert",
  "Eye", "EyeOff", "Fingerprint", "Scan", "QrCode",
  
  // Emotions & Reactions
  "Smile", "Frown", "Meh", "Laugh", "ThumbsUp", "ThumbsDown",
  "Heart", "HeartCrack", "HeartHandshake", "PartyPopper", "Sparkles",
  
  // Health & Fitness
  "Activity", "Heart", "HeartPulse", "Pill", "Syringe", "Dumbbell",
  "Bike", "Timer", "Watch", "Thermometer", "Stethoscope",
  
  // Education & Learning
  "GraduationCap", "BookOpen", "Library", "School", "Microscope",
  "Beaker", "FlaskConical", "Atom", "Brain", "Lightbulb",
  
  // Time & Calendar
  "Clock", "AlarmClock", "Timer", "Hourglass", "Calendar",
  "CalendarDays", "CalendarCheck", "CalendarClock", "CalendarX",
  
  // Gaming & Entertainment
  "Gamepad", "Gamepad2", "Dices", "Puzzle", "Swords", "Target",
  "Medal", "Trophy", "Joystick", "Radio", "Tv",
  
  // Tools & Construction
  "Wrench", "Hammer", "Drill", "Ruler", "PenTool", "Paintbrush",
  "Scissors", "Box", "Container",
  
  // Shapes & Symbols
  "Circle", "Square", "Triangle", "Diamond", "Hexagon", "Pentagon",
  "Info", "AlertCircle", "AlertTriangle", "CheckCircle", "XCircle",
  "HelpCircle", "MinusCircle", "PlusCircle", "ZapOff",
  
  // Misc
  "Rocket", "Globe", "Mountain", "Palette", "Glasses", "Umbrella",
  "Bug", "Bot", "Waypoints", "Route", "Milestone", "Goal"
];

export function IconPicker({ value, onChange, label = "Icône" }: IconPickerProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filteredIcons = POPULAR_ICONS.filter((iconName) =>
    iconName.toLowerCase().includes(search.toLowerCase())
  );

  const CurrentIcon = (Icons as any)[value] || Icons.HelpCircle;

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" className="w-full justify-start gap-2">
            <CurrentIcon className="w-4 h-4" />
            <span>{value || "Sélectionner une icône"}</span>
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Choisir une icône</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher une icône..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <ScrollArea className="h-[400px] pr-4">
              <div className="grid grid-cols-6 sm:grid-cols-8 gap-2">
                {filteredIcons.map((iconName) => {
                  const IconComponent = (Icons as any)[iconName];
                  if (!IconComponent) return null;

                  return (
                    <button
                      key={iconName}
                      onClick={() => {
                        onChange(iconName);
                        setOpen(false);
                      }}
                      className={`
                        flex flex-col items-center gap-1 p-3 rounded-lg border transition-colors
                        hover:bg-accent hover:border-primary
                        ${value === iconName ? "bg-accent border-primary" : ""}
                      `}
                      title={iconName}
                    >
                      <IconComponent className="w-5 h-5" />
                      <span className="text-[9px] text-center leading-tight line-clamp-1">
                        {iconName}
                      </span>
                    </button>
                  );
                })}
              </div>
            </ScrollArea>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
