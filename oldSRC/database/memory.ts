export type MemoryItem = {
  type: string;
  value: string;
  time: number;
};

const memoryMap = new Map<string, MemoryItem[]>();

export function addMemory(userId: string, type: string, value: string) {
  const list = memoryMap.get(userId) ?? [];
  list.push({ type, value, time: Date.now() });
  memoryMap.set(userId, list.slice(-100));
}

export function getMemories(userId: string): MemoryItem[] {
  return memoryMap.get(userId) ?? [];
}

export function clearMemories(userId: string) {
  memoryMap.delete(userId);
}