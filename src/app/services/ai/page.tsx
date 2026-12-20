import { redirect } from "next/navigation";

// Keep old bookmarks working without advertising AI as a sixth service.
export default function LegacyAiService() {
  redirect("/#ai-data");
}
