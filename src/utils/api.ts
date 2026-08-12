import type { Device } from '../types/device';
import { loadStoredDevices, saveStoredDevices } from './storage';

const API_BASE_URL = 'http://localhost:3001/api';

/**
 * Fetch all devices from the shared live backend server (with local fallback)
 */
export async function fetchDevicesFromApi(): Promise<Device[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/devices`);
    if (res.ok) {
      const data = await res.json();
      if (data && Array.isArray(data.devices)) {
        saveStoredDevices(data.devices);
        return data.devices;
      }
    }
  } catch (err) {
    console.warn('Backend server offline or unreachable, loading local storage cache:', err);
  }
  return loadStoredDevices();
}

/**
 * Add a new device to the shared live database
 */
export async function addDeviceToApi(device: Device): Promise<Device | null> {
  const current = loadStoredDevices();
  const updatedList = [device, ...current.filter(d => d.id !== device.id)];
  saveStoredDevices(updatedList);

  try {
    const res = await fetch(`${API_BASE_URL}/devices`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(device)
    });
    if (res.ok) {
      const data = await res.json();
      if (data.device) {
        const reSynced = [data.device, ...loadStoredDevices().filter(d => d.id !== data.device.id)];
        saveStoredDevices(reSynced);
        return data.device;
      }
    }
  } catch (err) {
    console.warn('Backend API error, saved to local storage cache:', err);
  }
  return device;
}

/**
 * Update an existing device on the shared live database
 */
export async function updateDeviceInApi(device: Device): Promise<Device | null> {
  const current = loadStoredDevices();
  const updatedList = current.map(d => d.id === device.id ? device : d);
  saveStoredDevices(updatedList);

  try {
    const res = await fetch(`${API_BASE_URL}/devices/${device.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(device)
    });
    if (res.ok) {
      const data = await res.json();
      if (data.device) {
        const reSynced = loadStoredDevices().map(d => d.id === data.device.id ? data.device : d);
        saveStoredDevices(reSynced);
        return data.device;
      }
    }
  } catch (err) {
    console.warn('Backend API update error, saved to local storage cache:', err);
  }
  return device;
}

/**
 * Delete a device by ID from the shared live database
 */
export async function deleteDeviceFromApi(id: string): Promise<boolean> {
  const current = loadStoredDevices();
  saveStoredDevices(current.filter(d => d.id !== id));

  try {
    const res = await fetch(`${API_BASE_URL}/devices/${id}`, { method: 'DELETE' });
    return res.ok;
  } catch (err) {
    console.warn('Backend API delete error, removed from local storage cache:', err);
  }
  return true;
}

/**
 * Clear all devices from the shared database
 */
export async function clearAllDevicesInApi(): Promise<boolean> {
  saveStoredDevices([]);

  try {
    const res = await fetch(`${API_BASE_URL}/devices`, { method: 'DELETE' });
    return res.ok;
  } catch (err) {
    console.warn('Backend API clear error, cleared local storage cache:', err);
  }
  return true;
}

/**
 * Import bulk devices to the shared database
 */
export async function importDevicesToApi(devices: Device[]): Promise<boolean> {
  const current = loadStoredDevices();
  saveStoredDevices([...devices, ...current]);

  try {
    const res = await fetch(`${API_BASE_URL}/devices/import`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ devices })
    });
    return res.ok;
  } catch (err) {
    console.warn('Backend API import error, saved to local storage cache:', err);
  }
  return true;
}

/**
 * Subscribe to real-time live events pushed from the shared database (from React Native or other Web clients)
 */
export function subscribeToLiveEvents(onUpdate: () => void): () => void {
  try {
    const eventSource = new EventSource(`${API_BASE_URL}/events`);

    const handleEvent = () => {
      onUpdate();
    };

    eventSource.addEventListener('device_added', handleEvent);
    eventSource.addEventListener('device_updated', handleEvent);
    eventSource.addEventListener('device_deleted', handleEvent);
    eventSource.addEventListener('inventory_cleared', handleEvent);
    eventSource.addEventListener('bulk_imported', handleEvent);

    return () => {
      eventSource.close();
    };
  } catch (err) {
    console.warn('EventSource live sync failed to connect:', err);
    return () => {};
  }
}
