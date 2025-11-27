import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNotification } from "@/hooks/use-notification";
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
import { Download, Trash2, Database, Clock, RotateCcw } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

interface Backup {
  id: string;
  name: string;
  fileSize: number;
  isAutoBackup: boolean;
  createdAt: string;
}

interface BackupStats {
  count: number;
  oldestBackup?: Backup;
}

export function BackupsManager() {
  const { notify } = useNotification();
  const queryClient = useQueryClient();
  const [backupName, setBackupName] = useState("");
  const [showQuotaDialog, setShowQuotaDialog] = useState(false);
  const [oldestBackup, setOldestBackup] = useState<Backup | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [restoreConfirmBackup, setRestoreConfirmBackup] = useState<Backup | null>(null);

  // Fetch backups list
  const { data: backups = [], isLoading } = useQuery<Backup[]>({
    queryKey: ['/api/backups'],
    queryFn: async () => {
      const res = await fetch('/api/backups');
      if (!res.ok) throw new Error('Failed to fetch backups');
      return res.json();
    },
  });

  // Fetch backup stats
  const { data: stats } = useQuery<BackupStats>({
    queryKey: ['/api/backups/stats'],
    queryFn: async () => {
      const res = await fetch('/api/backups/stats');
      if (!res.ok) throw new Error('Failed to fetch stats');
      return res.json();
    },
  });

  // Create backup mutation
  const createBackupMutation = useMutation({
    mutationFn: async (params: { name?: string; overwriteOldest?: boolean; selectedBackupId?: string }) => {
      const res = await fetch('/api/backups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      
      if (res.status === 409) {
        const data = await res.json();
        return { quota_reached: true, oldestBackup: data.oldestBackup };
      }
      
      if (!res.ok) throw new Error('Failed to create backup');
      return res.json();
    },
    onSuccess: (data) => {
      if (data.quota_reached) {
        setOldestBackup(data.oldestBackup);
        setShowQuotaDialog(true);
      } else {
        notify({ title: "✓ Sauvegarde créée!" });
        setBackupName("");
        queryClient.invalidateQueries({ queryKey: ['/api/backups'] });
        queryClient.invalidateQueries({ queryKey: ['/api/backups/stats'] });
      }
    },
    onError: () => {
      notify({ title: "✗ Erreur", variant: "destructive" });
    },
  });

  // Delete backup mutation
  const deleteBackupMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/backups/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete backup');
      return res.json();
    },
    onSuccess: () => {
      notify({ title: "✓ Sauvegarde supprimée!" });
      queryClient.invalidateQueries({ queryKey: ['/api/backups'] });
      queryClient.invalidateQueries({ queryKey: ['/api/backups/stats'] });
    },
    onError: () => {
      notify({ title: "✗ Erreur", variant: "destructive" });
    },
  });

  // Restore backup mutation
  const restoreBackupMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/backups/${id}/restore`, { method: 'POST' });
      if (!res.ok) throw new Error('Failed to restore backup');
      return res.json();
    },
    onSuccess: () => {
      notify({ title: "✓ Sauvegarde restaurée!" });
      queryClient.invalidateQueries();
    },
    onError: () => {
      notify({ title: "✗ Erreur de restauration", variant: "destructive" });
    },
  });

  const handleCreateBackup = () => {
    createBackupMutation.mutate({ name: backupName || undefined });
  };

  const handleOverwriteOldest = () => {
    createBackupMutation.mutate({ 
      name: backupName || undefined, 
      overwriteOldest: true 
    });
    setShowQuotaDialog(false);
  };

  const handleDownload = (backup: Backup) => {
    window.open(`/api/backups/${backup.id}/download`, '_blank');
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <Card className="p-4 sm:p-6">
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold mb-2">Sauvegardes</h3>
          <p className="text-sm text-muted-foreground">
            Gérez vos sauvegardes locales (maximum 10). Les sauvegardes contiennent toutes vos données au format CSV.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
              <Database className="w-4 h-4" />
              <span>Sauvegardes</span>
            </div>
            <div className="text-2xl font-bold">
              {stats?.count || 0} / 10
            </div>
          </div>
          <div className="p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
              <Clock className="w-4 h-4" />
              <span>Plus ancienne</span>
            </div>
            <div className="text-sm font-medium">
              {stats?.oldestBackup 
                ? format(new Date(stats.oldestBackup.createdAt), 'dd/MM/yyyy', { locale: fr })
                : 'N/A'}
            </div>
          </div>
        </div>

        {/* Create backup */}
        <div className="space-y-3">
          <Label>Créer une nouvelle sauvegarde</Label>
          <div className="flex gap-2">
            <Input
              placeholder="Nom de la sauvegarde (optionnel)"
              value={backupName}
              onChange={(e) => setBackupName(e.target.value)}
              disabled={createBackupMutation.isPending}
            />
            <Button
              onClick={handleCreateBackup}
              disabled={createBackupMutation.isPending}
              className="gap-2"
            >
              <Database className="w-4 h-4" />
              {createBackupMutation.isPending ? "Création..." : "Créer"}
            </Button>
          </div>
        </div>

        {/* Backups list */}
        <div className="space-y-3">
          <Label>Sauvegardes existantes ({backups.length})</Label>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Chargement...</div>
          ) : backups.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Aucune sauvegarde. Créez-en une pour commencer.
            </div>
          ) : (
            <div className="space-y-2">
              {backups.map((backup) => (
                <div
                  key={backup.id}
                  className="flex items-center justify-between p-3 bg-muted/30 rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{backup.name}</div>
                    <div className="text-xs text-muted-foreground flex items-center gap-3">
                      <span>{format(new Date(backup.createdAt), 'dd MMM yyyy à HH:mm', { locale: fr })}</span>
                      <span>•</span>
                      <span>{formatFileSize(backup.fileSize)}</span>
                      {backup.isAutoBackup && (
                        <>
                          <span>•</span>
                          <span className="text-primary">Auto</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    <Button
                      size="sm"
                      variant="default"
                      onClick={() => setRestoreConfirmBackup(backup)}
                      disabled={restoreBackupMutation.isPending}
                      className="gap-1"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Restaurer
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDownload(backup)}
                      className="gap-1"
                    >
                      <Download className="w-3 h-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => setDeleteConfirmId(backup.id)}
                      disabled={deleteBackupMutation.isPending}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* Quota reached dialog */}
      <AlertDialog open={showQuotaDialog} onOpenChange={setShowQuotaDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Quota atteint (10/10)</AlertDialogTitle>
            <AlertDialogDescription className="space-y-2">
              <p>Vous avez atteint le nombre maximum de sauvegardes (10).</p>
              <p>
                La plus ancienne sauvegarde est <strong>{oldestBackup?.name}</strong>{" "}
                du {oldestBackup && format(new Date(oldestBackup.createdAt), 'dd MMMM yyyy', { locale: fr })}.
              </p>
              <p>Voulez-vous l'écraser pour créer une nouvelle sauvegarde ?</p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleOverwriteOldest}>
              Écraser la plus ancienne
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete confirmation dialog */}
      <AlertDialog open={!!deleteConfirmId} onOpenChange={() => setDeleteConfirmId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer cette sauvegarde ? Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleteConfirmId) {
                  deleteBackupMutation.mutate(deleteConfirmId);
                  setDeleteConfirmId(null);
                }
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Restore confirmation dialog */}
      <AlertDialog open={!!restoreConfirmBackup} onOpenChange={() => setRestoreConfirmBackup(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer la restauration</AlertDialogTitle>
            <AlertDialogDescription className="space-y-2">
              <p>Êtes-vous sûr de vouloir restaurer la sauvegarde <strong>{restoreConfirmBackup?.name}</strong> ?</p>
              <p className="text-amber-600 dark:text-amber-400">
                ⚠️ Attention : Cette action va importer toutes les données de la sauvegarde. Les données existantes seront conservées mais des doublons peuvent être créés.
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (restoreConfirmBackup) {
                  restoreBackupMutation.mutate(restoreConfirmBackup.id);
                  setRestoreConfirmBackup(null);
                }
              }}
            >
              Restaurer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
