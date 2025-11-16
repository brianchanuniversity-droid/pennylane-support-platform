import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { addPostSchema } from "@/lib/schemas";

export async function POST(request: Request) {
  const url = new URL(request.url);
  const segments = url.pathname.split("/").filter(Boolean);
  const id = segments[segments.length - 2];

  const conversation = await prisma.conversation.findUnique({ where: { id } });

  if (!conversation) {
    return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
  }

  const body = await request.json();
  const parsed = addPostSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const post = parsed.data;

  await prisma.post.create({
    data: {
      conversationId: id,
      authorName: post.authorName,
      authorRole: post.authorRole,
      content: post.content,
    },
  });

  const updatedConversation = await prisma.conversation.findUnique({
    where: { id },
    include: {
      challenge: { select: { title: true } },
      posts: true,
    },
  });

  if (!updatedConversation) {
    return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
  }

  return NextResponse.json({
    data: {
      id: updatedConversation.id,
      identifier: updatedConversation.identifier,
      topic: updatedConversation.topic,
      category: updatedConversation.category,
      status: updatedConversation.status,
      priority: updatedConversation.priority,
      createdBy: updatedConversation.createdBy,
      assignedTo: updatedConversation.assignedTo,
      createdAt: updatedConversation.createdAt,
      challengeTitle: updatedConversation.challenge?.title ?? null,
      postCount: updatedConversation.posts.length,
    },
  });
}


