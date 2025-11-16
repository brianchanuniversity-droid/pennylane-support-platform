import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search") ?? undefined;
  const difficulty = searchParams.get("difficulty") ?? undefined;
  const category = searchParams.get("category") ?? undefined;

  const challenges = await prisma.challenge.findMany({
    where: {
      ...(difficulty ? { difficulty } : {}),
      ...(category ? { category } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search } },
              { description: { contains: search } },
            ],
          }
        : {}),
    },
    orderBy: { points: "desc" },
    include: {
      tags: { include: { tag: true } },
      learningObjectives: true,
      hints: true,
      conversations: true,
    },
  });

  const payload = challenges.map((challenge) => ({
    id: challenge.id,
    title: challenge.title,
    description: challenge.description,
    category: challenge.category,
    difficulty: challenge.difficulty,
    points: challenge.points,
    tags: challenge.tags.map((tag) => tag.tag.name),
    learningObjectives: challenge.learningObjectives.length,
    hintCount: challenge.hints.length,
    conversationCount: challenge.conversations.length,
  }));

  return NextResponse.json({ data: payload });
}


