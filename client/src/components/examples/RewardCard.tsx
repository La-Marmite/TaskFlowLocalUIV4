import { RewardCard } from "../RewardCard";

export default function RewardCardExample() {
  return (
    <RewardCard
      id="1"
      emoji="🎮"
      name="Gaming Session"
      cost={50}
      pointType="coin"
      color="#9C27B0"
      isInfinite={true}
      progress={0}
      onBuy={() => console.log("Reward purchased")}
    />
  );
}
