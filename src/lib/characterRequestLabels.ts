import type { RequestKind } from "@/lib/characterTypes";

export const REQUEST_KIND_LABELS: Record<RequestKind, string> = {
  new: "New character",
  rebuild: "Rebuild",
  level_up: "Level up",
  change: "Character change",
  backstory: "Backstory amendment",
};
