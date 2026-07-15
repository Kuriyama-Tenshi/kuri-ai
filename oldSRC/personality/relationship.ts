type Relationship = {
  level: string;
  points: number;
};

const relationshipMap = new Map<string, Relationship>();

export function getRelationship(userId: string): Relationship {
  return relationshipMap.get(userId) ?? { level: "Friend", points: 0 };
}

export function updateRelationship(userId: string) {
  const current = relationshipMap.get(userId) ?? { level: "Friend", points: 0 };

  current.points += 1;

  if (current.points >= 50) {
    current.level = "Soulmate";
  } else if (current.points >= 20) {
    current.level = "Best Friend";
  }

  relationshipMap.set(userId, current);
}