import { prisma } from "@/lib/prisma";
import { ChallengeCard } from "@/components/challenge-card";

export const dynamic = "force-dynamic";

export default async function ChallengesPage() {
  const challenges = await prisma.challenge.findMany({
    orderBy: [{ category: "asc" }, { points: "desc" }],
    include: {
      tags: { include: { tag: true } },
      learningObjectives: true,
      hints: true,
    },
  });

  const summaries = challenges.map((challenge) => ({
    id: challenge.id,
    title: challenge.title,
    description: challenge.description,
    category: challenge.category,
    difficulty: challenge.difficulty,
    points: challenge.points,
    tags: challenge.tags.map((tag) => tag.tag.name),
    learningObjectives: challenge.learningObjectives.length,
    hintCount: challenge.hints.length,
  }));

  return (
    <div className="grid gap-6">
      <header className="grid gap-2">
        <h1 className="text-3xl font-semibold">Coding Challenges</h1>
      </header>
      <div className="grid gap-4">
        {summaries.map((challenge) => (
          <ChallengeCard key={challenge.id} challenge={challenge} />
        ))}
      </div>
    </div>
  );
}


