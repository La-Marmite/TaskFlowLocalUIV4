import { CalendarEventCard } from "../CalendarEventCard";

export default function CalendarEventCardExample() {
  return (
    <CalendarEventCard
      id="1"
      title="Morning Workout"
      date={new Date()}
      time="08:00"
      category={{
        name: "Fitness",
        emoji: "💪",
        color: "#66BB6A",
      }}
      pointType="ticket"
      points={10}
      completed={false}
      onToggleComplete={(checked) => console.log("Completed:", checked)}
    />
  );
}
