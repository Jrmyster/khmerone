export function sharedPhone() {
  try {
    return sessionStorage.getItem('ko-shared') === '1';
  } catch {
    return true;
  }
}
export const saveKey = 'khmerone-saved-tools-v1',
  pinKey = 'ko-toolbox-v1';
export function pins(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(pinKey) || '{}');
    return Array.isArray(v.tools) ? v.tools.filter((id: unknown) => typeof id === 'string').slice(0, 12) : [];
  } catch {
    return [];
  }
}
export function updatePins(list: string[]) {
  const v = JSON.parse(localStorage.getItem(pinKey) || '{}');
  localStorage.setItem(pinKey, JSON.stringify({ ...v, tools: list.slice(0, 12) }));
}
