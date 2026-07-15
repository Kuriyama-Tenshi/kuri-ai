type ContextEntry = {
  text: string;
  time: number;
};

const contextMap = new Map<string, ContextEntry[]>();

export function addContext(userId: string, text: string) {
  const list = contextMap.get(userId) ?? [];
  list.push({ text, time: Date.now() });
  contextMap.set(userId, list.slice(-20));
}

export function getContext(userId: string) {
  return contextMap.get(userId)?.map(entry => entry.text) ?? [];
}

export function clearContext(userId: string) {
  contextMap.delete(userId);
}