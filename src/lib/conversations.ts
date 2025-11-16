import { ConversationPriority } from "@prisma/client";

const supportIndicators = [/pennylane/i, /support/i, /team/i, /helper/i, /expert/i, /dev/i];

export function isSupportDisplayName(name: string): boolean {
  return supportIndicators.some((regex) => regex.test(name));
}

export function inferPriority(category?: string, difficulty?: string | null): ConversationPriority {
  if (category && /error|install|bug|issue|debug/i.test(category)) {
    return ConversationPriority.HIGH;
  }

  if (category && /help|support|challenge|assignment/i.test(category)) {
    return ConversationPriority.MEDIUM;
  }

  if (difficulty && /advanced|intermediate/i.test(difficulty)) {
    return ConversationPriority.MEDIUM;
  }

  return ConversationPriority.LOW;
}

export function buildIdentifier(prefix = "CONV"): string {
  const random = Math.floor(Math.random() * 10_000)
    .toString()
    .padStart(4, "0");
  return `${prefix}-${Date.now()}-${random}`;
}


