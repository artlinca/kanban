import { Suspense } from "react";
import { Kanban } from "@/components/Kanban";

export default function Home() {
  return (
    <Suspense>
      <Kanban />
    </Suspense>
  );
}
