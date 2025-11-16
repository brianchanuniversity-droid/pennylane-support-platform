"use client";

import { useState } from "react";
import { ConversationPriority } from "@prisma/client";

type Props = {
  challengeId?: string;
};

export function ConversationForm({ challengeId }: Props) {
  const [formState, setFormState] = useState<{
    topic: string;
    category: string;
    createdBy: string;
    message: string;
    priority: ConversationPriority;
  }>({
    topic: "",
    category: "",
    createdBy: "",
    message: "",
    priority: ConversationPriority.LOW,
  });
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("submitting");
    setError(null);

    try {
      const response = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: formState.topic,
          category: formState.category,
          createdBy: formState.createdBy,
          initialMessage: formState.message,
          challengeId,
          priority: formState.priority,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create conversation");
      }

      setStatus("success");
      setFormState({
        topic: "",
        category: "",
        createdBy: "",
        message: "",
        priority: ConversationPriority.LOW,
      });
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Unexpected error");
    } finally {
      setTimeout(() => setStatus("idle"), 2000);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card grid gap-3">
      <div>
        <p className="text-sm font-semibold">Open a support conversation</p>
      </div>
      <label className="grid gap-1 text-sm">
        <span className="muted">Topic</span>
        <input
          required
          className="rounded-md border px-3 py-2"
          value={formState.topic}
          onChange={(event) => setFormState((prev) => ({ ...prev, topic: event.target.value }))}
        />
      </label>
      <label className="grid gap-1 text-sm">
        <span className="muted">Category</span>
        <input
          required
          className="rounded-md border px-3 py-2"
          value={formState.category}
          onChange={(event) => setFormState((prev) => ({ ...prev, category: event.target.value }))}
        />
      </label>
      <label className="grid gap-1 text-sm">
        <span className="muted">Your name or handle</span>
        <input
          required
          className="rounded-md border px-3 py-2"
          value={formState.createdBy}
          onChange={(event) =>
            setFormState((prev) => ({
              ...prev,
              createdBy: event.target.value,
            }))
          }
        />
      </label>
      <label className="grid gap-1 text-sm">
        <span className="muted">Priority</span>
        <select
          className="rounded-md border px-3 py-2"
          value={formState.priority}
          onChange={(event) =>
            setFormState((prev) => ({
              ...prev,
              priority: event.target.value as ConversationPriority,
            }))
          }
        >
          {Object.values(ConversationPriority).map((priority) => (
            <option key={priority} value={priority}>
              {priority}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1 text-sm">
        <span className="muted">Describe your issue</span>
        <textarea
          required
          rows={4}
          className="rounded-md border px-3 py-2"
          value={formState.message}
          onChange={(event) => setFormState((prev) => ({ ...prev, message: event.target.value }))}
        />
      </label>
      <button
        type="submit"
        className="button"
        disabled={status === "submitting"}
        aria-live="polite"
      >
        {status === "submitting" ? "Sending..." : "Create conversation"}
      </button>
      {status === "success" && <p className="text-sm">Conversation created!</p>}
      {status === "error" && <p className="text-sm">{error}</p>}
    </form>
  );
}


