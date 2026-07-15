const memoryKeywords = [
  "i like",
  "my favorite",
  "i prefer",
  "remember",
  "call me",
  "i am",
  "i'm",
  "my name is",
];

function normalize(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s]/g, "");
}

export function shouldSaveMemory(text: string) {
  const input = normalize(text);
  return memoryKeywords.some(keyword => input.includes(normalize(keyword)));
}
