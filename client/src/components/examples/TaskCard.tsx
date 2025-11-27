import { TaskCard } from "../TaskCard";

export default function TaskCardExample() {
  return (
    <TaskCard
      id="1"
      title="Go to the dentist"
      category={{
        name: "Hygiene",
        emoji: "🧼",
        color: "#4FC3F7",
      }}
      subcategory="Health"
      pointType="coin"
      points={5}
      onValidate={() => console.log("Task validated")}
      onAddToCalendar={() => console.log("Added to calendar")}
    />
  );
}
