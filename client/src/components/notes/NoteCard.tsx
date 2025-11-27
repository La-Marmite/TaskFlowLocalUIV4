import { Note } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { Star, Archive, Copy, Clock, MoreVertical, RotateCcw, Hash, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

interface NoteCardProps {
  note: Note;
  onClick: () => void;
  onToggleFavorite: (id: string) => void;
  onArchive: (id: string) => void;
  onDuplicate: (id: string) => void;
  onRestore?: (id: string) => void;
  onDelete?: (id: string) => void;
  onEditHashtags: (note: Note) => void;
  viewMode: "grid" | "list";
  isArchived?: boolean;
  isSelectionMode?: boolean;
  isSelected?: boolean;
  onToggleSelect?: (id: string) => void;
}

export function NoteCard({
  note,
  onClick,
  onToggleFavorite,
  onArchive,
  onDuplicate,
  onRestore,
  onDelete,
  onEditHashtags,
  viewMode,
  isArchived = false,
  isSelectionMode = false,
  isSelected = false,
  onToggleSelect,
}: NoteCardProps) {
  const stripHtml = (html: string) => {
    const tmp = document.createElement("DIV");
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || "";
  };

  const preview = stripHtml(note.content).slice(0, 150);

  const handleClick = () => {
    if (isSelectionMode && onToggleSelect) {
      onToggleSelect(note.id);
    } else {
      onClick();
    }
  };

  return (
    <Card
      className={cn(
        "group relative p-4 cursor-pointer hover:shadow-md transition-all border-border/50",
        viewMode === "list" && "flex items-start gap-4"
      )}
      onClick={handleClick}
    >
      {isSelectionMode && (
        <div className="absolute top-2 left-2 z-10" onClick={(e) => e.stopPropagation()}>
          <Checkbox 
            checked={isSelected}
            onCheckedChange={() => onToggleSelect?.(note.id)}
            className="border-foreground data-[state=checked]:bg-foreground data-[state=checked]:text-background dark:border-white dark:data-[state=checked]:bg-white dark:data-[state=checked]:text-black"
          />
        </div>
      )}
      <div className={cn("flex-1 flex flex-col min-h-[120px]", viewMode === "list" && "flex items-start gap-4")}>
        <div className="flex-1 flex flex-col">
          <div className="flex items-start justify-between gap-2 mb-2">
            <h3 className={cn("font-medium text-sm line-clamp-2 flex-1", isSelectionMode && "ml-8")}>
              {note.title || "Note sans titre"}
            </h3>
          </div>

          <p className="text-xs text-muted-foreground line-clamp-3 mb-3 flex-grow">
            {preview}
          </p>

          <div className="flex items-center justify-between text-xs text-muted-foreground mt-auto">
            <span>
              {formatDistanceToNow(new Date(note.updatedAt), {
                addSuffix: true,
                locale: fr,
              })}
            </span>
            {note.timeSpent > 0 && (
              <div className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                <span>{Math.floor(note.timeSpent / 60)}m</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="absolute top-2 right-2 flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
        {note.isFavorite && <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {!isArchived && (
              <>
                <DropdownMenuItem onClick={() => onToggleFavorite(note.id)}>
                  <Star className={cn("w-4 h-4 mr-2", note.isFavorite && "fill-current text-yellow-500")} />
                  {note.isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => onEditHashtags(note)}>
                  <Hash className="w-4 h-4 mr-2" />
                  Hashtag
                </DropdownMenuItem>
                <DropdownMenuSeparator />
              </>
            )}
            <DropdownMenuItem onClick={() => onDuplicate(note.id)}>
              <Copy className="w-4 h-4 mr-2" />
              Dupliquer
            </DropdownMenuItem>
            {isArchived ? (
              <>
                <DropdownMenuItem onClick={() => onRestore?.(note.id)}>
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Restaurer
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={() => {
                    if (confirm("Êtes-vous sûr de vouloir supprimer définitivement cette note ? Cette action est irréversible.")) {
                      onDelete?.(note.id);
                    }
                  }} 
                  className="text-destructive"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Supprimer
                </DropdownMenuItem>
              </>
            ) : (
              <DropdownMenuItem onClick={() => onArchive(note.id)} className="text-destructive">
                <Archive className="w-4 h-4 mr-2" />
                Archiver
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </Card>
  );
}
