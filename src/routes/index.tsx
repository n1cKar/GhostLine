import { createFileRoute } from "@tanstack/react-router";
import { Game } from "@/components/Game";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "GHOSTLINE — Cyber Parkour Speedrun by n1ckar" },
      { name: "description", content: "Race through 5 neon cyber stages in this momentum-based 2D parkour speedrunner. Developed by n1ckar." },
      { property: "og:title", content: "GHOSTLINE — Cyber Parkour Speedrun" },
      { property: "og:description", content: "Sprint, slide, wall-jump and vault through neon stages. Developed by n1ckar." },
    ],
  }),
  component: Index,
});

function Index() {
  return <Game />;
}
