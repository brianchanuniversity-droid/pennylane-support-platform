import { readFile } from "node:fs/promises";
import path from "node:path";
import { PrismaClient, AuthorRole, ConversationPriority } from "@prisma/client";

const prisma = new PrismaClient();
const DATA_DIR = path.resolve(process.cwd(), "data");

const supportIndicators = [/pennylane/i, /support/i, /team/i, /helper/i, /expert/i, /dev/i];

function isSupportUser(username: string): boolean {
  return supportIndicators.some((regex) => regex.test(username));
}

function pickPriority(category: string, difficulty?: string): ConversationPriority {
  if (/error|issue|debug/i.test(category)) {
    return ConversationPriority.HIGH;
  }

  if (/help|support/i.test(category)) {
    return ConversationPriority.MEDIUM;
  }

  if (difficulty && /advanced|intermediate/i.test(difficulty)) {
    return ConversationPriority.MEDIUM;
  }

  return ConversationPriority.LOW;
}

async function seedChallenges() {
  const buffer = await readFile(path.join(DATA_DIR, "pennylane_coding_challenges.json"), "utf-8");
  const { coding_challenges: challenges } = JSON.parse(buffer) as {
    coding_challenges: Array<{
      challenge_id: string;
      title: string;
      description: string;
      category: string;
      difficulty: string;
      points: number;
      tags: string[];
      learning_objectives: string[];
      hints: string[];
    }>;
  };

  for (const challenge of challenges) {
    const points = typeof challenge.points === "string" ? Number.parseInt(challenge.points, 10) : challenge.points;

    await prisma.challenge.upsert({
      where: { id: challenge.challenge_id },
      update: {
        title: challenge.title,
        description: challenge.description,
        category: challenge.category,
        difficulty: challenge.difficulty,
        points,
      },
      create: {
        id: challenge.challenge_id,
        title: challenge.title,
        description: challenge.description,
        category: challenge.category,
        difficulty: challenge.difficulty,
        points,
      },
    });

    await prisma.challengeTag.deleteMany({ where: { challengeId: challenge.challenge_id } });
    for (const tagName of challenge.tags) {
      const tag = await prisma.tag.upsert({
        where: { name: tagName },
        update: {},
        create: { name: tagName },
      });

      await prisma.challengeTag.create({
        data: {
          challengeId: challenge.challenge_id,
          tagId: tag.id,
        },
      });
    }

    await prisma.learningObjective.deleteMany({ where: { challengeId: challenge.challenge_id } });
    if (challenge.learning_objectives.length) {
      await prisma.learningObjective.createMany({
        data: challenge.learning_objectives.map((text) => ({
          text,
          challengeId: challenge.challenge_id,
        })),
      });
    }

    await prisma.hint.deleteMany({ where: { challengeId: challenge.challenge_id } });
    if (challenge.hints.length) {
      await prisma.hint.createMany({
        data: challenge.hints.map((text) => ({
          text,
          challengeId: challenge.challenge_id,
        })),
      });
    }
  }
}

async function seedConversations() {
  const buffer = await readFile(path.join(DATA_DIR, "pennylane_support_conversations.json"), "utf-8");
  const { support_conversations: conversations } = JSON.parse(buffer) as {
    support_conversations: Array<{
      identifier: string;
      topic: string;
      category: string;
      challenge_id?: string;
      posts: Array<{
        post_id: number;
        user: string;
        timestamp: string;
        content: string;
      }>;
    }>;
  };

  for (const conversation of conversations) {
    const firstPost = conversation.posts[0];
    const supportResponder = conversation.posts.find((post) => isSupportUser(post.user));

    const existing = await prisma.conversation.findUnique({ where: { identifier: conversation.identifier } });
    if (existing) {
      await prisma.post.deleteMany({ where: { conversationId: existing.id } });
    }

    await prisma.conversation.upsert({
      where: { identifier: conversation.identifier },
      update: {
        topic: conversation.topic,
        category: conversation.category,
        challengeId: conversation.challenge_id ?? null,
        priority: pickPriority(conversation.category),
        assignedTo: supportResponder?.user ?? null,
      },
      create: {
        identifier: conversation.identifier,
        topic: conversation.topic,
        category: conversation.category,
        createdBy: firstPost?.user ?? "unknown",
        challengeId: conversation.challenge_id ?? null,
        priority: pickPriority(conversation.category),
        assignedTo: supportResponder?.user ?? null,
        createdAt: firstPost ? new Date(firstPost.timestamp) : undefined,
        posts: {
          create: conversation.posts.map((post) => ({
            authorName: post.user,
            authorRole: isSupportUser(post.user) ? AuthorRole.SUPPORT : AuthorRole.LEARNER,
            content: post.content,
            createdAt: new Date(post.timestamp),
          })),
        },
      },
    });
  }
}

async function main() {
  await seedChallenges();
  await seedConversations();
}

main()
  .then(async () => {
    await prisma.$disconnect();
    console.log("Database seeded successfully ✔");
  })
  .catch(async (error: unknown) => {
    console.error("Seeding failed", error);
    await prisma.$disconnect();
    process.exit(1);
  });
