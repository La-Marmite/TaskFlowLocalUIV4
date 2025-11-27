import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Note } from "@shared/schema";
import { RichTextEditor } from "@/components/RichTextEditor";
import { getCategories, getSubcategories } from "@/lib/api";
import { Badge } from "@/components/ui/badge";

interface NoteEditorProps {
  note: Note | null;
  onSave: (data: { 
    title: string; 
    content: string; 
    timeSpent: number;
    categoryId: string | null;
    subcategoryId: string | null;
  }) => void;
  onClose: () => void;
}

export function NoteEditor({ note, onSave, onClose }: NoteEditorProps) {
  const [title, setTitle] = useState(note?.title || "");
  const [content, setContent] = useState(note?.content || "");
  const [timeSpent, setTimeSpent] = useState(note?.timeSpent || 0);
  const [categoryId] = useState<string | null>(note?.categoryId || null);
  const [subcategoryId] = useState<string | null>(note?.subcategoryId || null);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [hasEditedOnce, setHasEditedOnce] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const autoSaveRef = useRef<NodeJS.Timeout | null>(null);

  const { data: categories = [] } = useQuery({
    queryKey: ["/api/categories"],
    queryFn: getCategories,
  });

  const { data: allSubcategories = [] } = useQuery({
    queryKey: ["/api/subcategories"],
    queryFn: () => getSubcategories(),
  });

  // Trouver la catégorie et sous-catégorie de la note
  const category = categories.find((c: any) => c.id === categoryId);
  const subcategory = allSubcategories.find((s: any) => s.id === subcategoryId);

  useEffect(() => {
    if (isTimerRunning) {
      timerRef.current = setInterval(() => {
        setTimeSpent((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isTimerRunning]);

  useEffect(() => {
    if (autoSaveRef.current) {
      clearTimeout(autoSaveRef.current);
    }

    autoSaveRef.current = setTimeout(() => {
      if (hasEditedOnce) {
        onSave({ 
          title: title.trim() || "Note sans titre", 
          content, 
          timeSpent,
          categoryId,
          subcategoryId,
        });
      }
    }, 1000);

    return () => {
      if (autoSaveRef.current) {
        clearTimeout(autoSaveRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, content, timeSpent, hasEditedOnce]);

  const handleFirstEdit = () => {
    if (!hasEditedOnce) {
      setHasEditedOnce(true);
      setIsTimerRunning(true);
    }
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}h ${mins}m ${secs}s`;
    }
    if (mins > 0) {
      return `${mins}m ${secs}s`;
    }
    return `${secs}s`;
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 overflow-hidden">
        <RichTextEditor
          content={content}
          onChange={(newContent) => {
            setContent(newContent);
            handleFirstEdit();
          }}
          placeholder="Commencez à écrire..."
          onFirstEdit={handleFirstEdit}
          title={title}
          onTitleChange={(newTitle) => {
            setTitle(newTitle);
            handleFirstEdit();
          }}
          timeSpent={formatTime(timeSpent)}
          onClose={onClose}
        />
      </div>

      {/* Hashtags en bas de page */}
      {(category || subcategory) && (
        <div className="flex-none bg-background border-t px-6 py-4">
          <div className="flex flex-wrap gap-2">
            {category && (
              <Badge
                variant="secondary"
                className="text-sm font-mono px-3 py-1"
              >
                #{category.name}
              </Badge>
            )}
            {subcategory && (
              <Badge
                variant="secondary"
                className="text-sm font-mono px-3 py-1"
              >
                #{subcategory.name}
              </Badge>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
