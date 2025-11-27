import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Pill, Moon, Plus, Activity } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getMedications, getSleepSessions } from "@/lib/api";
import { CreateMedicationDialog } from "@/components/CreateMedicationDialog";
import { CreateSleepDialog } from "@/components/CreateSleepDialog";
import { MedicationCalendarView } from "@/components/MedicationCalendarView";
import { SleepCalendarView } from "@/components/SleepCalendarView";
import { PharmaciePage } from "@/components/PharmaciePage";

export default function PilsPage() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedTab, setSelectedTab] = useState("medications");
  const [showCreateMedication, setShowCreateMedication] = useState(false);
  const [showCreateSleep, setShowCreateSleep] = useState(false);
  const [editingMedication, setEditingMedication] = useState<any>(null);
  const [editingSleep, setEditingSleep] = useState<any>(null);

  const { data: medications = [] } = useQuery({
    queryKey: ["medications"],
    queryFn: getMedications,
  });

  const { data: sleepSessions = [] } = useQuery({
    queryKey: ["sleep-sessions"],
    queryFn: getSleepSessions,
  });

  return (
    <div className="container mx-auto p-4 md:p-6 space-y-4 md:space-y-6">
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="medications" className="gap-2">
            <Activity className="w-4 h-4" />
            Médicaments
          </TabsTrigger>
          <TabsTrigger value="sleep" className="gap-2">
            <Moon className="w-4 h-4" />
            Sommeil
          </TabsTrigger>
          <TabsTrigger value="pharmacie" className="gap-2">
            <Pill className="w-4 h-4" />
            Pharmacie
          </TabsTrigger>
        </TabsList>

        <TabsContent value="medications" className="space-y-4 md:space-y-6 mt-4 md:mt-6">
          <div className="flex justify-end mb-4">
            <Button onClick={() => setShowCreateMedication(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Ajouter
            </Button>
          </div>
          <MedicationCalendarView
            medications={medications.map((m: any) => ({
              ...m,
              medicationDate: typeof m.medicationDate === 'string' ? m.medicationDate : m.medicationDate.toISOString(),
            }))}
            onDateClick={(date) => setSelectedDate(date)}
            onEdit={(medication) => {
              setEditingMedication(medication);
              setShowCreateMedication(true);
            }}
          />
        </TabsContent>

        <TabsContent value="sleep" className="space-y-4 md:space-y-6 mt-4 md:mt-6">
          <div className="flex justify-end mb-4">
            <Button onClick={() => setShowCreateSleep(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Ajouter
            </Button>
          </div>
          <SleepCalendarView
            sessions={sleepSessions.map((s: any) => ({
              ...s,
              sleepDate: typeof s.sleepDate === 'string' ? s.sleepDate : s.sleepDate.toISOString(),
            }))}
            onDateClick={(date) => setSelectedDate(date)}
            onEdit={(session) => {
              setEditingSleep(session);
              setShowCreateSleep(true);
            }}
          />
        </TabsContent>

        <TabsContent value="pharmacie" className="space-y-4 md:space-y-6 mt-4 md:mt-6">
          <PharmaciePage />
        </TabsContent>
      </Tabs>

      <CreateMedicationDialog
        open={showCreateMedication}
        onOpenChange={(open: boolean) => {
          setShowCreateMedication(open);
          if (!open) setEditingMedication(null);
        }}
        medication={editingMedication}
        selectedDate={selectedDate}
      />

      <CreateSleepDialog
        open={showCreateSleep}
        onOpenChange={(open: boolean) => {
          setShowCreateSleep(open);
          if (!open) setEditingSleep(null);
        }}
        session={editingSleep}
        selectedDate={selectedDate}
      />
    </div>
  );
}
