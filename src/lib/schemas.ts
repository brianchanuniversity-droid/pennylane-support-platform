import { z } from "zod";
import { AuthorRole, ConversationPriority, ConversationStatus } from "@prisma/client";

export const createConversationSchema = z.object({
  topic: z.string().min(3),
  category: z.string().min(2),
  challengeId: z.string().optional(),
  createdBy: z.string().min(2),
  initialMessage: z.string().min(5),
  priority: z.nativeEnum(ConversationPriority).optional(),
});

export const updateConversationSchema = z.object({
  status: z.nativeEnum(ConversationStatus).optional(),
  assignedTo: z.string().min(1).nullable().optional(),
  priority: z.nativeEnum(ConversationPriority).optional(),
});

export const addPostSchema = z.object({
  authorName: z.string().min(2),
  authorRole: z.nativeEnum(AuthorRole).default(AuthorRole.LEARNER),
  content: z.string().min(2),
});

export type CreateConversationInput = z.infer<typeof createConversationSchema>;
export type UpdateConversationInput = z.infer<typeof updateConversationSchema>;
export type AddPostInput = z.infer<typeof addPostSchema>;


