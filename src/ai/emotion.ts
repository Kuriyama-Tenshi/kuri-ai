const emotions = ["happy", "calm", "cheerful", "cozy"] as const;

export type Emotion = (typeof emotions)[number];

export function getEmotion(): Emotion {
  return emotions[Math.floor(Math.random() * emotions.length)];
}
