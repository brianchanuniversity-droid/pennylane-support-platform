import type { ChallengeSummary } from "@/types";

type Props = {
  challenge: ChallengeSummary;
};

export function ChallengeCard({ challenge }: Props) {
  return (
    <article className="card">
      <div className="flex justify-between items-start gap-4">
        <div>
          <p className="text-xs uppercase">{challenge.category}</p>
          <h3 className="text-lg font-semibold mt-2">{challenge.title}</h3>
          <p className="text-sm line-clamp-3 mt-2">{challenge.description}</p>
          <div className="flex items-center gap-2 mt-2 overflow-x-auto">
            {challenge.tags.slice(0, 4).map((tag) => (
              <span key={tag} className="tag">
                {tag}
              </span>
            ))}
            {challenge.tags.length > 4 && <span className="tag">+{challenge.tags.length - 4}</span>}
            <span className="rounded-md border px-2 py-1 text-xs inline-block">{challenge.difficulty}</span>
            <span className="text-sm">
              {challenge.points} pts · {challenge.learningObjectives} objectives
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}


