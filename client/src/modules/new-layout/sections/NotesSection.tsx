import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getNotes,
  createNote,
  updateNote,
  archiveNote,
  restoreNote,
  toggleFavoriteNote,
  duplicateNote,
  deleteNotePermanently,
  getCategories,
  getSubcategories,
  exportNotesToObsidian,
  exportNotesLocal,
} from "@/lib/api";
import { Note } from "@shared/schema";
import { NoteCard } from "@/components/notes/NoteCard";
import { NoteEditor } from "@/components/notes/NoteEditor";
import { CreateNoteDialog } from "@/components/CreateNoteDialog";
import { EditHashtagsDialog } from "@/components/EditHashtagsDialog";
import { ExportObsidianDialog, ExportLocalDialog } from "@/components/notes/ExportDialogs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Plus,
  Search,
  Grid3x3,
  List,
  Archive,
  Star,
  RotateCcw,
  Filter,
  X,
  Download,
  CheckSquare,
  Copy,
  Trash2,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

type ViewMode = "grid" | "list";
type FilterMode = "all" | "favorites" | "archived";

export function NotesSection() {
  const queryClient = useQueryClient();
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [filterMode, setFilterMode] = useState<FilterMode>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editHashtagsNote, setEditHashtagsNote] = useState<Note | null>(null);
  const [selectedCategories, setSelectedCategories] = useState<Set<string>>(new Set());
  const [selectedSubcategories, setSelectedSubcategories] = useState<Set<string>>(new Set());
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedNotes, setSelectedNotes] = useState<Set<string>>(new Set());
  const [exportObsidianOpen, setExportObsidianOpen] = useState(false);
  const [exportLocalOpen, setExportLocalOpen] = useState(false);

  const handleToggleSelect = (noteId: string) => {
    setSelectedNotes((prev) => {
      const next = new Set(prev);
      if (next.has(noteId)) {
        next.delete(noteId);
      } else {
        next.add(noteId);
      }
      return next;
    });
  };

  const toggleSelectionMode = () => {
    setIsSelectionMode((prev) => {
      if (prev) {
        setSelectedNotes(new Set());
      }
      return !prev;
    });
  };

  const { data: allNotes = [] } = useQuery({
    queryKey: ["notes", filterMode === "archived"],
    queryFn: () => getNotes(filterMode === "archived"),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["/api/categories"],
    queryFn: getCategories,
  });

  const { data: allSubcategories = [] } = useQuery({
    queryKey: ["/api/subcategories"],
    queryFn: () => getSubcategories(),
  });

  const createMutation = useMutation({
    mutationFn: createNote,
    onSuccess: (newNote) => {
      queryClient.invalidateQueries({ queryKey: ["notes"] });
      setEditingNote(newNote);
      setCreateDialogOpen(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Note> }) =>
      updateNote(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notes"] });
    },
  });

  const archiveMutation = useMutation({
    mutationFn: archiveNote,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notes"] });
    },
  });

  const restoreMutation = useMutation({
    mutationFn: restoreNote,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notes"] });
    },
  });


  const toggleFavoriteMutation = useMutation({
    mutationFn: toggleFavoriteNote,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notes"] });
    },
  });

  const duplicateMutation = useMutation({
    mutationFn: duplicateNote,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notes"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteNotePermanently,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notes"] });
    },
  });

  const exportObsidianMutation = useMutation({
    mutationFn: ({ exportAll, vaultPath, noteIds }: { exportAll: boolean; vaultPath: string; noteIds?: string[] }) => 
      exportNotesToObsidian(filterMode === "archived", vaultPath, noteIds),
    onSuccess: (result) => {
      if (result.success) {
        alert(`✅ Export réussi !\n\n${result.notesExported} notes exportées\n${result.filescopied} fichiers médias copiés\n\nVault créé : ${result.vaultPath}\n\nOuvrez ce dossier dans Obsidian pour accéder à vos notes.`);
      } else {
        alert(`❌ Erreur lors de l'export :\n\n${result.errors.join('\n')}`);
      }
    },
    onError: (error: any) => {
      alert(`❌ Erreur lors de l'export : ${error.message || 'Erreur inconnue'}`);
    },
  });

  const exportLocalMutation = useMutation({
    mutationFn: ({ format, noteIds }: { format: "md" | "zip"; noteIds?: string[] }) => 
      exportNotesLocal(format, filterMode === "archived", noteIds),
    onSuccess: () => {
      alert(`✅ Export local réussi ! Le téléchargement a commencé.`);
    },
    onError: (error: any) => {
      alert(`❌ Erreur lors de l'export : ${error.message || 'Erreur inconnue'}`);
    },
  });

  const handleObsidianExport = (exportAll: boolean, vaultPath: string) => {
    const noteIds = exportAll ? undefined : Array.from(selectedNotes);
    exportObsidianMutation.mutate({ exportAll, vaultPath, noteIds });
  };

  const handleLocalExport = (exportAll: boolean, format: "md" | "zip", customName?: string) => {
    const noteIds = (exportAll || selectedNotes.size === 0) ? undefined : Array.from(selectedNotes);
    exportLocalMutation.mutate({ format, noteIds });
  };

  const handleBulkArchive = async () => {
    for (const noteId of Array.from(selectedNotes)) {
      await archiveMutation.mutateAsync(noteId);
    }
    setSelectedNotes(new Set());
    setIsSelectionMode(false);
  };

  const handleBulkToggleFavorite = async () => {
    for (const noteId of Array.from(selectedNotes)) {
      await toggleFavoriteMutation.mutateAsync(noteId);
    }
    setSelectedNotes(new Set());
    setIsSelectionMode(false);
  };

  const handleBulkDuplicate = async () => {
    for (const noteId of Array.from(selectedNotes)) {
      await duplicateMutation.mutateAsync(noteId);
    }
    setSelectedNotes(new Set());
    setIsSelectionMode(false);
  };

  const handleBulkDelete = async () => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer définitivement ${selectedNotes.size} note(s) ? Cette action est irréversible.`)) {
      return;
    }
    for (const noteId of Array.from(selectedNotes)) {
      await deleteMutation.mutateAsync(noteId);
    }
    setSelectedNotes(new Set());
    setIsSelectionMode(false);
  };

  const { filteredNotes, searchResults } = useMemo(() => {
    let filtered = allNotes;

    if (filterMode === "favorites") {
      filtered = filtered.filter((note) => note.isFavorite);
    }

    if (selectedCategories.size > 0 || selectedSubcategories.size > 0) {
      filtered = filtered.filter((note) => {
        const matchesCategory = selectedCategories.size === 0 || 
          (note.categoryId && selectedCategories.has(note.categoryId));
        const matchesSubcategory = selectedSubcategories.size === 0 || 
          (note.subcategoryId && selectedSubcategories.has(note.subcategoryId));
        
        return matchesCategory || matchesSubcategory;
      });
    }

    // Structure pour les résultats de recherche séparés
    let searchResults: { textMatches: Note[], categoryMatches: Note[] } | null = null;

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      
      // Extraire les hashtags avec un regex qui capture tout après le #
      const hashtagPattern = /#([^#]+)/g;
      const hashtagMatches = Array.from(query.matchAll(hashtagPattern));
      const hashtagNames = hashtagMatches
        .map(match => match[1].trim().toLowerCase())
        .filter(name => name.length > 0);
      
      // Retirer les hashtags pour obtenir le texte restant
      const plainText = query.replace(hashtagPattern, ' ').replace(/\s+/g, ' ').trim();
      
      // Si hashtags présents, appliquer la logique existante
      if (hashtagNames.length > 0) {
        filtered = filtered.filter((note) => {
          const category = categories.find(c => c.id === note.categoryId);
          const subcategory = allSubcategories.find(s => s.id === note.subcategoryId);
          
          const hashtagMatch = hashtagNames.every(hashtagName => {
            const categoryMatch = category?.name.toLowerCase().includes(hashtagName);
            const subcategoryMatch = subcategory?.name.toLowerCase().includes(hashtagName);
            return categoryMatch || subcategoryMatch;
          });
          
          if (plainText) {
            const tokens = plainText.split(/\s+/).filter(t => t.length > 0);
            const noteText = (note.title + ' ' + note.content).toLowerCase();
            const textMatch = tokens.every(token => noteText.includes(token));
            return hashtagMatch && textMatch;
          }
          
          return hashtagMatch;
        });
      } else if (plainText) {
        // Recherche sans # : séparer les résultats texte vs catégorie
        const tokens = plainText.split(/\s+/).filter(t => t.length > 0);
        
        const textMatches = filtered.filter((note) => {
          const noteText = (note.title + ' ' + note.content).toLowerCase();
          return tokens.every(token => noteText.includes(token));
        });
        
        const categoryMatches = filtered.filter((note) => {
          const category = categories.find(c => c.id === note.categoryId);
          const subcategory = allSubcategories.find(s => s.id === note.subcategoryId);
          
          return tokens.some(token => {
            const categoryMatch = category?.name.toLowerCase().includes(token);
            const subcategoryMatch = subcategory?.name.toLowerCase().includes(token);
            return categoryMatch || subcategoryMatch;
          });
        });
        
        // Retirer les doublons entre les deux groupes
        const textIds = new Set(textMatches.map(n => n.id));
        const uniqueCategoryMatches = categoryMatches.filter(n => !textIds.has(n.id));
        
        searchResults = {
          textMatches,
          categoryMatches: uniqueCategoryMatches
        };
        
        // Combiner pour l'affichage (texte d'abord, puis catégories)
        filtered = [...textMatches, ...uniqueCategoryMatches];
      }
    }

    return { filteredNotes: filtered, searchResults };
  }, [allNotes, filterMode, searchQuery, selectedCategories, selectedSubcategories, categories, allSubcategories]);

  const handleSaveNote = (data: { 
    title: string; 
    content: string; 
    timeSpent: number;
    categoryId: string | null;
    subcategoryId: string | null;
  }) => {
    if (editingNote?.id) {
      updateMutation.mutate({
        id: editingNote.id,
        data: { ...data },
      });
    }
  };

  const handleCreateNote = (data: { title: string; categoryId: string | null; subcategoryId: string | null }) => {
    createMutation.mutate({
      title: data.title,
      content: "",
      timeSpent: 0,
      categoryId: data.categoryId,
      subcategoryId: data.subcategoryId,
    });
  };

  const handleCloseEditor = () => {
    setEditingNote(null);
  };

  const toggleCategory = (categoryId: string) => {
    const newSet = new Set(selectedCategories);
    if (newSet.has(categoryId)) {
      newSet.delete(categoryId);
    } else {
      newSet.add(categoryId);
    }
    setSelectedCategories(newSet);
  };

  const toggleSubcategory = (subcategoryId: string) => {
    const newSet = new Set(selectedSubcategories);
    if (newSet.has(subcategoryId)) {
      newSet.delete(subcategoryId);
    } else {
      newSet.add(subcategoryId);
    }
    setSelectedSubcategories(newSet);
  };

  const resetFilters = () => {
    setSelectedCategories(new Set());
    setSelectedSubcategories(new Set());
  };

  const activeFiltersCount = selectedCategories.size + selectedSubcategories.size;

  if (editingNote) {
    return (
      <NoteEditor
        note={editingNote}
        onSave={handleSaveNote}
        onClose={handleCloseEditor}
      />
    );
  }

  return (
    <div className="h-full flex flex-col px-2 sm:px-4 md:px-6">
      <div className="flex items-center justify-between py-3 sm:py-4 mb-3 sm:mb-4">
        <h2 className="text-xl sm:text-2xl font-bold">Notes</h2>
      </div>

      <div className="flex flex-col gap-2 sm:gap-3 mb-4 sm:mb-6">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher dans les notes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-9 sm:h-10"
          />
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
          <Button
            variant="default"
            size="sm"
            onClick={() => setCreateDialogOpen(true)}
            title="Créer une note"
            className="h-8 sm:h-9"
          >
            <Plus className="w-4 h-4" />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                title="Télécharger"
                className="h-8 sm:h-9"
              >
                <Download className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setExportObsidianOpen(true)}>
                <Download className="w-4 h-4 mr-2" />
                Obsidian
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setExportLocalOpen(true)}>
                <Download className="w-4 h-4 mr-2" />
                Local
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant={isSelectionMode ? "default" : "outline"}
            size="sm"
            onClick={toggleSelectionMode}
            title={isSelectionMode ? "Annuler" : "Sélectionner"}
            className="h-8 sm:h-9"
          >
            {isSelectionMode ? <X className="w-4 h-4" /> : <CheckSquare className="w-4 h-4" />}
          </Button>

          {isSelectionMode && selectedNotes.size > 0 && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={handleBulkToggleFavorite}
                title="Favoris"
                className="h-8 sm:h-9"
              >
                <Star className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleBulkArchive}
                title="Archiver"
                className="h-8 sm:h-9"
              >
                <Archive className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleBulkDuplicate}
                title="Dupliquer"
                className="h-8 sm:h-9"
              >
                <Copy className="w-4 h-4" />
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleBulkDelete}
                title="Supprimer définitivement"
                className="h-8 sm:h-9"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </>
          )}

          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="relative h-8 sm:h-9"
                title="Filtrer par catégorie"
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
          <PopoverContent className="w-64 p-3" align="start">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-medium text-sm">Filtres</h4>
                {activeFiltersCount > 0 && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={resetFilters}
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
                    const categorySubcategories = allSubcategories.filter(
                      (sub: any) => sub.categoryId === category.id
                    );
                    
                    return (
                      <div key={category.id} className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id={`cat-${category.id}`}
                            checked={selectedCategories.has(category.id)}
                            onCheckedChange={() => toggleCategory(category.id)}
                            className="border-white data-[state=checked]:bg-white data-[state=checked]:text-black"
                          />
                          <label
                            htmlFor={`cat-${category.id}`}
                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex items-center gap-2"
                          >
                            {category.emoji && <span>{category.emoji}</span>}
                            <span>{category.name}</span>
                          </label>
                        </div>
                        
                        {categorySubcategories.length > 0 && selectedCategories.has(category.id) && (
                          <div className="ml-6 space-y-1 mt-1">
                            {categorySubcategories.map((subcategory: any) => (
                              <div key={subcategory.id} className="flex items-center space-x-2">
                                <Checkbox
                                  id={`sub-${subcategory.id}`}
                                  checked={selectedSubcategories.has(subcategory.id)}
                                  onCheckedChange={() => toggleSubcategory(subcategory.id)}
                                  className="border-white data-[state=checked]:bg-white data-[state=checked]:text-black"
                                />
                                <label
                                  htmlFor={`sub-${subcategory.id}`}
                                  className="text-xs leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                                >
                                  {subcategory.name}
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

          <Button
            variant={filterMode === "favorites" ? "default" : "outline"}
            size="sm"
            onClick={() => setFilterMode(filterMode === "favorites" ? "all" : "favorites")}
            className="h-8 sm:h-9"
          >
            <Star className="w-4 h-4" />
          </Button>
          <Button
            variant={filterMode === "archived" ? "default" : "outline"}
            size="sm"
            onClick={() => setFilterMode(filterMode === "archived" ? "all" : "archived")}
            className="h-8 sm:h-9"
          >
            <Archive className="w-4 h-4" />
          </Button>

          <div className="flex items-center gap-0.5 sm:gap-1 border rounded-lg p-0.5 sm:p-1">
            <Button
              variant={viewMode === "grid" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setViewMode("grid")}
              className="h-7 sm:h-8"
            >
              <Grid3x3 className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === "list" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setViewMode("list")}
              className="h-7 sm:h-8"
            >
              <List className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      <CreateNoteDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onConfirm={handleCreateNote}
      />

      <EditHashtagsDialog
        note={editHashtagsNote}
        open={!!editHashtagsNote}
        onOpenChange={(open) => !open && setEditHashtagsNote(null)}
      />

      <ExportObsidianDialog
        open={exportObsidianOpen}
        onOpenChange={setExportObsidianOpen}
        onExport={handleObsidianExport}
        selectedCount={selectedNotes.size}
      />

      <ExportLocalDialog
        open={exportLocalOpen}
        onOpenChange={setExportLocalOpen}
        onExport={handleLocalExport}
        selectedCount={selectedNotes.size}
      />

      <div className="flex-1 overflow-y-auto pb-4">
        {filteredNotes.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <p className="text-muted-foreground mb-4">
              {searchQuery
                ? "Aucune note trouvée"
                : filterMode === "archived"
                ? "Aucune note archivée"
                : "Aucune note pour le moment"}
            </p>
            {!searchQuery && filterMode === "all" && (
              <Button onClick={() => setCreateDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Créer votre première note
              </Button>
            )}
          </div>
        ) : searchResults ? (
          <div className="space-y-6 px-4 sm:px-6">
            {searchResults.textMatches.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
                  <Search className="w-4 h-4" />
                  Correspondances dans le texte ({searchResults.textMatches.length})
                </h3>
                <div
                  className={cn(
                    viewMode === "grid"
                      ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
                      : "flex flex-col gap-3"
                  )}
                >
                  {searchResults.textMatches.map((note) => (
                    <NoteCard
                      key={note.id}
                      note={note}
                      onClick={() => setEditingNote(note)}
                      onToggleFavorite={(id) => toggleFavoriteMutation.mutate(id)}
                      onArchive={(id) => archiveMutation.mutate(id)}
                      onRestore={(id) => restoreMutation.mutate(id)}
                      onDuplicate={(id) => duplicateMutation.mutate(id)}
                      onDelete={(id) => deleteMutation.mutate(id)}
                      onEditHashtags={(note) => setEditHashtagsNote(note)}
                      viewMode={viewMode}
                      isArchived={filterMode === "archived"}
                      isSelectionMode={isSelectionMode}
                      isSelected={selectedNotes.has(note.id)}
                      onToggleSelect={handleToggleSelect}
                    />
                  ))}
                </div>
              </div>
            )}
            
            {searchResults.categoryMatches.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
                  <Filter className="w-4 h-4" />
                  Correspondances par catégorie ({searchResults.categoryMatches.length})
                </h3>
                <div
                  className={cn(
                    viewMode === "grid"
                      ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
                      : "flex flex-col gap-3"
                  )}
                >
                  {searchResults.categoryMatches.map((note) => (
                    <NoteCard
                      key={note.id}
                      note={note}
                      onClick={() => setEditingNote(note)}
                      onToggleFavorite={(id) => toggleFavoriteMutation.mutate(id)}
                      onArchive={(id) => archiveMutation.mutate(id)}
                      onRestore={(id) => restoreMutation.mutate(id)}
                      onDuplicate={(id) => duplicateMutation.mutate(id)}
                      onDelete={(id) => deleteMutation.mutate(id)}
                      onEditHashtags={(note) => setEditHashtagsNote(note)}
                      viewMode={viewMode}
                      isArchived={filterMode === "archived"}
                      isSelectionMode={isSelectionMode}
                      isSelected={selectedNotes.has(note.id)}
                      onToggleSelect={handleToggleSelect}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div
            className={cn(
              "px-4 sm:px-6",
              viewMode === "grid"
                ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
                : "flex flex-col gap-3"
            )}
          >
            {filteredNotes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                onClick={() => setEditingNote(note)}
                onToggleFavorite={(id) => toggleFavoriteMutation.mutate(id)}
                onArchive={(id) => archiveMutation.mutate(id)}
                onRestore={(id) => restoreMutation.mutate(id)}
                onDuplicate={(id) => duplicateMutation.mutate(id)}
                onEditHashtags={(note) => setEditHashtagsNote(note)}
                viewMode={viewMode}
                isArchived={filterMode === "archived"}
                isSelectionMode={isSelectionMode}
                isSelected={selectedNotes.has(note.id)}
                onToggleSelect={handleToggleSelect}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
