import { Switch, Route, useRoute } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider, useQuery, useQueryClient } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ThemeToggle } from "@/components/ThemeToggle";
import TodoListPage from "@/pages/TodoListPage";
import CalendarPage from "@/pages/CalendarPage";
import SavedTasksPage from "@/pages/SavedTasksPage";
import TasksOverPage from "@/pages/TasksOverPage";
import WalletPage from "@/pages/WalletPage";
import RewardsPage from "@/pages/RewardsPage";
import RewardsWonPage from "@/pages/RewardsWonPage";
import DebtsPage from "@/pages/DebtsPage";
import PilsPage from "@/pages/PilsPage";
import SettingsPage from "@/pages/SettingsPage";
import NewLayoutPage from "@/pages/NewLayoutPage";
import NotFound from "@/pages/not-found";
import logoPath from "@assets/logo 1_1759500977690.png";
import { useSpinnerNotification } from "@/hooks/use-spinner-notification";
import { Loader2 } from "lucide-react";
import { getXpStats, getEvolutionStages, cleanupExpiredCalendarEvents } from "@/lib/api";
import { useEffect } from "react";

// Cleanup component that runs inside QueryClientProvider
function CalendarCleanup() {
  const queryClientInstance = useQueryClient();

  useEffect(() => {
    cleanupExpiredCalendarEvents()
      .then((result) => {
        if (result.movedCount > 0) {
          console.log(`Moved ${result.movedCount} expired event(s) to To-Do List:`, result.movedEvents);
        }
        // Always refresh tasks and calendar events after cleanup
        // (even if movedCount is 0, in case of partial failures)
        queryClientInstance.invalidateQueries({ queryKey: ['/api/tasks'] });
        queryClientInstance.invalidateQueries({ queryKey: ['/api/calendar-events'] });
      })
      .catch((error) => {
        console.error("Failed to cleanup expired events:", error);
      });
  }, [queryClientInstance]);

  return null;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={NewLayoutPage} />
      <Route path="/old" component={TodoListPage} />
      <Route path="/calendar" component={CalendarPage} />
      <Route path="/saved-tasks" component={SavedTasksPage} />
      <Route path="/tasks-over" component={TasksOverPage} />
      <Route path="/wallet" component={WalletPage} />
      <Route path="/rewards" component={RewardsPage} />
      <Route path="/rewards-won" component={RewardsWonPage} />
      <Route path="/debts" component={DebtsPage} />
      <Route path="/pils" component={PilsPage} />
      <Route path="/settings" component={SettingsPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function RouterWrapper() {
  const [isNewLayout] = useRoute("/");
  
  if (isNewLayout) {
    return <Router />;
  }
  
  return (
    <SidebarProvider style={{"--sidebar-width": "16rem", "--sidebar-width-icon": "3rem"} as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <div className="flex flex-col flex-1">
          <Header />
          <main className="flex-1 overflow-auto">
            <Router />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function Header() {
  const { isSpinning } = useSpinnerNotification();

  const { data: xpStats } = useQuery({
    queryKey: ["/api/xp/stats"],
    queryFn: getXpStats,
  });

  const { data: stages = [] } = useQuery({
    queryKey: ["/api/evolution-stages"],
    queryFn: getEvolutionStages,
  });

  const currentStage = stages.find((s: any) => s.id === xpStats?.currentStageId) || stages[0];
  const portraitUrl = currentStage?.portraitUrl || logoPath;
  const stageName = currentStage?.name || "SouthFlows";
  const customFontUrl = currentStage?.customFontUrl;

  useEffect(() => {
    if (!customFontUrl) return;

    const fontFace = new FontFace(
      `CustomStageFont-${currentStage?.id}`,
      `url(${customFontUrl})`
    );

    fontFace.load().then((loadedFace) => {
      document.fonts.add(loadedFace);
    }).catch((error) => {
      console.error('Failed to load custom font:', error);
    });
  }, [customFontUrl, currentStage?.id]);

  const stageNameStyle = customFontUrl 
    ? { fontFamily: `CustomStageFont-${currentStage?.id}, sans-serif` }
    : {};

  return (
    <header className="flex items-center justify-between p-4 border-b">
      <div className="flex items-center gap-3">
        <SidebarTrigger data-testid="button-sidebar-toggle" />
        <img 
          key={currentStage?.id || 'default'}
          src={portraitUrl} 
          alt="Portrait" 
          className="w-10 h-10 rounded-full object-cover"
        />
        <span 
          className="text-xl font-bold" 
          style={stageNameStyle}
        >
          {stageName}
        </span>
        {isSpinning && (
          <Loader2 
            className="w-4 h-4 text-primary animate-spin" 
            data-testid="spinner-notification"
          />
        )}
      </div>
      <ThemeToggle />
    </header>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <CalendarCleanup />
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <RouterWrapper />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
