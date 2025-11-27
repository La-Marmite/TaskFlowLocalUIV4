import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getDebts, createDebt, deleteDebt, updateDebt, createDebtPayment, getDebtPayments } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Calendar, Plus, Trash2, DollarSign, CalendarIcon, MoreVertical, Edit, History } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import type { Debt } from "@shared/schema";

export default function DebtsPage() {
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [paymentHistoryDialogOpen, setPaymentHistoryDialogOpen] = useState(false);
  const [completedHistoryDialogOpen, setCompletedHistoryDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedDebt, setSelectedDebt] = useState<Debt | null>(null);
  const [debtToDelete, setDebtToDelete] = useState<string | null>(null);

  const [newDebt, setNewDebt] = useState({
    name: "",
    amount: "",
    object: "",
    date: format(new Date(), "yyyy-MM-dd"),
    currency: "€",
    type: "owed" as "owed" | "lent",
    progressColorStart: "#10b981",
    progressColorEnd: "#3b82f6",
  });

  const [editDebt, setEditDebt] = useState({
    name: "",
    amount: "",
    object: "",
    date: format(new Date(), "yyyy-MM-dd"),
    currency: "€",
    type: "owed" as "owed" | "lent",
    progressColorStart: "#10b981",
    progressColorEnd: "#3b82f6",
  });

  const [newPayment, setNewPayment] = useState({
    amount: "",
    paymentDate: format(new Date(), "yyyy-MM-dd"),
    note: "",
  });

  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: debts = [] } = useQuery({
    queryKey: ["/api/debts"],
    queryFn: getDebts,
  });

  const { data: payments = [] } = useQuery({
    queryKey: ["/api/debts", selectedDebt?.id, "payments"],
    queryFn: () => selectedDebt ? getDebtPayments(selectedDebt.id) : Promise.resolve([]),
    enabled: !!selectedDebt && paymentHistoryDialogOpen,
  });

  // Séparer les dettes actives et terminées
  const activeDebts = debts.filter(debt => debt.totalPaid < debt.amount);
  const completedDebts = debts.filter(debt => debt.totalPaid >= debt.amount);

  const createDebtMutation = useMutation({
    mutationFn: createDebt,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/debts"] });
      setAddDialogOpen(false);
      setNewDebt({
        name: "",
        amount: "",
        object: "",
        date: format(new Date(), "yyyy-MM-dd"),
        currency: "€",
        type: "owed" as "owed" | "lent",
        progressColorStart: "#10b981",
        progressColorEnd: "#3b82f6",
      });
      toast({
        title: "Dette ajoutée",
        description: "La dette a été ajoutée avec succès",
      });
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible d'ajouter la dette",
        variant: "destructive",
      });
    },
  });

  const updateDebtMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => updateDebt(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/debts"] });
      setEditDialogOpen(false);
      setSelectedDebt(null);
      toast({
        title: "Dette modifiée",
        description: "La dette a été modifiée avec succès",
      });
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de modifier la dette",
        variant: "destructive",
      });
    },
  });

  const deleteDebtMutation = useMutation({
    mutationFn: deleteDebt,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/debts"] });
      setDeleteDialogOpen(false);
      setDebtToDelete(null);
      toast({
        title: "Dette supprimée",
        description: "La dette a été supprimée avec succès",
      });
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de supprimer la dette",
        variant: "destructive",
      });
    },
  });

  const createPaymentMutation = useMutation({
    mutationFn: ({ debtId, payment }: { debtId: string; payment: any }) =>
      createDebtPayment(debtId, payment),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/debts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/debts", selectedDebt?.id, "payments"] });
      setPaymentDialogOpen(false);
      setNewPayment({
        amount: "",
        paymentDate: format(new Date(), "yyyy-MM-dd"),
        note: "",
      });
      toast({
        title: "Remboursement enregistré",
        description: "Le remboursement a été ajouté avec succès",
      });
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible d'enregistrer le remboursement",
        variant: "destructive",
      });
    },
  });

  const handleCreateDebt = () => {
    if (!newDebt.name || !newDebt.amount || !newDebt.object) {
      toast({
        title: "Champs requis",
        description: "Veuillez remplir tous les champs",
        variant: "destructive",
      });
      return;
    }

    createDebtMutation.mutate({
      name: newDebt.name,
      amount: parseFloat(newDebt.amount),
      object: newDebt.object,
      date: new Date(newDebt.date),
      currency: newDebt.currency,
      type: newDebt.type,
      progressColorStart: newDebt.progressColorStart,
      progressColorEnd: newDebt.progressColorEnd,
    });
  };

  const handleCreatePayment = () => {
    if (!selectedDebt || !newPayment.amount) {
      toast({
        title: "Champs requis",
        description: "Veuillez saisir un montant",
        variant: "destructive",
      });
      return;
    }

    createPaymentMutation.mutate({
      debtId: selectedDebt.id,
      payment: {
        amount: parseFloat(newPayment.amount),
        paymentDate: new Date(newPayment.paymentDate),
        note: newPayment.note,
      },
    });
  };

  const handleEditDebt = () => {
    if (!selectedDebt || !editDebt.name || !editDebt.amount || !editDebt.object) {
      toast({
        title: "Champs requis",
        description: "Veuillez remplir tous les champs",
        variant: "destructive",
      });
      return;
    }

    updateDebtMutation.mutate({
      id: selectedDebt.id,
      data: {
        name: editDebt.name,
        amount: parseFloat(editDebt.amount),
        object: editDebt.object,
        date: new Date(editDebt.date),
        currency: editDebt.currency,
        type: editDebt.type,
        progressColorStart: editDebt.progressColorStart,
        progressColorEnd: editDebt.progressColorEnd,
      },
    });
  };

  const openEditDialog = (debt: Debt) => {
    setSelectedDebt(debt);
    setEditDebt({
      name: debt.name,
      amount: debt.amount.toString(),
      object: debt.object,
      date: format(new Date(debt.date), "yyyy-MM-dd"),
      currency: debt.currency,
      type: debt.type as "owed" | "lent",
      progressColorStart: debt.progressColorStart,
      progressColorEnd: debt.progressColorEnd,
    });
    setEditDialogOpen(true);
  };

  const handleDeleteDebt = () => {
    if (debtToDelete) {
      deleteDebtMutation.mutate(debtToDelete);
    }
  };

  const getProgressPercentage = (debt: Debt) => {
    return Math.min(100, (debt.totalPaid / debt.amount) * 100);
  };

  const getStatusBadgeColor = (debt: Debt) => {
    if (debt.status === "paid") return "bg-green-500";
    return "bg-yellow-500";
  };

  return (
    <div className="container mx-auto p-2 sm:p-4 space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-0">
        <h1 className="text-2xl sm:text-3xl font-bold">Dettes</h1>
        <div className="flex gap-2 w-full sm:w-auto">
          <Dialog open={completedHistoryDialogOpen} onOpenChange={setCompletedHistoryDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <History className="mr-2 h-4 w-4" />
                Historique
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[80vh] overflow-auto">
              <DialogHeader>
                <DialogTitle>Historique des dettes terminées</DialogTitle>
                <DialogDescription>
                  Consultez les dettes qui ont été entièrement remboursées
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                {completedDebts.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    Aucune dette terminée
                  </p>
                ) : (
                  completedDebts.map((debt) => (
                    <Card key={debt.id} className="border-2 border-green-500">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <CardTitle className="flex items-center gap-2">
                              {debt.name}
                              <span className="inline-block w-2 h-2 rounded-full bg-green-500" />
                            </CardTitle>
                            <div className="flex items-center gap-2">
                              <p className="text-sm text-muted-foreground">
                                {format(new Date(debt.date), "d MMMM yyyy", { locale: fr })}
                              </p>
                              <span className={`text-xs px-2 py-0.5 rounded-full ${
                                debt.type === 'owed' 
                                  ? 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300' 
                                  : 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                              }`}>
                                {debt.type === 'owed' ? 'Je dois' : 'On me doit'}
                              </span>
                            </div>
                          </div>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => openEditDialog(debt)}>
                                <Edit className="mr-2 h-4 w-4" />
                                Modifier
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => {
                                  setDebtToDelete(debt.id);
                                  setDeleteDialogOpen(true);
                                }}
                                className="text-destructive"
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Supprimer
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <p className="text-sm">{debt.object}</p>
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>Remboursement complet</span>
                            <span className="font-mono text-green-600">
                              {debt.totalPaid.toFixed(2)} {debt.currency} / {debt.amount.toFixed(2)} {debt.currency}
                            </span>
                          </div>
                          <div className="relative h-2 w-full overflow-hidden rounded-full bg-secondary">
                            <div
                              className="h-full transition-all"
                              style={{
                                width: '100%',
                                background: `linear-gradient(to right, ${debt.progressColorStart}, ${debt.progressColorEnd})`,
                              }}
                            />
                          </div>
                          <p className="text-xs text-green-600 text-right font-medium">
                            100% remboursé ✓
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </DialogContent>
          </Dialog>
          <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Ajouter une dette
              </Button>
            </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-lg sm:text-xl">Nouvelle dette</DialogTitle>
              <DialogDescription className="text-sm">
                Ajoutez une nouvelle dette à suivre
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-3 sm:space-y-4">
              <div>
                <Label htmlFor="debt-name" className="text-sm">Nom</Label>
                <Input
                  id="debt-name"
                  value={newDebt.name}
                  onChange={(e) => setNewDebt({ ...newDebt, name: e.target.value })}
                  placeholder="Ex: Prêt voiture"
                  className="text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <Label htmlFor="debt-amount" className="text-sm">Montant ({newDebt.currency})</Label>
                  <Input
                    id="debt-amount"
                    type="number"
                    step="0.01"
                    value={newDebt.amount}
                    onChange={(e) => setNewDebt({ ...newDebt, amount: e.target.value })}
                    placeholder="1000.00"
                    className="text-sm"
                  />
                </div>
                <div>
                  <Label htmlFor="debt-currency" className="text-sm">Monnaie</Label>
                  <Select
                    value={newDebt.currency}
                    onValueChange={(value) => setNewDebt({ ...newDebt, currency: value })}
                  >
                    <SelectTrigger id="debt-currency" className="text-sm">
                      <SelectValue placeholder="Sélectionner" />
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
                <Label htmlFor="debt-object" className="text-sm">Objet</Label>
                <Textarea
                  id="debt-object"
                  value={newDebt.object}
                  onChange={(e) => setNewDebt({ ...newDebt, object: e.target.value })}
                  placeholder="Description de la dette"
                  className="text-sm min-h-20"
                />
              </div>
              <div>
                <Label htmlFor="debt-date" className="text-sm">Date</Label>
                <Input
                  id="debt-date"
                  type="date"
                  value={newDebt.date}
                  onChange={(e) => setNewDebt({ ...newDebt, date: e.target.value })}
                  className="text-sm"
                />
              </div>

              <div>
                <Label className="text-sm">Type de dette</Label>
                <RadioGroup
                  value={newDebt.type}
                  onValueChange={(value: "owed" | "lent") => setNewDebt({ ...newDebt, type: value })}
                  className="flex flex-col sm:flex-row gap-3 sm:gap-4 mt-2"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="owed" id="type-owed" />
                    <Label htmlFor="type-owed" className="font-normal cursor-pointer text-sm">
                      Je dois
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="lent" id="type-lent" />
                    <Label htmlFor="type-lent" className="font-normal cursor-pointer text-sm">
                      On me doit
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <Label htmlFor="progress-color-start" className="text-xs sm:text-sm">Couleur début</Label>
                  <Input
                    id="progress-color-start"
                    type="color"
                    value={newDebt.progressColorStart}
                    onChange={(e) => setNewDebt({ ...newDebt, progressColorStart: e.target.value })}
                    className="h-9 sm:h-10"
                  />
                </div>
                <div>
                  <Label htmlFor="progress-color-end" className="text-xs sm:text-sm">Couleur fin</Label>
                  <Input
                    id="progress-color-end"
                    type="color"
                    value={newDebt.progressColorEnd}
                    onChange={(e) => setNewDebt({ ...newDebt, progressColorEnd: e.target.value })}
                    className="h-9 sm:h-10"
                  />
                </div>
              </div>
            </div>
            <DialogFooter className="flex-col sm:flex-row gap-2 sm:gap-0">
              <Button variant="outline" onClick={() => setAddDialogOpen(false)} className="w-full sm:w-auto">
                Annuler
              </Button>
              <Button onClick={handleCreateDebt} className="w-full sm:w-auto">
                Ajouter
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-3">
        {activeDebts.map((debt) => (
          <Card key={debt.id} className="border">
            <CardHeader className="p-3 sm:p-4">
              <div className="flex items-start justify-between">
                <div className="space-y-1 flex-1 min-w-0">
                  <CardTitle className="flex items-center gap-2 text-base sm:text-lg truncate">
                    <span className="truncate">{debt.name}</span>
                    <span
                      className={`inline-block w-2 h-2 rounded-full flex-shrink-0 ${getStatusBadgeColor(
                        debt
                      )}`}
                    />
                  </CardTitle>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="text-xs sm:text-sm text-muted-foreground">
                      {format(new Date(debt.date), "d MMM yyyy", { locale: fr })}
                    </p>
                    <span className={`text-xs px-1.5 py-0.5 rounded-full flex-shrink-0 ${
                      debt.type === 'owed' 
                        ? 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300' 
                        : 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                    }`}>
                      {debt.type === 'owed' ? 'Je dois' : 'On me doit'}
                    </span>
                  </div>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0">
                      <MoreVertical className="h-3.5 w-3.5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => openEditDialog(debt)}>
                      <Edit className="mr-2 h-4 w-4" />
                      Modifier
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => {
                        setDebtToDelete(debt.id);
                        setDeleteDialogOpen(true);
                      }}
                      className="text-destructive"
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Supprimer
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 p-3 sm:p-4 pt-0">
              <p className="text-xs sm:text-sm line-clamp-2">{debt.object}</p>
              
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs sm:text-sm">
                  <span className="text-muted-foreground">Progression</span>
                  <span className="font-mono text-xs">
                    {debt.totalPaid.toFixed(2)} {debt.currency} / {debt.amount.toFixed(2)} {debt.currency}
                  </span>
                </div>
                <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full transition-all"
                    style={{
                      width: `${getProgressPercentage(debt)}%`,
                      background: `linear-gradient(to right, ${debt.progressColorStart}, ${debt.progressColorEnd})`,
                    }}
                  />
                </div>
                <p className="text-xs text-muted-foreground text-right">
                  {getProgressPercentage(debt).toFixed(1)}% remboursé
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 text-xs h-8"
                  onClick={() => {
                    setSelectedDebt(debt);
                    setPaymentDialogOpen(true);
                  }}
                >
                  <DollarSign className="mr-1 h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Ajouter un remboursement</span>
                  <span className="sm:hidden">Remboursement</span>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 text-xs h-8"
                  onClick={() => {
                    setSelectedDebt(debt);
                    setPaymentHistoryDialogOpen(true);
                  }}
                >
                  <CalendarIcon className="mr-1 h-3.5 w-3.5" />
                  Historique
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}

        {activeDebts.length === 0 && (
          <Card className="p-8 text-center">
            <p className="text-muted-foreground">Aucune dette active</p>
          </Card>
        )}
      </div>

      {/* Payment Dialog */}
      <Dialog open={paymentDialogOpen} onOpenChange={setPaymentDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ajouter un remboursement</DialogTitle>
            <DialogDescription>
              Dette: {selectedDebt?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="payment-amount">Montant ({selectedDebt?.currency || '€'})</Label>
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
                  className="text-xs"
                >
                  Solder ({selectedDebt ? (selectedDebt.amount - selectedDebt.totalPaid).toFixed(2) : '0.00'} {selectedDebt?.currency || '€'})
                </Button>
              </div>
              <Input
                id="payment-amount"
                type="number"
                step="0.01"
                value={newPayment.amount}
                onChange={(e) => setNewPayment({ ...newPayment, amount: e.target.value })}
                placeholder="100.00"
              />
            </div>
            <div>
              <Label htmlFor="payment-date">Date du remboursement</Label>
              <Input
                id="payment-date"
                type="date"
                value={newPayment.paymentDate}
                onChange={(e) =>
                  setNewPayment({ ...newPayment, paymentDate: e.target.value })
                }
              />
            </div>
            <div>
              <Label htmlFor="payment-note">Note (optionnel)</Label>
              <Textarea
                id="payment-note"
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
            <Button onClick={handleCreatePayment}>Enregistrer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Debt Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Modifier la dette</DialogTitle>
            <DialogDescription>
              Modifiez les informations de la dette
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-debt-name">Nom</Label>
              <Input
                id="edit-debt-name"
                value={editDebt.name}
                onChange={(e) => setEditDebt({ ...editDebt, name: e.target.value })}
                placeholder="Ex: Prêt voiture"
              />
            </div>
            <div>
              <Label htmlFor="edit-debt-amount">Montant ({editDebt.currency})</Label>
              <Input
                id="edit-debt-amount"
                type="number"
                step="0.01"
                value={editDebt.amount}
                onChange={(e) => setEditDebt({ ...editDebt, amount: e.target.value })}
                placeholder="1000.00"
              />
            </div>
            <div>
              <Label htmlFor="edit-debt-object">Objet</Label>
              <Textarea
                id="edit-debt-object"
                value={editDebt.object}
                onChange={(e) => setEditDebt({ ...editDebt, object: e.target.value })}
                placeholder="Description de la dette"
              />
            </div>
            <div>
              <Label htmlFor="edit-debt-date">Date</Label>
              <Input
                id="edit-debt-date"
                type="date"
                value={editDebt.date}
                onChange={(e) => setEditDebt({ ...editDebt, date: e.target.value })}
              />
            </div>
            
            <div>
              <Label htmlFor="edit-debt-currency">Monnaie</Label>
              <Select
                value={editDebt.currency}
                onValueChange={(value) => setEditDebt({ ...editDebt, currency: value })}
              >
                <SelectTrigger id="edit-debt-currency">
                  <SelectValue placeholder="Sélectionner une monnaie" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="€">€ (Euro)</SelectItem>
                  <SelectItem value="$">$ (Dollar)</SelectItem>
                  <SelectItem value="£">£ (Livre)</SelectItem>
                  <SelectItem value="¥">¥ (Yen)</SelectItem>
                  <SelectItem value="CHF">CHF (Franc Suisse)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Type de dette</Label>
              <RadioGroup
                value={editDebt.type}
                onValueChange={(value: "owed" | "lent") => setEditDebt({ ...editDebt, type: value })}
                className="flex gap-4 mt-2"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="owed" id="edit-type-owed" />
                  <Label htmlFor="edit-type-owed" className="font-normal cursor-pointer">
                    Je dois
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="lent" id="edit-type-lent" />
                  <Label htmlFor="edit-type-lent" className="font-normal cursor-pointer">
                    On me doit
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-progress-color-start">Couleur de début</Label>
                <Input
                  id="edit-progress-color-start"
                  type="color"
                  value={editDebt.progressColorStart}
                  onChange={(e) => setEditDebt({ ...editDebt, progressColorStart: e.target.value })}
                  className="h-10"
                />
              </div>
              <div>
                <Label htmlFor="edit-progress-color-end">Couleur de fin</Label>
                <Input
                  id="edit-progress-color-end"
                  type="color"
                  value={editDebt.progressColorEnd}
                  onChange={(e) => setEditDebt({ ...editDebt, progressColorEnd: e.target.value })}
                  className="h-10"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleEditDebt}>
              Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Payment History Dialog */}
      <Dialog open={paymentHistoryDialogOpen} onOpenChange={setPaymentHistoryDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Historique des remboursements</DialogTitle>
            <DialogDescription>
              Dette: {selectedDebt?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {payments.map((payment) => (
              <Card key={payment.id} className="p-4">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <p className="font-mono font-semibold">{payment.amount.toFixed(2)} €</p>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(payment.paymentDate), "d MMMM yyyy", { locale: fr })}
                    </p>
                    {payment.note && (
                      <p className="text-sm mt-2">{payment.note}</p>
                    )}
                  </div>
                </div>
              </Card>
            ))}
            {payments.length === 0 && (
              <p className="text-center text-muted-foreground py-8">
                Aucun remboursement enregistré
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer la dette ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. La dette et tous ses remboursements seront
              définitivement supprimés.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDebtToDelete(null)}>
              Annuler
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteDebt}>
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
