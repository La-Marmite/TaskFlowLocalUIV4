import { ChartCard } from "../ChartCard";

const barData = [
  { name: "Mon", value: 12 },
  { name: "Tue", value: 19 },
  { name: "Wed", value: 15 },
  { name: "Thu", value: 25 },
  { name: "Fri", value: 22 },
];

export default function ChartCardExample() {
  return (
    <ChartCard
      title="Weekly Points"
      type="bar"
      data={barData}
      dataKey="value"
    />
  );
}
