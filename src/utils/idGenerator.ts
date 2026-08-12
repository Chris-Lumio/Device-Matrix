import type { Device } from '../types/device';

const HISTORICAL_IDS_KEY = 'device_manager_historical_ids_v1';

/**
 * Gets all historically registered unique IDs (including deleted devices)
 */
export function getRegisteredIds(): Set<string> {
  try {
    const stored = localStorage.getItem(HISTORICAL_IDS_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return new Set(Array.isArray(parsed) ? parsed : []);
    }
  } catch (e) {
    console.error('Error reading historical IDs from localStorage', e);
  }
  return new Set<string>();
}

/**
 * Registers an ID or array of IDs into the historical registry
 */
export function registerIds(ids: string[]): void {
  const currentSet = getRegisteredIds();
  ids.forEach(id => {
    if (id && id.trim()) {
      currentSet.add(id.trim());
    }
  });
  try {
    localStorage.setItem(HISTORICAL_IDS_KEY, JSON.stringify(Array.from(currentSet)));
  } catch (e) {
    console.error('Error saving historical IDs to localStorage', e);
  }
}

/**
 * Format a number to a strict 3-digit string (e.g. 1 -> "001", 42 -> "042", 105 -> "105")
 */
export function formatThreeDigitId(num: number): string {
  return String(num).padStart(3, '0');
}

/**
 * Checks if an ID is strictly unique (not in active devices AND not in historical registry)
 */
export function isIdUnique(candidateId: string, currentDevices: Device[]): boolean {
  if (!candidateId || !candidateId.trim()) return false;
  const normalized = candidateId.trim();

  // Check active devices
  const existsInActive = currentDevices.some(d => d.id === normalized);
  if (existsInActive) return false;

  // Check historical registry
  const historicalSet = getRegisteredIds();
  if (historicalSet.has(normalized)) return false;

  return true;
}

/**
 * Generates a guaranteed unique 3-digit ID (e.g. "001", "002", "003"...)
 * Starts at 1 (formatted as "001") and increments to find the lowest available unique 3-digit number.
 */
export function generateUniqueDeviceId(
  _manufacturer: string,
  _modelNumber: string,
  currentDevices: Device[]
): string {
  const registered = getRegisteredIds();
  const activeIds = new Set(currentDevices.map(d => d.id));
  const allUsedIds = new Set([...Array.from(registered), ...Array.from(activeIds)]);

  let num = 1;
  let candidate = formatThreeDigitId(num);

  while (allUsedIds.has(candidate)) {
    num++;
    candidate = formatThreeDigitId(num);
  }

  return candidate;
}
