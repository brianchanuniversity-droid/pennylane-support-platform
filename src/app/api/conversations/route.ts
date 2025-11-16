import { NextResponse } from "next/server";
import { AuthorRole, ConversationStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { createConversationSchema } from "@/lib/schemas";
import { buildIdentifier, inferPriority } from "@/lib/conversations";

function serializeConversation(conversation: any) {
  if (!conversation) {
    return null;
  }

  return {
    id: conversation.id,
    identifier: conversation.identifier,
    topic: conversation.topic,
    category: conversation.category,
    status: conversation.status,
    priority: conversation.priority,
    createdBy: conversation.createdBy,
    assignedTo: conversation.assignedTo,
    createdAt: conversation.createdAt,
    challengeTitle: conversation.challenge?.title ?? null,
    postCount: conversation.posts.length,
  };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");

  const conversations = await prisma.conversation.findMany({
    where: status ? { status: status as ConversationStatus } : undefined,
    orderBy: { createdAt: "desc" },
    include: {
      challenge: { select: { title: true } },
      posts: true,
    },
  });

  const payload = conversations.map((conversation) => ({
    id: conversation.id,
    identifier: conversation.identifier,
    topic: conversation.topic,
    category: conversation.category,
    status: conversation.status,
    priority: conversation.priority,
    createdBy: conversation.createdBy,
    assignedTo: conversation.assignedTo,
    createdAt: conversation.createdAt,
    challengeTitle: conversation.challenge?.title ?? null,
    postCount: conversation.posts.length,
  }));

  return NextResponse.json({ data: payload });
}

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = createConversationSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const payload = parsed.data;
  const priority = payload.priority ?? inferPriority(payload.category);

  const conversation = await prisma.conversation.create({
    data: {
      identifier: buildIdentifier(),
      topic: payload.topic,
      category: payload.category,
      createdBy: payload.createdBy,
      challengeId: payload.challengeId ?? null,
      priority,
      posts: {
        create: {
          authorName: payload.createdBy,
          authorRole: AuthorRole.LEARNER,
          content: payload.initialMessage,
        },
      },
    },
    include: {
      challenge: { select: { title: true } },
      posts: true,
    },
  });

  return NextResponse.json({ data: serializeConversation(conversation) }, { status: 201 });
}


