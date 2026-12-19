const NAMESPACE = "sightread";

export function readStored<T>(
  key: string,
  fallback: T,
  isValid: (value: unknown) => value is T,
): T {
  try {
    const raw = window.localStorage.getItem(`${NAMESPACE}.${key}`);
    if (raw === null) return fallback;
    const parsed: unknown = JSON.parse(raw);
    return isValid(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function writeStored(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(`${NAMESPACE}.${key}`, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
