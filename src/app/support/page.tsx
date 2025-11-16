import { prisma } from "@/lib/prisma";
import { SupportDashboard } from "@/components/support-dashboard";

export const dynamic = "force-dynamic";

export default async function SupportPage() {
  const conversations = await prisma.conversation.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      challenge: { select: { title: true } },
      posts: true,
    },
  });

  const formatted = conversations.map((conversation) => ({
    id: conversation.id,
    identifier: conversation.identifier,
    topic: conversation.topic,
    category: conversation.category,
    status: conversation.status,
    priority: conversation.priority,
    createdBy: conversation.createdBy,
    assignedTo: conversation.assignedTo,
    createdAt: conversation.createdAt.toISOString(),
    challengeTitle: conversation.challenge?.title ?? null,
    postCount: conversation.posts.length,
  }));

  return (
    <div className="grid gap-4">
      <header>
        <h1 className="text-3xl font-semibold text-white">Support Desk</h1>
      </header>

      <SupportDashboard initialConversations={formatted} />
    </div>
  );
}


