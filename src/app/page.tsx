import { ConversationForm } from "@/components/conversation-form";

export default async function HomePage() {
  return (
    <div className="grid gap-6">
        <h1 className="mt-2 text-3xl font-semibold text-white">PennyLane Support</h1>
        <ConversationForm />
    </div>
  );
}


