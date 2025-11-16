"use client";

import { useMemo, useState } from "react";
import type { ConversationListItem } from "@/types";
import { AuthorRole, ConversationPriority, ConversationStatus } from "@prisma/client";

type Props = {
  initialConversations: ConversationListItem[];
};

export function SupportDashboard({ initialConversations }: Props) {
  const [conversations, setConversations] = useState(initialConversations);

  async function updateConversation(
    id: string,
    updates: Partial<{ status: ConversationStatus; assignedTo: string | null; priority: ConversationPriority }>,
  ) {
    try {
      const response = await fetch(`/api/conversations/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        throw new Error("Failed to update conversation");
      }

      const data = (await response.json()) as { data: ConversationListItem };
      setConversations((prev) => prev.map((conversation) => (conversation.id === id ? data.data : conversation)));
    } catch (error) {
      alert(error instanceof Error ? error.message : "Update failed");
    }
  }

  async function addReply(id: string, content: string) {
    try {
      const response = await fetch(`/api/conversations/${id}/posts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ authorName: "pennylane_support", authorRole: AuthorRole.SUPPORT, content }),
      });

      if (!response.ok) {
        throw new Error("Failed to add reply");
      }

      const payload = (await response.json()) as { data: ConversationListItem };
      setConversations((prev) => prev.map((conversation) => (conversation.id === id ? payload.data : conversation)));
    } catch (error) {
      alert(error instanceof Error ? error.message : "Reply failed");
    }
  }

  function promptReply(id: string) {
    const content = window.prompt("Reply to this conversation:");
    if (!content || !content.trim()) return;
    void addReply(id, content.trim());
  }

  return (
    <div className="mt-4 grid gap-4">
        {conversations.map((conversation) => (
          <article key={conversation.id} className="rounded-lg border border-slate-800 bg-slate-900/50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
              <p className="text-xs uppercase">{conversation.category}</p>
              <h3 className="text-base font-semibold">{conversation.topic}</h3>
              <p className="text-xs">
                  Opened by {conversation.createdBy} · {new Date(conversation.createdAt).toLocaleString()}
                </p>
              </div>
            <div className="flex flex-col items-end gap-2 text-xs">
                <span>Status: {conversation.status}</span>
                <span>Priority: {conversation.priority ?? "LOW"}</span>
                <span>Assigned to: {conversation.assignedTo ?? "—"}</span>
                <span>Posts: {conversation.postCount}</span>
              </div>
            </div>
          {conversation.challengeTitle && <p className="mt-2 text-sm">Challenge: {conversation.challengeTitle}</p>}
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            <button
              className="button secondary text-xs"
              onClick={() =>
                updateConversation(conversation.id, {
                  assignedTo: "pennylane_support",
                  status: ConversationStatus.ASSIGNED,
                })
              }
            >
              Assign to me
            </button>
            <button
              className="button secondary text-xs"
              onClick={() => updateConversation(conversation.id, { status: ConversationStatus.RESOLVED })}
            >
              Resolve
            </button>
            <button
              className="button secondary text-xs"
              onClick={() => updateConversation(conversation.id, { status: ConversationStatus.CLOSED })}
            >
              Close
            </button>
            <button className="button secondary text-xs" onClick={() => promptReply(conversation.id)}>
              Reply
            </button>
          </div>
          </article>
        ))}
        {conversations.length === 0 && <p className="text-sm text-slate-400">No conversations yet.</p>}
      </div>
  );
}


