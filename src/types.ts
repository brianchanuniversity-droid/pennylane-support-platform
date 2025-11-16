export type ChallengeSummary = {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: string;
  points: number;
  tags: string[];
  learningObjectives: number;
  hintCount: number;
};

export type ConversationListItem = {
  id: string;
  identifier: string;
  topic: string;
  category: string;
  status: string;
  priority: string | null;
  createdBy: string;
  assignedTo: string | null;
  createdAt: string;
  challengeTitle: string | null;
  postCount: number;
};


