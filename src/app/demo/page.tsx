import { RaidArena } from "@/components/RaidArena";
import { INITIAL_DEMO_RAID } from "@/lib/demo-data";

export default function DemoPage() {
  return <RaidArena initialState={INITIAL_DEMO_RAID} isDemo />;
}
