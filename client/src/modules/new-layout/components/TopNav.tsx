import { Settings } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { SettingsDialog } from "./SettingsDialog";

export type Section = "calendar" | "dashboard" | "notes" | "reward";

interface TopNavProps {
  activeSection: Section;
  onSectionChange: (section: Section) => void;
}

export function TopNav({ activeSection, onSectionChange }: TopNavProps) {
  const [settingsOpen, setSettingsOpen] = useState(false);

  const sections: { id: Section; label: string }[] = [
    { id: "calendar", label: "Calendrier" },
    { id: "dashboard", label: "Dashboard" },
    { id: "notes", label: "Notes" },
    { id: "reward", label: "Reward" },
  ];

  return (
    <>
      <nav className="border-b bg-background">
        <div className="flex items-center justify-between px-2 sm:px-4 md:px-6 h-12 sm:h-14">
          <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto flex-1">
            {sections.map((section) => (
              <Button
                key={section.id}
                variant={activeSection === section.id ? "default" : "ghost"}
                onClick={() => onSectionChange(section.id)}
                className="rounded-full text-xs sm:text-sm px-2 sm:px-4 h-8 sm:h-10 whitespace-nowrap flex-shrink-0"
              >
                {section.label}
              </Button>
            ))}
          </div>
          
          <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0 ml-2">
            <ThemeToggle />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSettingsOpen(true)}
              title="Settings"
              className="h-8 w-8 sm:h-10 sm:w-10"
            >
              <Settings className="w-4 h-4 sm:w-5 sm:h-5" />
            </Button>
          </div>
        </div>
      </nav>

      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent className="max-w-6xl max-h-[85vh] p-6">
          <DialogHeader>
            <DialogTitle>Settings</DialogTitle>
            <DialogDescription>
              Gérez tous les paramètres de votre application
            </DialogDescription>
          </DialogHeader>
          <div className="overflow-auto max-h-[calc(85vh-120px)]">
            <SettingsDialog />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
