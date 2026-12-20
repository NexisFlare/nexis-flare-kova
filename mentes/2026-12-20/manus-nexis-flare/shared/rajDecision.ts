export type RajChoice = "A" | "B" | "C";

export type RajVote = {
  participant: string;
  choice: RajChoice;
};

export function countRajVotes(votes: RajVote[]): Record<RajChoice, number> {
  return votes.reduce<Record<RajChoice, number>>((counts, vote) => {
    counts[vote.choice] += 1;
    return counts;
  }, { A: 0, B: 0, C: 0 });
}

export function isTwoTwoTie(votes: RajVote[]): boolean {
  const counts = countRajVotes(votes);
  return votes.length === 4 && Object.values(counts).filter((count) => count === 2).length === 2;
}

export function majorityRajChoice(votes: RajVote[]): RajChoice | "" {
  if (votes.length === 0 || isTwoTwoTie(votes)) return "";
  const counts = countRajVotes(votes);
  return (Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] as RajChoice) || "";
}

export function councilDecisionRequired(votes: RajVote[]): boolean {
  return isTwoTwoTie(votes);
}
