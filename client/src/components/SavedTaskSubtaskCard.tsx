import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PointLogo } from "@/components/PointLogo";
import { MoreVertical, Pencil, Trash2 } from "lucide-react";
import type { SavedTaskSubtask, Category, Subcategory } from "@shared/schema";

interface SavedTaskSubtaskCardProps {
  subtask: SavedTaskSubtask;
  categories: Category[];
  subcategories: Subcategory[];
  onEdit: (subtask: SavedTaskSubtask) => void;
  onDelete: (id: string) => void;
}

export function SavedTaskSubtaskCard({
  subtask,
  categories,
  subcategories,
  onEdit,
  onDelete,
}: SavedTaskSubtaskCardProps) {
  const category = categories.find((c) => c.id === subtask.categoryId);
  const subcategory = subcategories.find((s) => s.id === subtask.subcategoryId);
  const categoryColor = category?.color || "#ccc";

  return (
    <Card className="p-2 sm:p-3 hover-elevate relative overflow-hidden ml-6 sm:ml-8">
      <div
        className="absolute left-0 top-0 bottom-0 w-1"
        style={{ backgroundColor: categoryColor }}
      />
      <div className="pl-2 sm:pl-3 flex items-center gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <h4 className="font-medium text-sm mb-1">{subtask.title}</h4>
              <div className="flex items-center gap-1.5 flex-wrap">
                {category && (
                  <Badge variant="secondary" className="gap-1 text-[10px] sm:text-xs">
                    {category.imageUrl ? (
                      <img
                        src={category.imageUrl}
                        alt={category.name}
                        className="w-3 h-3 object-contain"
                      />
                    ) : (
                      <span className="text-xs">{category.emoji}</span>
                    )}
                    <span>{category.name}</span>
                  </Badge>
                )}
                {subcategory && (
                  <Badge variant="outline" className="text-[10px] sm:text-xs">
                    {subcategory.imageUrl ? (
                      <img
                        src={subcategory.imageUrl}
                        alt={subcategory.name}
                        className="w-3 h-3 object-contain mr-1"
                      />
                    ) : (
                      subcategory.emoji && <span className="mr-1">{subcategory.emoji}</span>
                    )}
                    {subcategory.name}
                  </Badge>
                )}
              </div>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 opacity-50 hover:opacity-100 flex-shrink-0"
                >
                  <MoreVertical className="w-3 h-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onEdit(subtask)}>
                  <Pencil className="w-3 h-3 mr-2" />
                  Modifier
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onDelete(subtask.id)}
                  className="text-destructive"
                >
                  <Trash2 className="w-3 h-3 mr-2" />
                  Supprimer
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        <div className="flex flex-col items-center gap-1 flex-shrink-0">
          <PointLogo
            type={subtask.pointType as "ticket" | "coin"}
            className="w-6 h-6 sm:w-8 sm:h-8 object-contain"
          />
          <span className="text-sm sm:text-base font-bold font-mono">
            {subtask.points}
          </span>
        </div>
      </div>
    </Card>
  );
}
