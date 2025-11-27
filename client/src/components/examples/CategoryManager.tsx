import { CategoryManager } from "../CategoryManager";

export default function CategoryManagerExample() {
  const mockCategories = [
    { id: "1", name: "Hygiene", emoji: "🧼", color: "#4FC3F7", subcategories: ["Health", "Personal Care"], createdAt: new Date() },
    { id: "2", name: "Work", emoji: "💼", color: "#F06292", subcategories: ["Meetings"], createdAt: new Date() },
  ];

  return <CategoryManager categories={mockCategories} />;
}
