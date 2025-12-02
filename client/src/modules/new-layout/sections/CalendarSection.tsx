import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Block, BlockConfig, BlockOption } from "../components/Block";
import { BlockGrid } from "../components/BlockGrid";
import { SharedCalendarHeader } from "../components/SharedCalendarHeader";
import { CreateTaskDialog } from "@/components/CreateTaskDialog";
import { CreateSavedTaskDialog } from "@/components/CreateSavedTaskDialog";
import { CreateMedicationDialog } from "@/components/CreateMedicationDialog";
import { CreateSleepDialog } from "@/components/CreateSleepDialog";
import { CreateMedicationTypeDialog } from "@/components/CreateMedicationTypeDialog";
import { EditMedicationTypeDialog } from "@/components/EditMedicationTypeDialog";
import { TodoListBlock } from "./blocks/TodoListBlock";
import { AssignedBlock } from "./blocks/AssignedBlock";
import { TasksOverBlock } from "./blocks/TasksOverBlock";
import { SavedTasksBlock } from "./blocks/SavedTasksBlock";
import { DebtsBlock } from "./blocks/DebtsBlock";
import { MedicationsBlock } from "./blocks/MedicationsBlock";
import { SleepBlock } from "./blocks/SleepBlock";
import { PharmacieBlock } from "./blocks/PharmacieBlock";
import { getCalendarEvents, getCategories, getSubcategories, getMedicationTypes, createCalendarEvent, createTask as createTaskApi, createSavedTask, createDebt, updateDebt, deleteDebt, getDebtPayments, createDebtPayment, deleteMedicationType } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { useNotification } from "@/hooks/use-notification";
import type { InsertCalendarEvent, InsertTask, InsertSavedTask, InsertDebt } from "@shared/schema";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card } from "@/components/ui/card";
import { format, parseISO } from "date-fns";
import { fr } from "date-fns/locale";
import { HexColorPicker } from "react-colorful";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Filter, X } from "lucide-react";

type BlockType = "todolist" | "assigned" | "tasksover" | "savedtasks" | "debts" | "medications" | "sleep" | "pharmacie";

const BLOCK_COMPONENTS: Record<BlockType, React.ComponentType<any>> = {
  todolist: TodoListBlock,
  assigned: AssignedBlock,
  tasksover: TasksOverBlock,
  savedtasks: SavedTasksBlock,
  debts: DebtsBlock,
  medications: MedicationsBlock,
  sleep: SleepBlock,
  pharmacie: PharmacieBlock,
};

const BLOCK_LABELS: Record<BlockType, string> = {
  todolist: "To-Do List",
  assigned: "Assigné",
  tasksover: "Tasks Done",
  savedtasks: "Tâches sauvegardées",
  debts: "Dettes",
  medications: "Prises",
  sleep: "Sommeil",
  pharmacie: "Pharmacie",
};

const ALTERNATIVE_BLOCKS: BlockOption[] = [
  { id: "todolist", label: "To-Do List" },
  { id: "assigned", label: "Assigné" },
  { id: "tasksover", label: "Tasks Done" },
  { id: "savedtasks", label: "Tâches sauvegardées" },
  { id: "debts", label: "Dettes" },
  { id: "medications", label: "Prises" },
  { id: "sleep", label: "Sommeil" },
  { id: "pharmacie", label: "Pharmacie" },
];

export function CalendarSection() {
  const { notify } = useNotification();
  
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  
  const [createTaskDialogOpen, setCreateTaskDialogOpen] = useState(false);
  const [createTaskInitialDate, setCreateTaskInitialDate] = useState<Date | null>(null);
  const [createTaskInitialTime, setCreateTaskInitialTime] = useState<string | null>(null);
  
  const [tasksOverEventTypeFilter, setTasksOverEventTypeFilter] = useState<"all" | "task" | "prise">("all");
  const [tasksOverPointTypeFilter, setTasksOverPointTypeFilter] = useState<"all" | "coin" | "ticket">("all");
  const [tasksOverCategoryFilter, setTasksOverCategoryFilter] = useState<string | null>(null);
  const [tasksOverSubcategoryFilter, setTasksOverSubcategoryFilter] = useState<string | null>(null);
  const [tasksOverMedicationTypeFilter, setTasksOverMedicationTypeFilter] = useState<string | null>(null);
  
  const [todoListFilterOpen, setTodoListFilterOpen] = useState(false);
  const [todoListPointTypeFilter, setTodoListPointTypeFilter] = useState<"all" | "coin" | "ticket">("all");
  const [todoListCategoryFilter, setTodoListCategoryFilter] = useState<string | null>(null);
  const [todoListSubcategoryFilter, setTodoListSubcategoryFilter] = useState<string | null>(null);
  
  const [assignedEventTypeFilter, setAssignedEventTypeFilter] = useState<"all" | "task" | "prise">("all");
  const [assignedPointTypeFilter, setAssignedPointTypeFilter] = useState<"all" | "coin" | "ticket">("all");
  const [assignedCategoryFilter, setAssignedCategoryFilter] = useState<string | null>(null);
  const [assignedSubcategoryFilter, setAssignedSubcategoryFilter] = useState<string | null>(null);
  const [assignedMedicationTypeFilter, setAssignedMedicationTypeFilter] = useState<string | null>(null);
  
  const [createSavedTaskDialogOpen, setCreateSavedTaskDialogOpen] = useState(false);
  const [savedTasksSelectedCategories, setSavedTasksSelectedCategories] = useState<Set<string>>(new Set());
  const [savedTasksSelectedSubcategories, setSavedTasksSelectedSubcategories] = useState<Set<string>>(new Set());
  const [transferDialogOpen, setTransferDialogOpen] = useState(false);
  const [taskToTransfer, setTaskToTransfer] = useState<any>(null);
  const [transferDate, setTransferDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [transferTime, setTransferTime] = useState("");
  
  const [createDebtDialogOpen, setCreateDebtDialogOpen] = useState(false);
  const [showCompletedDebts, setShowCompletedDebts] = useState(false);
  const [editDebtDialogOpen, setEditDebtDialogOpen] = useState(false);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [historyDialogOpen, setHistoryDialogOpen] = useState(false);
  const [selectedDebt, setSelectedDebt] = useState<any>(null);
  const [newDebt, setNewDebt] = useState({
    name: "",
    amount: "",
    currency: "€",
    object: "",
    date: new Date().toISOString().split('T')[0],
    type: "owed" as "owed" | "lent",
    progressColorStart: "#ef4444",
    progressColorEnd: "#22c55e",
  });
  const [newPayment, setNewPayment] = useState({
    amount: "",
    paymentDate: new Date().toISOString().split('T')[0],
    note: "",
  });
  
  const [createMedicationDialogOpen, setCreateMedicationDialogOpen] = useState(false);
  const [createSleepDialogOpen, setCreateSleepDialogOpen] = useState(false);
  const [createMedicationTypeDialogOpen, setCreateMedicationTypeDialogOpen] = useState(false);
  const [medicationDetailsDialogOpen, setMedicationDetailsDialogOpen] = useState(false);
  const [editMedicationTypeDialogOpen, setEditMedicationTypeDialogOpen] = useState(false);
  const [selectedMedication, setSelectedMedication] = useState<any>(null);

  const { data: calendarEvents = [] } = useQuery({
    queryKey: ["/api/calendar-events"],
    queryFn: getCalendarEvents,
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["/api/categories"],
    queryFn: getCategories,
  });

  const { data: subcategories = [] } = useQuery({
    queryKey: ["/api/subcategories"],
    queryFn: () => getSubcategories(),
  });

  const { data: medicationTypes = [] } = useQuery({
    queryKey: ["/api/medication-types"],
    queryFn: getMedicationTypes,
  });

  const filteredSubcategories = useMemo(() => {
    if (!tasksOverCategoryFilter) return subcategories;
    return subcategories.filter((sub: any) => sub.categoryId === tasksOverCategoryFilter);
  }, [subcategories, tasksOverCategoryFilter]);

  const todoListFilteredSubcategories = useMemo(() => {
    if (!todoListCategoryFilter) return subcategories;
    return subcategories.filter((sub: any) => sub.categoryId === todoListCategoryFilter);
  }, [subcategories, todoListCategoryFilter]);

  const assignedFilteredSubcategories = useMemo(() => {
    if (!assignedCategoryFilter) return subcategories;
    return subcategories.filter((sub: any) => sub.categoryId === assignedCategoryFilter);
  }, [subcategories, assignedCategoryFilter]);

  const todoListActiveFiltersCount = (todoListPointTypeFilter !== "all" ? 1 : 0) + 
    (todoListCategoryFilter ? 1 : 0) + 
    (todoListSubcategoryFilter ? 1 : 0);

  const assignedActiveFiltersCount = (assignedEventTypeFilter !== "all" ? 1 : 0) +
    (assignedPointTypeFilter !== "all" ? 1 : 0) + 
    (assignedCategoryFilter ? 1 : 0) + 
    (assignedSubcategoryFilter ? 1 : 0) +
    (assignedMedicationTypeFilter ? 1 : 0);

  const tasksOverActiveFiltersCount = (tasksOverEventTypeFilter !== "all" ? 1 : 0) +
    (tasksOverPointTypeFilter !== "all" ? 1 : 0) + 
    (tasksOverCategoryFilter ? 1 : 0) + 
    (tasksOverSubcategoryFilter ? 1 : 0) +
    (tasksOverMedicationTypeFilter ? 1 : 0);

  const resetTodoListFilters = () => {
    setTodoListPointTypeFilter("all");
    setTodoListCategoryFilter(null);
    setTodoListSubcategoryFilter(null);
  };

  const resetAssignedFilters = () => {
    setAssignedEventTypeFilter("all");
    setAssignedPointTypeFilter("all");
    setAssignedCategoryFilter(null);
    setAssignedSubcategoryFilter(null);
    setAssignedMedicationTypeFilter(null);
  };

  const resetTasksOverFilters = () => {
    setTasksOverEventTypeFilter("all");
    setTasksOverPointTypeFilter("all");
    setTasksOverCategoryFilter(null);
    setTasksOverSubcategoryFilter(null);
    setTasksOverMedicationTypeFilter(null);
  };

  const createEventMutation = useMutation({
    mutationFn: createCalendarEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/calendar-events'] });
      notify({ title: "✓ Créé!" });
      setCreateTaskDialogOpen(false);
    },
  });

  const createTaskMutation = useMutation({
    mutationFn: createTaskApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
      notify({ title: "✓ Créé!" });
      setCreateTaskDialogOpen(false);
    },
  });

  const createSavedTaskMutation = useMutation({
    mutationFn: createSavedTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/saved-tasks'] });
      notify({ title: "✓ Tâche sauvegardée créée!" });
      setCreateSavedTaskDialogOpen(false);
    },
  });

  const transferToCalendarMutation = useMutation({
    mutationFn: createCalendarEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/calendar-events'] });
      setTransferDialogOpen(false);
      setTaskToTransfer(null);
      setTransferDate(format(new Date(), 'yyyy-MM-dd'));
      setTransferTime("");
      notify({ title: "✓ Tâche transférée au calendrier!" });
    },
  });

  const createDebtMutation = useMutation({
    mutationFn: createDebt,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/debts'] });
      notify({ title: "✓ Dette ajoutée!" });
      setCreateDebtDialogOpen(false);
      setNewDebt({
        name: "",
        amount: "",
        currency: "€",
        object: "",
        date: new Date().toISOString().split('T')[0],
        type: "owed",
        progressColorStart: "#ef4444",
        progressColorEnd: "#22c55e",
      });
    },
  });

  const updateDebtMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => updateDebt(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/debts'] });
      setEditDebtDialogOpen(false);
      setSelectedDebt(null);
      notify({ title: "✓ Dette modifiée!" });
    },
  });

  const deleteDebtMutation = useMutation({
    mutationFn: deleteDebt,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/debts'] });
      notify({ title: "✓ Dette supprimée!" });
    },
  });

  const deleteMedicationTypeMutation = useMutation({
    mutationFn: deleteMedicationType,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['medication-types'] });
      notify({ title: "✓ Médicament supprimé!" });
    },
  });

  const createPaymentMutation = useMutation({
    mutationFn: ({ debtId, payment }: { debtId: string; payment: any }) => createDebtPayment(debtId, payment),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/debts'] });
      queryClient.invalidateQueries({ queryKey: ['/api/debts', selectedDebt?.id, 'payments'] });
      setPaymentDialogOpen(false);
      setNewPayment({
        amount: "",
        paymentDate: new Date().toISOString().split('T')[0],
        note: "",
      });
      notify({ title: "✓ Remboursement enregistré!" });
    },
  });

  const { data: debtPayments = [] } = useQuery({
    queryKey: ['/api/debts', selectedDebt?.id, 'payments'],
    queryFn: () => selectedDebt ? getDebtPayments(selectedDebt.id) : Promise.resolve([]),
    enabled: !!selectedDebt && historyDialogOpen,
  });

  const handleCreateTask = (taskData: any) => {
    if (taskData.date && taskData.time) {
      const event: InsertCalendarEvent = {
        title: taskData.title,
        date: new Date(taskData.date),
        time: taskData.time,
        categoryId: taskData.categoryId,
        subcategoryId: taskData.subcategoryId,
        pointType: taskData.pointType,
        points: taskData.points,
        xp: taskData.xp,
      };
      createEventMutation.mutate(event);
    } else {
      const task: InsertTask = {
        title: taskData.title,
        categoryId: taskData.categoryId,
        subcategoryId: taskData.subcategoryId,
        pointType: taskData.pointType,
        points: taskData.points,
        xp: taskData.xp,
      };
      createTaskMutation.mutate(task);
    }
  };

  const handleTodoListAdd = () => {
    setCreateTaskInitialDate(null);
    setCreateTaskInitialTime(null);
    setCreateTaskDialogOpen(true);
  };

  const handleAssignedAdd = () => {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    setCreateTaskInitialDate(selectedDate || new Date());
    setCreateTaskInitialTime(`${hours}:${minutes}`);
    setCreateTaskDialogOpen(true);
  };

  const toggleSavedTasksCategory = (categoryId: string) => {
    const newSet = new Set(savedTasksSelectedCategories);
    if (newSet.has(categoryId)) {
      newSet.delete(categoryId);
    } else {
      newSet.add(categoryId);
    }
    setSavedTasksSelectedCategories(newSet);
  };

  const toggleSavedTasksSubcategory = (subcategoryId: string) => {
    const newSet = new Set(savedTasksSelectedSubcategories);
    if (newSet.has(subcategoryId)) {
      newSet.delete(subcategoryId);
    } else {
      newSet.add(subcategoryId);
    }
    setSavedTasksSelectedSubcategories(newSet);
  };

  const resetSavedTasksFilters = () => {
    setSavedTasksSelectedCategories(new Set());
    setSavedTasksSelectedSubcategories(new Set());
  };

  const activeFiltersCount = savedTasksSelectedCategories.size + savedTasksSelectedSubcategories.size;

  const createBlockConfig = (blockType: BlockType): BlockConfig => {
    let canAdd = true;
    let canFilter = true;
    let onAdd = () => console.log(`Add to ${blockType}`);
    let onFilter = () => console.log(`Filter ${blockType}`);
    let filterComponent: React.ReactNode = undefined;

    switch (blockType) {
      case "todolist":
        onAdd = handleTodoListAdd;
        filterComponent = (
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="relative h-9 w-9 sm:h-10 sm:w-10 min-w-[36px] touch-manipulation"
                title="Filtrer"
              >
                <Filter className="w-4 h-4" />
                {todoListActiveFiltersCount > 0 && (
                  <Badge 
                    variant="destructive" 
                    className="absolute -top-1 -right-1 h-4 min-w-4 px-1 text-[10px] flex items-center justify-center"
                  >
                    {todoListActiveFiltersCount}
                  </Badge>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-72 p-3" align="end">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium text-sm">Filtres To-Do List</h4>
                  {todoListActiveFiltersCount > 0 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={resetTodoListFilters}
                      className="h-7 w-7"
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  )}
                </div>
                
                <Separator />

                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label className="text-xs font-medium">Type de points</Label>
                    <Select
                      value={todoListPointTypeFilter}
                      onValueChange={(value) => setTodoListPointTypeFilter(value as "all" | "coin" | "ticket")}
                    >
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Tous</SelectItem>
                        <SelectItem value="coin">Coins</SelectItem>
                        <SelectItem value="ticket">Tickets</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-medium">Catégorie</Label>
                    <Select
                      value={todoListCategoryFilter || "all"}
                      onValueChange={(value) => {
                        setTodoListCategoryFilter(value === "all" ? null : value);
                        setTodoListSubcategoryFilter(null);
                      }}
                    >
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Toutes les catégories</SelectItem>
                        {categories.map((category: any) => (
                          <SelectItem key={category.id} value={category.id}>
                            <span className="flex items-center gap-2">
                              {category.imageUrl ? (
                                <img src={category.imageUrl} alt="" className="w-4 h-4 object-contain" />
                              ) : category.emoji ? (
                                <span>{category.emoji}</span>
                              ) : null}
                              {category.name}
                            </span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {todoListCategoryFilter && todoListFilteredSubcategories.length > 0 && (
                    <div className="space-y-2">
                      <Label className="text-xs font-medium">Sous-catégorie</Label>
                      <Select
                        value={todoListSubcategoryFilter || "all"}
                        onValueChange={(value) => setTodoListSubcategoryFilter(value === "all" ? null : value)}
                      >
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Toutes les sous-catégories</SelectItem>
                          {todoListFilteredSubcategories.map((subcategory: any) => (
                            <SelectItem key={subcategory.id} value={subcategory.id}>
                              <span className="flex items-center gap-2">
                                {subcategory.imageUrl ? (
                                  <img src={subcategory.imageUrl} alt="" className="w-3 h-3 object-contain" />
                                ) : subcategory.emoji ? (
                                  <span className="text-xs">{subcategory.emoji}</span>
                                ) : null}
                                {subcategory.name}
                              </span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
              </div>
            </PopoverContent>
          </Popover>
        );
        break;
      case "assigned":
        onAdd = handleAssignedAdd;
        filterComponent = (
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="relative h-9 sm:h-10 w-9 sm:w-10 touch-manipulation min-w-[36px] min-h-[36px]"
                title="Filtrer"
              >
                <Filter className="w-4 h-4" />
                {assignedActiveFiltersCount > 0 && (
                  <Badge 
                    variant="destructive" 
                    className="absolute -top-1 -right-1 h-4 min-w-4 px-1 text-[10px] flex items-center justify-center"
                  >
                    {assignedActiveFiltersCount}
                  </Badge>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-72 p-3" align="end">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium text-sm">Filtres</h4>
                  {assignedActiveFiltersCount > 0 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={resetAssignedFilters}
                      className="h-7 w-7"
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  )}
                </div>
                
                <Separator />

                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label className="text-xs font-medium">Type</Label>
                    <Select
                      value={assignedEventTypeFilter}
                      onValueChange={(value) => setAssignedEventTypeFilter(value as "all" | "task" | "prise")}
                    >
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Tous</SelectItem>
                        <SelectItem value="task">Tâches</SelectItem>
                        <SelectItem value="prise">Prises</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-medium">Type de points</Label>
                    <Select
                      value={assignedPointTypeFilter}
                      onValueChange={(value) => setAssignedPointTypeFilter(value as "all" | "coin" | "ticket")}
                    >
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Tous</SelectItem>
                        <SelectItem value="coin">Coins</SelectItem>
                        <SelectItem value="ticket">Tickets</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {assignedEventTypeFilter !== "prise" && (
                    <>
                      <div className="space-y-2">
                        <Label className="text-xs font-medium">Catégorie</Label>
                        <Select
                          value={assignedCategoryFilter || "all"}
                          onValueChange={(value) => {
                            setAssignedCategoryFilter(value === "all" ? null : value);
                            setAssignedSubcategoryFilter(null);
                          }}
                        >
                          <SelectTrigger className="h-8 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">Toutes les catégories</SelectItem>
                            {categories.map((category: any) => (
                              <SelectItem key={category.id} value={category.id}>
                                <span className="flex items-center gap-2">
                                  {category.imageUrl ? (
                                    <img src={category.imageUrl} alt="" className="w-3 h-3 object-contain" />
                                  ) : category.emoji ? (
                                    <span className="text-xs">{category.emoji}</span>
                                  ) : null}
                                  {category.name}
                                </span>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {assignedCategoryFilter && assignedFilteredSubcategories.length > 0 && (
                        <div className="space-y-2">
                          <Label className="text-xs font-medium">Sous-catégorie</Label>
                          <Select
                            value={assignedSubcategoryFilter || "all"}
                            onValueChange={(value) => setAssignedSubcategoryFilter(value === "all" ? null : value)}
                          >
                            <SelectTrigger className="h-8 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">Toutes les sous-catégories</SelectItem>
                              {assignedFilteredSubcategories.map((subcategory: any) => (
                                <SelectItem key={subcategory.id} value={subcategory.id}>
                                  <span className="flex items-center gap-2">
                                    {subcategory.imageUrl ? (
                                      <img src={subcategory.imageUrl} alt="" className="w-3 h-3 object-contain" />
                                    ) : subcategory.emoji ? (
                                      <span className="text-xs">{subcategory.emoji}</span>
                                    ) : null}
                                    {subcategory.name}
                                  </span>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                    </>
                  )}

                  {assignedEventTypeFilter !== "task" && medicationTypes.length > 0 && (
                    <div className="space-y-2">
                      <Label className="text-xs font-medium">Type de médicament</Label>
                      <Select
                        value={assignedMedicationTypeFilter || "all"}
                        onValueChange={(value) => setAssignedMedicationTypeFilter(value === "all" ? null : value)}
                      >
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Tous les médicaments</SelectItem>
                          {medicationTypes.map((medType: any) => (
                            <SelectItem key={medType.id} value={medType.id}>
                              <span className="flex items-center gap-2">
                                {medType.imageUrl ? (
                                  <img src={medType.imageUrl} alt="" className="w-3 h-3 object-contain" />
                                ) : null}
                                {medType.name}
                              </span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
              </div>
            </PopoverContent>
          </Popover>
        );
        break;
      case "tasksover":
        canAdd = false;
        filterComponent = (
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="relative h-9 sm:h-10 w-9 sm:w-10 touch-manipulation min-w-[36px] min-h-[36px]"
                title="Filtrer"
              >
                <Filter className="w-4 h-4" />
                {tasksOverActiveFiltersCount > 0 && (
                  <Badge 
                    variant="destructive" 
                    className="absolute -top-1 -right-1 h-4 min-w-4 px-1 text-[10px] flex items-center justify-center"
                  >
                    {tasksOverActiveFiltersCount}
                  </Badge>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-72 p-3" align="end">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium text-sm">Filtres</h4>
                  {tasksOverActiveFiltersCount > 0 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={resetTasksOverFilters}
                      className="h-7 w-7"
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  )}
                </div>
                
                <Separator />

                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label className="text-xs font-medium">Type</Label>
                    <Select
                      value={tasksOverEventTypeFilter}
                      onValueChange={(value) => setTasksOverEventTypeFilter(value as "all" | "task" | "prise")}
                    >
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Tous</SelectItem>
                        <SelectItem value="task">Tâches</SelectItem>
                        <SelectItem value="prise">Prises</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-medium">Type de points</Label>
                    <Select
                      value={tasksOverPointTypeFilter}
                      onValueChange={(value) => setTasksOverPointTypeFilter(value as "all" | "coin" | "ticket")}
                    >
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Tous</SelectItem>
                        <SelectItem value="coin">Coins</SelectItem>
                        <SelectItem value="ticket">Tickets</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {tasksOverEventTypeFilter !== "prise" && (
                    <>
                      <div className="space-y-2">
                        <Label className="text-xs font-medium">Catégorie</Label>
                        <Select
                          value={tasksOverCategoryFilter || "all"}
                          onValueChange={(value) => {
                            setTasksOverCategoryFilter(value === "all" ? null : value);
                            setTasksOverSubcategoryFilter(null);
                          }}
                        >
                          <SelectTrigger className="h-8 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">Toutes les catégories</SelectItem>
                            {categories.map((category: any) => (
                              <SelectItem key={category.id} value={category.id}>
                                <span className="flex items-center gap-2">
                                  {category.imageUrl ? (
                                    <img src={category.imageUrl} alt="" className="w-3 h-3 object-contain" />
                                  ) : category.emoji ? (
                                    <span className="text-xs">{category.emoji}</span>
                                  ) : null}
                                  {category.name}
                                </span>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {tasksOverCategoryFilter && filteredSubcategories.length > 0 && (
                        <div className="space-y-2">
                          <Label className="text-xs font-medium">Sous-catégorie</Label>
                          <Select
                            value={tasksOverSubcategoryFilter || "all"}
                            onValueChange={(value) => setTasksOverSubcategoryFilter(value === "all" ? null : value)}
                          >
                            <SelectTrigger className="h-8 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">Toutes les sous-catégories</SelectItem>
                              {filteredSubcategories.map((subcategory: any) => (
                                <SelectItem key={subcategory.id} value={subcategory.id}>
                                  <span className="flex items-center gap-2">
                                    {subcategory.imageUrl ? (
                                      <img src={subcategory.imageUrl} alt="" className="w-3 h-3 object-contain" />
                                    ) : subcategory.emoji ? (
                                      <span className="text-xs">{subcategory.emoji}</span>
                                    ) : null}
                                    {subcategory.name}
                                  </span>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                    </>
                  )}

                  {tasksOverEventTypeFilter !== "task" && medicationTypes.length > 0 && (
                    <div className="space-y-2">
                      <Label className="text-xs font-medium">Type de médicament</Label>
                      <Select
                        value={tasksOverMedicationTypeFilter || "all"}
                        onValueChange={(value) => setTasksOverMedicationTypeFilter(value === "all" ? null : value)}
                      >
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Tous les médicaments</SelectItem>
                          {medicationTypes.map((medType: any) => (
                            <SelectItem key={medType.id} value={medType.id}>
                              <span className="flex items-center gap-2">
                                {medType.imageUrl ? (
                                  <img src={medType.imageUrl} alt="" className="w-3 h-3 object-contain" />
                                ) : null}
                                {medType.name}
                              </span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
              </div>
            </PopoverContent>
          </Popover>
        );
        break;
      case "savedtasks":
        onAdd = () => setCreateSavedTaskDialogOpen(true);
        filterComponent = (
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="relative"
                title="Filtrer"
              >
                <Filter className="w-4 h-4" />
                {activeFiltersCount > 0 && (
                  <Badge 
                    variant="destructive" 
                    className="absolute -top-1 -right-1 h-4 min-w-4 px-1 text-[10px] flex items-center justify-center"
                  >
                    {activeFiltersCount}
                  </Badge>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64 p-3" align="end">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium text-sm">Filtres</h4>
                  {activeFiltersCount > 0 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={resetSavedTasksFilters}
                      className="h-7 w-7"
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  )}
                </div>
                
                <Separator />

                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {categories.length === 0 ? (
                    <p className="text-xs text-muted-foreground text-center py-4">
                      Aucune catégorie
                    </p>
                  ) : (
                    categories.map((category: any) => {
                      const categorySubcategories = subcategories.filter(
                        (sub: any) => sub.categoryId === category.id
                      );
                      
                      return (
                        <div key={category.id} className="space-y-1">
                          <div className="flex items-center space-x-2">
                            <Checkbox
                              id={`saved-cat-${category.id}`}
                              checked={savedTasksSelectedCategories.has(category.id)}
                              onCheckedChange={() => toggleSavedTasksCategory(category.id)}
                              className="border-white data-[state=checked]:bg-white data-[state=checked]:text-black"
                            />
                            <label
                              htmlFor={`saved-cat-${category.id}`}
                              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex items-center gap-2"
                            >
                              {category.imageUrl ? (
                                <img src={category.imageUrl} alt={category.name} className="w-4 h-4 object-contain" />
                              ) : category.emoji ? (
                                <span>{category.emoji}</span>
                              ) : null}
                              <span>{category.name}</span>
                            </label>
                          </div>
                          
                          {categorySubcategories.length > 0 && savedTasksSelectedCategories.has(category.id) && (
                            <div className="ml-6 space-y-1 mt-1">
                              {categorySubcategories.map((subcategory: any) => (
                                <div key={subcategory.id} className="flex items-center space-x-2">
                                  <Checkbox
                                    id={`saved-sub-${subcategory.id}`}
                                    checked={savedTasksSelectedSubcategories.has(subcategory.id)}
                                    onCheckedChange={() => toggleSavedTasksSubcategory(subcategory.id)}
                                    className="border-white data-[state=checked]:bg-white data-[state=checked]:text-black"
                                  />
                                  <label
                                    htmlFor={`saved-sub-${subcategory.id}`}
                                    className="text-xs leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex items-center gap-2"
                                  >
                                    {subcategory.imageUrl ? (
                                      <img src={subcategory.imageUrl} alt={subcategory.name} className="w-3 h-3 object-contain" />
                                    ) : subcategory.emoji ? (
                                      <span className="text-xs">{subcategory.emoji}</span>
                                    ) : null}
                                    <span>{subcategory.name}</span>
                                  </label>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </PopoverContent>
          </Popover>
        );
        break;
      case "debts":
        onAdd = () => setCreateDebtDialogOpen(true);
        onFilter = () => setShowCompletedDebts(prev => !prev);
        break;
      case "medications":
        onAdd = () => setCreateMedicationDialogOpen(true);
        canFilter = false;
        break;
      case "sleep":
        onAdd = () => setCreateSleepDialogOpen(true);
        canFilter = false;
        break;
      case "pharmacie":
        onAdd = () => setCreateMedicationTypeDialogOpen(true);
        canFilter = false;
        break;
    }

    return {
      id: blockType,
      title: BLOCK_LABELS[blockType],
      component: BLOCK_COMPONENTS[blockType],
      canAdd,
      canFilter,
      canFullscreen: true,
      onAdd,
      onFilter,
      filterComponent,
    };
  };

  return (
    <div className="flex flex-col h-full">
      <SharedCalendarHeader 
        events={calendarEvents}
        onDateSelect={setSelectedDate}
      />
      
      <div className="space-y-2 sm:space-y-4">
        {/* Ligne 1: To-Do List + Assigné */}
        <BlockGrid columns={2}>
          <Block
            config={createBlockConfig("todolist")}
            componentProps={{ 
              selectedDate,
              pointTypeFilter: todoListPointTypeFilter,
              categoryFilter: todoListCategoryFilter,
              subcategoryFilter: todoListSubcategoryFilter,
            }}
          />
          
          <Block
            config={createBlockConfig("assigned")}
            componentProps={{ 
              selectedDate, 
              viewMode: "day",
              eventTypeFilter: assignedEventTypeFilter,
              pointTypeFilter: assignedPointTypeFilter,
              categoryFilter: assignedCategoryFilter,
              subcategoryFilter: assignedSubcategoryFilter,
              medicationTypeFilter: assignedMedicationTypeFilter,
            }}
          />
        </BlockGrid>

        {/* Ligne 2: Tasks Done + Save Tasks */}
        <BlockGrid columns={2}>
          <Block
            config={createBlockConfig("tasksover")}
            componentProps={{ 
              selectedDate,
              eventTypeFilter: tasksOverEventTypeFilter,
              pointTypeFilter: tasksOverPointTypeFilter,
              categoryFilter: tasksOverCategoryFilter,
              subcategoryFilter: tasksOverSubcategoryFilter,
              medicationTypeFilter: tasksOverMedicationTypeFilter,
            }}
          />
          
          <Block
            config={createBlockConfig("savedtasks")}
            componentProps={{ 
              selectedDate,
              selectedCategories: savedTasksSelectedCategories,
              selectedSubcategories: savedTasksSelectedSubcategories,
              onTransferToCalendar: (task: any) => {
                setTaskToTransfer(task);
                setTransferDate(selectedDate ? format(selectedDate, 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd'));
                setTransferTime("");
                setTransferDialogOpen(true);
              },
            }}
          />
        </BlockGrid>

        {/* Ligne 3: Dettes + Médicaments */}
        <BlockGrid columns={2}>
          <Block
            config={createBlockConfig("debts")}
            componentProps={{ 
              selectedDate,
              showCompleted: showCompletedDebts,
              onEdit: (debt: any) => {
                setSelectedDebt(debt);
                setNewDebt({
                  name: debt.name,
                  amount: debt.amount.toString(),
                  currency: debt.currency,
                  object: debt.object,
                  date: new Date(debt.date).toISOString().split('T')[0],
                  type: debt.type,
                  progressColorStart: debt.progressColorStart || "#ef4444",
                  progressColorEnd: debt.progressColorEnd || "#22c55e",
                });
                setEditDebtDialogOpen(true);
              },
              onDelete: (debtId: string) => {
                if (confirm("Êtes-vous sûr de vouloir supprimer cette dette ?")) {
                  deleteDebtMutation.mutate(debtId);
                }
              },
              onAddPayment: (debt: any) => {
                setSelectedDebt(debt);
                setPaymentDialogOpen(true);
              },
              onViewHistory: (debt: any) => {
                setSelectedDebt(debt);
                setHistoryDialogOpen(true);
              },
            }}
          />
          
          <Block
            config={createBlockConfig("medications")}
            componentProps={{ selectedDate }}
          />
        </BlockGrid>

        {/* Ligne 4: Sommeil + Pharmacie */}
        <BlockGrid columns={2}>
          <Block
            config={createBlockConfig("sleep")}
            componentProps={{ selectedDate }}
          />
          
          <Block
            config={createBlockConfig("pharmacie")}
            componentProps={{ 
              selectedDate,
              onViewDetails: (medication: any) => {
                setSelectedMedication(medication);
                setMedicationDetailsDialogOpen(true);
              },
              onEdit: (medication: any) => {
                setSelectedMedication(medication);
                setEditMedicationTypeDialogOpen(true);
              },
              onDelete: (medication: any) => {
                deleteMedicationTypeMutation.mutate(medication.id);
              },
            }}
          />
        </BlockGrid>
      </div>

      <CreateTaskDialog
        categories={categories}
        onCreateTask={handleCreateTask}
        initialDate={createTaskInitialDate}
        initialTime={createTaskInitialTime}
        open={createTaskDialogOpen}
        onOpenChange={setCreateTaskDialogOpen}
      />

      <CreateSavedTaskDialog
        open={createSavedTaskDialogOpen}
        onOpenChange={setCreateSavedTaskDialogOpen}
        onCreate={(task: InsertSavedTask) => createSavedTaskMutation.mutate(task)}
        categories={categories}
      />

      <Dialog open={transferDialogOpen} onOpenChange={setTransferDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Transférer vers le calendrier</DialogTitle>
          </DialogHeader>
          
          {taskToTransfer && (
            <div className="space-y-4 py-4">
              <div className="p-3 bg-muted rounded-lg">
                <p className="text-sm font-medium">{taskToTransfer.title}</p>
                <p className="text-xs text-muted-foreground">Cette tâche sera ajoutée au calendrier</p>
              </div>
              
              <div className="space-y-2">
                <Label>Date</Label>
                <Input
                  type="date"
                  value={transferDate}
                  onChange={(e) => setTransferDate(e.target.value)}
                />
              </div>
              
              <div className="space-y-2">
                <Label>Heure (optionnel)</Label>
                <Input
                  type="time"
                  value={transferTime}
                  onChange={(e) => setTransferTime(e.target.value)}
                  placeholder="Laisser vide pour une journée entière"
                />
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setTransferDialogOpen(false)}>
              Annuler
            </Button>
            <Button onClick={() => {
              if (taskToTransfer && transferDate) {
                const [year, month, day] = transferDate.split('-').map(Number);
                const localDate = new Date(year, month - 1, day);
                
                const eventData: InsertCalendarEvent = {
                  title: taskToTransfer.title,
                  date: localDate,
                  time: transferTime || "",
                  categoryId: taskToTransfer.categoryId || null,
                  subcategoryId: taskToTransfer.subcategoryId || null,
                  pointType: (taskToTransfer.pointType as "coin" | "ticket") || "coin",
                  points: taskToTransfer.points || 1,
                  xp: taskToTransfer.xp || 10,
                };
                transferToCalendarMutation.mutate(eventData);
              }
            }}>
              Transférer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={createDebtDialogOpen} onOpenChange={setCreateDebtDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nouvelle dette</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="debt-name">Nom</Label>
              <Input
                id="debt-name"
                value={newDebt.name}
                onChange={(e) => setNewDebt({ ...newDebt, name: e.target.value })}
                placeholder="Ex: Prêt voiture"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="debt-amount">Montant ({newDebt.currency})</Label>
                <Input
                  id="debt-amount"
                  type="number"
                  step="0.01"
                  value={newDebt.amount}
                  onChange={(e) => setNewDebt({ ...newDebt, amount: e.target.value })}
                  placeholder="1000.00"
                />
              </div>
              <div>
                <Label htmlFor="debt-currency">Monnaie</Label>
                <Select
                  value={newDebt.currency}
                  onValueChange={(value) => setNewDebt({ ...newDebt, currency: value })}
                >
                  <SelectTrigger id="debt-currency">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="€">€ (Euro)</SelectItem>
                    <SelectItem value="$">$ (Dollar)</SelectItem>
                    <SelectItem value="£">£ (Livre)</SelectItem>
                    <SelectItem value="¥">¥ (Yen)</SelectItem>
                    <SelectItem value="CHF">CHF (Franc)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div>
              <Label htmlFor="debt-object">Objet</Label>
              <Textarea
                id="debt-object"
                value={newDebt.object}
                onChange={(e) => setNewDebt({ ...newDebt, object: e.target.value })}
                placeholder="Description de la dette"
                className="min-h-20"
              />
            </div>
            
            <div>
              <Label htmlFor="debt-date">Date</Label>
              <Input
                id="debt-date"
                type="date"
                value={newDebt.date}
                onChange={(e) => setNewDebt({ ...newDebt, date: e.target.value })}
              />
            </div>
            
            <div>
              <Label>Type de dette</Label>
              <RadioGroup
                value={newDebt.type}
                onValueChange={(value: "owed" | "lent") => setNewDebt({ ...newDebt, type: value })}
                className="flex gap-4 mt-2"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="owed" id="type-owed" />
                  <Label htmlFor="type-owed" className="font-normal cursor-pointer">
                    Je dois
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="lent" id="type-lent" />
                  <Label htmlFor="type-lent" className="font-normal cursor-pointer">
                    On me doit
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <div className="space-y-4">
              <Label>Couleurs de la barre de progression</Label>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Couleur de début</Label>
                  <HexColorPicker
                    color={newDebt.progressColorStart}
                    onChange={(color) => setNewDebt({ ...newDebt, progressColorStart: color })}
                  />
                  <div className="flex items-center gap-2">
                    <div
                      className="w-8 h-8 rounded border"
                      style={{ backgroundColor: newDebt.progressColorStart }}
                    />
                    <Input
                      value={newDebt.progressColorStart}
                      onChange={(e) => setNewDebt({ ...newDebt, progressColorStart: e.target.value })}
                      className="flex-1 font-mono text-xs"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Couleur de fin</Label>
                  <HexColorPicker
                    color={newDebt.progressColorEnd}
                    onChange={(color) => setNewDebt({ ...newDebt, progressColorEnd: color })}
                  />
                  <div className="flex items-center gap-2">
                    <div
                      className="w-8 h-8 rounded border"
                      style={{ backgroundColor: newDebt.progressColorEnd }}
                    />
                    <Input
                      value={newDebt.progressColorEnd}
                      onChange={(e) => setNewDebt({ ...newDebt, progressColorEnd: e.target.value })}
                      className="flex-1 font-mono text-xs"
                    />
                  </div>
                </div>
              </div>
              <div className="mt-2">
                <Label className="text-xs text-muted-foreground mb-2">Aperçu du dégradé</Label>
                <div
                  className="w-full h-4 rounded"
                  style={{
                    background: `linear-gradient(to right, ${newDebt.progressColorStart}, ${newDebt.progressColorEnd})`,
                  }}
                />
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDebtDialogOpen(false)}>
              Annuler
            </Button>
            <Button onClick={() => {
              if (!newDebt.name || !newDebt.amount) return;
              const debtData: InsertDebt = {
                name: newDebt.name,
                amount: parseFloat(newDebt.amount),
                currency: newDebt.currency,
                object: newDebt.object,
                date: new Date(newDebt.date),
                type: newDebt.type,
                progressColorStart: newDebt.progressColorStart,
                progressColorEnd: newDebt.progressColorEnd,
              };
              createDebtMutation.mutate(debtData);
              setNewDebt({
                name: "",
                amount: "",
                currency: "€",
                object: "",
                date: new Date().toISOString().split('T')[0],
                type: "owed" as "owed" | "lent",
                progressColorStart: "#ef4444",
                progressColorEnd: "#22c55e",
              });
            }}>
              Ajouter
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <CreateMedicationDialog
        open={createMedicationDialogOpen}
        onOpenChange={setCreateMedicationDialogOpen}
        selectedDate={selectedDate || undefined}
      />

      <CreateSleepDialog
        open={createSleepDialogOpen}
        onOpenChange={setCreateSleepDialogOpen}
        selectedDate={selectedDate || undefined}
      />

      <CreateMedicationTypeDialog
        open={createMedicationTypeDialogOpen}
        onOpenChange={setCreateMedicationTypeDialogOpen}
      />

      <EditMedicationTypeDialog
        key={selectedMedication?.id || "empty"}
        open={editMedicationTypeDialogOpen}
        onOpenChange={(open) => {
          setEditMedicationTypeDialogOpen(open);
          if (!open) {
            setSelectedMedication(null);
          }
        }}
        medication={selectedMedication}
      />

      <Dialog open={editDebtDialogOpen} onOpenChange={setEditDebtDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Modifier la dette</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Nom</Label>
              <Input
                value={newDebt.name}
                onChange={(e) => setNewDebt({ ...newDebt, name: e.target.value })}
                placeholder="Ex: Prêt voiture"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Montant</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={newDebt.amount}
                  onChange={(e) => setNewDebt({ ...newDebt, amount: e.target.value })}
                />
              </div>
              
              <div className="space-y-2">
                <Label>Devise</Label>
                <Select value={newDebt.currency} onValueChange={(value) => setNewDebt({ ...newDebt, currency: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="€">€ (Euro)</SelectItem>
                    <SelectItem value="$">$ (Dollar)</SelectItem>
                    <SelectItem value="£">£ (Livre)</SelectItem>
                    <SelectItem value="¥">¥ (Yen)</SelectItem>
                    <SelectItem value="CHF">CHF (Franc)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>Objet</Label>
              <Input
                value={newDebt.object}
                onChange={(e) => setNewDebt({ ...newDebt, object: e.target.value })}
                placeholder="Description de la dette"
              />
            </div>
            
            <div className="space-y-2">
              <Label>Date</Label>
              <Input
                type="date"
                value={newDebt.date}
                onChange={(e) => setNewDebt({ ...newDebt, date: e.target.value })}
              />
            </div>
            
            <div className="space-y-2">
              <Label>Type</Label>
              <Select value={newDebt.type} onValueChange={(value: "owed" | "lent") => setNewDebt({ ...newDebt, type: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="owed">Je dois</SelectItem>
                  <SelectItem value="lent">On me doit</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDebtDialogOpen(false)}>
              Annuler
            </Button>
            <Button onClick={() => {
              if (selectedDebt && newDebt.name && newDebt.amount && newDebt.object) {
                updateDebtMutation.mutate({
                  id: selectedDebt.id,
                  data: {
                    name: newDebt.name,
                    amount: parseFloat(newDebt.amount),
                    object: newDebt.object,
                    date: new Date(newDebt.date),
                    currency: newDebt.currency,
                    type: newDebt.type,
                  }
                });
              }
            }}>
              Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={paymentDialogOpen} onOpenChange={setPaymentDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ajouter un remboursement</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            {selectedDebt && (
              <div className="p-3 bg-muted rounded-lg">
                <p className="text-sm font-medium">{selectedDebt.name}</p>
                <p className="text-xs text-muted-foreground">
                  Restant à payer: {(selectedDebt.amount - selectedDebt.totalPaid).toFixed(2)} {selectedDebt.currency}
                </p>
              </div>
            )}
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Montant ({selectedDebt?.currency || '€'})</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (selectedDebt) {
                      const remaining = selectedDebt.amount - selectedDebt.totalPaid;
                      setNewPayment({ ...newPayment, amount: remaining.toFixed(2) });
                    }
                  }}
                  className="text-xs h-7"
                >
                  Solder
                </Button>
              </div>
              <Input
                type="number"
                step="0.01"
                value={newPayment.amount}
                onChange={(e) => setNewPayment({ ...newPayment, amount: e.target.value })}
                placeholder="Montant du remboursement"
              />
            </div>
            
            <div className="space-y-2">
              <Label>Date du paiement</Label>
              <Input
                type="date"
                value={newPayment.paymentDate}
                onChange={(e) => setNewPayment({ ...newPayment, paymentDate: e.target.value })}
              />
            </div>
            
            <div className="space-y-2">
              <Label>Note (optionnel)</Label>
              <Input
                value={newPayment.note}
                onChange={(e) => setNewPayment({ ...newPayment, note: e.target.value })}
                placeholder="Ajouter une note..."
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setPaymentDialogOpen(false)}>
              Annuler
            </Button>
            <Button onClick={() => {
              if (selectedDebt && newPayment.amount) {
                createPaymentMutation.mutate({
                  debtId: selectedDebt.id,
                  payment: {
                    amount: parseFloat(newPayment.amount),
                    paymentDate: new Date(newPayment.paymentDate),
                    note: newPayment.note,
                  }
                });
              }
            }}>
              Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={historyDialogOpen} onOpenChange={setHistoryDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-auto">
          <DialogHeader>
            <DialogTitle>Historique des remboursements</DialogTitle>
          </DialogHeader>
          
          {selectedDebt && (
            <div className="space-y-4">
              <div className="p-3 bg-muted rounded-lg">
                <p className="text-sm font-medium">{selectedDebt.name}</p>
                <div className="flex justify-between text-xs text-muted-foreground mt-1">
                  <span>Total: {selectedDebt.amount.toFixed(2)} {selectedDebt.currency}</span>
                  <span>Payé: {selectedDebt.totalPaid.toFixed(2)} {selectedDebt.currency}</span>
                  <span>Reste: {(selectedDebt.amount - selectedDebt.totalPaid).toFixed(2)} {selectedDebt.currency}</span>
                </div>
              </div>
              
              <div className="space-y-3">
                {debtPayments.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8 text-sm">
                    Aucun remboursement enregistré
                  </p>
                ) : (
                  debtPayments.map((payment: any) => (
                    <Card key={payment.id} className="p-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-sm">
                              {payment.amount.toFixed(2)} {selectedDebt.currency}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {format(new Date(payment.paymentDate), "d MMM yyyy", { locale: fr })}
                            </span>
                          </div>
                          {payment.note && (
                            <p className="text-xs text-muted-foreground">{payment.note}</p>
                          )}
                        </div>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={medicationDetailsDialogOpen} onOpenChange={setMedicationDetailsDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-auto">
          <DialogHeader>
            <DialogTitle>Détails du médicament</DialogTitle>
          </DialogHeader>
          
          {selectedMedication && (
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                {selectedMedication.imageUrl && (
                  <img 
                    src={selectedMedication.imageUrl} 
                    alt={selectedMedication.name} 
                    className="w-24 h-24 object-cover rounded-lg flex-shrink-0" 
                  />
                )}
                <div className="flex-1">
                  <h3 className="text-xl font-bold mb-2">{selectedMedication.name}</h3>
                </div>
              </div>
              
              {selectedMedication.composition && (
                <div className="space-y-2">
                  <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Composition</h4>
                  <p className="text-sm leading-relaxed">{selectedMedication.composition}</p>
                </div>
              )}
              
              {selectedMedication.prescription && (
                <div className="space-y-2">
                  <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Ordonnance</h4>
                  <p className="text-sm leading-relaxed">{selectedMedication.prescription}</p>
                </div>
              )}
              
              {selectedMedication.referenceDoses && (
                <div className="space-y-2">
                  <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Doses de référence</h4>
                  <p className="text-sm leading-relaxed">{selectedMedication.referenceDoses}</p>
                </div>
              )}
              
              {selectedMedication.intakeTracking && (
                <div className="space-y-2">
                  <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Suivi des prises</h4>
                  <p className="text-sm leading-relaxed">{selectedMedication.intakeTracking}</p>
                </div>
              )}
              
              {selectedMedication.additionalDetails && (
                <div className="space-y-2">
                  <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Détails supplémentaires</h4>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{selectedMedication.additionalDetails}</p>
                </div>
              )}
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setMedicationDetailsDialogOpen(false)}>
              Fermer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
