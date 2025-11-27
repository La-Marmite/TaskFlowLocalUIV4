import { useState } from "react";
import { TopNav, Section } from "./components/TopNav";
import { CalendarSection } from "./sections/CalendarSection";
import { DashboardSection } from "./sections/DashboardSection";
import { NotesSection } from "./sections/NotesSection";
import { RewardSection } from "./sections/RewardSection";

export function LayoutShell() {
  const [activeSection, setActiveSection] = useState<Section>("calendar");

  return (
    <div className="flex flex-col h-screen">
      <TopNav activeSection={activeSection} onSectionChange={setActiveSection} />
      
      <main className="flex-1 overflow-auto">
        {activeSection === "calendar" && <CalendarSection />}
        {activeSection === "dashboard" && <DashboardSection />}
        {activeSection === "notes" && <NotesSection />}
        {activeSection === "reward" && <RewardSection />}
      </main>
    </div>
  );
}
