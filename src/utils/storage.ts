import type { Device } from '../types/device';
import { INITIAL_SAMPLE_DEVICES } from './excelHelper';
import { registerIds } from './idGenerator';

const STORAGE_KEY = 'device_manager_inventory_v2';

export function loadStoredDevices(): Device[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      const parsed: Device[] = JSON.parse(data);
      if (Array.isArray(parsed) && parsed.length > 0) {
        registerIds(parsed.map(d => d.id));
        return parsed;
      }
    }
  } catch (error) {
    console.error('Failed to load devices from localStorage', error);
  }

  // Pre-load initial dataset of 40 devices
  registerIds(INITIAL_SAMPLE_DEVICES.map(d => d.id));
  saveStoredDevices(INITIAL_SAMPLE_DEVICES);
  return INITIAL_SAMPLE_DEVICES;
}

export function saveStoredDevices(devices: Device[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(devices));
    registerIds(devices.map(d => d.id));
  } catch (error) {
    console.error('Failed to save devices to localStorage', error);
  }
}

export function clearAllDevicesStorage(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    console.error('Failed to clear storage', e);
  }
}
