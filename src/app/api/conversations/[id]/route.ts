import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { updateConversationSchema } from "@/lib/schemas";

function serialize(conversation: any) {
  if (!conversation) return null;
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
  const url = new URL(request.url);
  const segments = url.pathname.split("/").filter(Boolean);
  const id = segments[segments.length - 1];

  const conversation = await prisma.conversation.findUnique({
    where: { id },
    include: {
      challenge: { select: { title: true } },
      posts: true,
    },
  });

  if (!conversation) {
    return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
  }

  return NextResponse.json({ data: serialize(conversation) });
}

export async function PATCH(request: Request) {
  const url = new URL(request.url);
  const segments = url.pathname.split("/").filter(Boolean);
  const id = segments[segments.length - 1];

  const conversation = await prisma.conversation.findUnique({ where: { id } });

  if (!conversation) {
    return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
  }

  const body = await request.json();
  const parsed = updateConversationSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const updated = await prisma.conversation.update({
    where: { id },
    data: parsed.data,
    include: {
      challenge: { select: { title: true } },
      posts: true,
    },
  });

  return NextResponse.json({ data: serialize(updated) });
}


