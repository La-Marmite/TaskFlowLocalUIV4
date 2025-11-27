import { CreateTaskDialog } from "../CreateTaskDialog";

export default function CreateTaskDialogExample() {
  const mockCategories = [
    { id: "1", name: "Hygiene", emoji: "🧼", color: "#4FC3F7", subcategories: [] },
    { id: "2", name: "Work", emoji: "💼", color: "#F06292", subcategories: [] },
  ];

  return (
    <CreateTaskDialog
      categories={mockCategories}
      onCreateTask={(task) => console.log("Task created:", task)}
    />
  );
}
