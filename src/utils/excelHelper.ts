import * as XLSX from 'xlsx';
import type { Device, ColumnMapping } from '../types/device';
import { isIdUnique, generateUniqueDeviceId, registerIds } from './idGenerator';

/**
 * Pre-populated dataset with the requested smart devices and their 3-digit Unique IDs
 */
export const INITIAL_SAMPLE_DEVICES: Device[] = [
  { id: '877', manufacturer: 'Raspberry Pi', modelNumber: '5 8GB', function: 'Single Board Computer', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '099', manufacturer: 'Aqara', modelNumber: 'Doorbell Chime G410', function: 'Smart Doorbell & Chime', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '212', manufacturer: 'Aqara', modelNumber: 'Dual Relay Module T2', function: 'Relay Module', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '340', manufacturer: 'Aqara', modelNumber: 'Single Switch Module T1', function: 'Switch Module', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '345', manufacturer: 'Aqara', modelNumber: 'Thermostat W500', function: 'Thermostat / Climate', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '409', manufacturer: 'Aqara', modelNumber: 'DoorLock D200i', function: 'Smart Lock', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '264', manufacturer: 'Aqara', modelNumber: 'Gas Detector', function: 'Safety Sensor / Gas Detector', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '221', manufacturer: 'Aqara', modelNumber: 'Hub M3', function: 'Smart Home Hub', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '665', manufacturer: 'Shelly', modelNumber: 'Wall Display XL', function: 'Control Panel / Display', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '953', manufacturer: 'Sonoff', modelNumber: 'Roller Shutter MINI-ZBRBS', function: 'Shutter Controller', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '863', manufacturer: 'Home Assistant', modelNumber: 'ZBT-2', function: 'Zigbee / Thread Adapter', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '144', manufacturer: 'HikVision', modelNumber: 'DS-KIS620(B) Video Intercom Outdoor', function: 'Intercom / Outdoor Unit', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '861', manufacturer: 'HikVision', modelNumber: 'DS-KIS620(B) Video Intercom Indoor', function: 'Intercom / Indoor Monitor', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '951', manufacturer: 'Cudy', modelNumber: '8-Port Layer 2 Managed Gigabit POE Switch GS2008PS2', function: 'Network Switch / PoE Switch', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '336', manufacturer: 'Cudy', modelNumber: 'Mesh M3600', function: 'Mesh Router', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '523', manufacturer: 'Aqara', modelNumber: 'Smart Switch Z1 Pro 4 ROCKERS', function: 'Smart Wall Switch', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '639', manufacturer: 'Akuvox', modelNumber: '10.1 inch Android 12 OS Indoor Monitor', function: 'Indoor Control Monitor', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '487', manufacturer: 'Aqara', modelNumber: 'Motion Sensor P1', function: 'Motion Sensor', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '690', manufacturer: 'Sonoff', modelNumber: 'NSPanel Pro 86 Type Black', function: 'Smart Control Panel', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '537', manufacturer: 'Aqara', modelNumber: 'Temperature & Humidity Sensor', function: 'Climate Sensor', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '322', manufacturer: 'Aqara', modelNumber: 'Roller Shade Controller T1S', function: 'Shade Controller', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '063', manufacturer: 'Aqara', modelNumber: 'Smart Wall Switch H1 2 Rockers', function: 'Smart Wall Switch', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '399', manufacturer: 'Aqara', modelNumber: 'Dimmable Clamping Track H1-2M-Grey', function: 'Lighting & Track Systems', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '790', manufacturer: 'Aqara', modelNumber: 'Embedded Dimmable Track Power Supply H1 (150W)', function: 'Power Supply', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '589', manufacturer: 'Aqara', modelNumber: 'Dimmable Track Linear Conductive Module H1 Grey', function: 'Lighting & Track Systems', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '207', manufacturer: 'Aqara', modelNumber: 'Dimmable Track Spotlight H1 Pro', function: 'Lighting & Track Systems', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '465', manufacturer: 'Aqara', modelNumber: 'Curtain Controller (Sea Version)', function: 'Curtain Controller', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '373', manufacturer: 'Aqara', modelNumber: 'Wireless Remote Switch H1 2 Rockers', function: 'Wireless Remote', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '252', manufacturer: 'Aqara', modelNumber: 'Presence Multi-Sensor FP300', function: 'Presence Sensor', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '519', manufacturer: 'Sonoff', modelNumber: 'MINI-ZB2GS', function: 'Switch Module', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '909', manufacturer: 'Sonoff', modelNumber: 'ZBMINIR2', function: 'Switch Module', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '715', manufacturer: 'TP-Link', modelNumber: 'Omada Gigabit VPN Router - ER7206', function: 'VPN Router', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '795', manufacturer: 'TP-Link', modelNumber: 'JetStream 18-Port Gigabit Smart PoE Switch with 16-Port PoE+ - TL-SG2218P', function: 'PoE Switch', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '228', manufacturer: 'TP-Link', modelNumber: 'Omada Hardware Controller - OC200', function: 'Hardware Controller', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '710', manufacturer: 'TP-Link', modelNumber: 'Omada AX1800 Ceiling Mount WiFi 6 Access Point - EAP613', function: 'Access Point', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '504', manufacturer: 'TP-Link', modelNumber: 'AX1800 WiFi 6 Access Point Outdoor - EAP610', function: 'Outdoor Access Point', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '735', manufacturer: 'Beelink', modelNumber: 'MiniPC S13', function: 'Mini PC / Host', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '396', manufacturer: 'Raspberry Pi', modelNumber: '5 2GB FS', function: 'Single Board Computer', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '127', manufacturer: 'Sonoff', modelNumber: 'Zigbee Smart Water Valve (BSP Type) - SWV-BSP', function: 'Smart Water Valve', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '651', manufacturer: 'Sonoff', modelNumber: 'NSPanel-86-B', function: 'Smart Control Panel', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '007', manufacturer: 'Aqara', modelNumber: 'Door and Window Sensor', function: 'Door & Window Sensor', notes: 'User Added Device', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '008', manufacturer: 'Aqara', modelNumber: 'Smoke Detector', function: 'Safety Sensor / Smoke Detector', notes: 'User Added Device', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '009', manufacturer: 'Onkyo', modelNumber: '7.2 Channel THX Certified Network AV Receiver - TX-NR6100', function: 'Media & AV Receiver', notes: 'User Added Device', createdAt: new Date().toISOString(), source: 'manual' },
  { id: '010', manufacturer: 'Aqara', modelNumber: 'Smart Plug / Outlet', function: 'Smart Plug', notes: 'User Added Device (Editable)', createdAt: new Date().toISOString(), source: 'manual' }
];

/**
 * Intelligent guess of column mapping based on Excel header names
 */
export function guessColumnMapping(headers: string[]): ColumnMapping {
  const findMatch = (patterns: string[]): string => {
    for (const pattern of patterns) {
      const match = headers.find(h => 
        h.toLowerCase().trim() === pattern.toLowerCase() ||
        h.toLowerCase().trim().includes(pattern.toLowerCase())
      );
      if (match) return match;
    }
    return '';
  };

  return {
    idKey: findMatch(['device code', 'unique id', 'device id', 'code', 'id', 'asset id', 'tag']),
    manufacturerKey: findMatch(['manufacturer', 'brand', 'make', 'vendor', 'mfg']),
    modelNumberKey: findMatch(['model number', 'model no', 'model #', 'model', 'product model']),
    functionKey: findMatch(['function', 'category', 'type', 'device type', 'role', 'classification']),
    notesKey: findMatch(['notes', 'comments', 'description', 'remarks'])
  };
}

/**
 * Reads an Excel file buffer and parses header columns & raw data rows
 */
export async function parseExcelFile(file: File): Promise<{
  headers: string[];
  rows: Record<string, any>[];
  sheetName: string;
}> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];

        const rows = XLSX.utils.sheet_to_json<Record<string, any>>(worksheet, { defval: '' });
        
        let headers: string[] = [];
        if (rows.length > 0) {
          headers = Object.keys(rows[0]);
        }

        resolve({ headers, rows, sheetName });
      } catch (err) {
        reject(err);
      }
    };

    reader.onerror = (error) => reject(error);
    reader.readAsArrayBuffer(file);
  });
}

/**
 * Process Excel rows into validated Device objects, strictly enforcing 3-digit unique IDs
 */
export function processImportedRows(
  rows: Record<string, any>[],
  mapping: ColumnMapping,
  existingDevices: Device[],
  onDuplicateIdAction: 'auto_generate' | 'skip' | 'allow' = 'auto_generate'
): { importedDevices: Device[]; skippedCount: number; remappedIdCount: number } {
  const importedDevices: Device[] = [];
  let skippedCount = 0;
  let remappedIdCount = 0;

  const batchProcessedDevices = [...existingDevices];

  for (const row of rows) {
    const rawManufacturer = String(row[mapping.manufacturerKey] || '').trim() || 'Unknown Manufacturer';
    const rawModelNumber = String(row[mapping.modelNumberKey] || '').trim() || 'Unknown Model';
    const rawFunction = String(row[mapping.functionKey] || '').trim() || 'General Equipment';
    const rawNotes = mapping.notesKey ? String(row[mapping.notesKey] || '').trim() : '';

    let rawId = mapping.idKey ? String(row[mapping.idKey] || '').trim() : '';
    
    let finalId = rawId;
    if (rawId && /^\d{1,3}$/.test(rawId)) {
      finalId = rawId.padStart(3, '0');
    }

    const isUnique = finalId ? isIdUnique(finalId, batchProcessedDevices) : false;

    if (!finalId || !isUnique) {
      if (onDuplicateIdAction === 'skip' && finalId && !isUnique) {
        skippedCount++;
        continue;
      }

      finalId = generateUniqueDeviceId(rawManufacturer, rawModelNumber, batchProcessedDevices);
      remappedIdCount++;
    }

    const newDevice: Device = {
      id: finalId,
      manufacturer: rawManufacturer,
      modelNumber: rawModelNumber,
      function: rawFunction,
      notes: rawNotes,
      createdAt: new Date().toISOString(),
      source: 'excel_import'
    };

    importedDevices.push(newDevice);
    batchProcessedDevices.push(newDevice);
  }

  registerIds(importedDevices.map(d => d.id));

  return { importedDevices, skippedCount, remappedIdCount };
}

/**
 * Export device list to an Excel (.xlsx) file
 */
export function exportDevicesToExcel(devices: Device[], filename = 'Devices_Inventory.xlsx') {
  const exportData = devices.map(d => ({
    'Unique ID (3-Digits)': d.id,
    'Manufacturer': d.manufacturer,
    'Model Number': d.modelNumber,
    'Function / Category': d.function,
    'Notes': d.notes || '',
    'Created At': d.createdAt ? new Date(d.createdAt).toLocaleString() : ''
  }));

  const worksheet = XLSX.utils.json_to_sheet(exportData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Devices');

  worksheet['!cols'] = [
    { wch: 18 }, // 3-digit ID
    { wch: 20 }, // Manufacturer
    { wch: 28 }, // Model
    { wch: 24 }, // Function
    { wch: 25 }, // Notes
    { wch: 20 }, // Date
  ];

  XLSX.writeFile(workbook, filename);
}

/**
 * Download sample Excel template with 3-digit sample IDs for testing
 */
export function downloadSampleExcelTemplate() {
  const sampleRows = [
    {
      'Device Code': '001',
      'Manufacturer': 'Dell Technologies',
      'Model Number': 'UltraSharp P2723DE 27"',
      'Function': 'Display Monitor',
      'Notes': 'USB-C Docking Display'
    },
    {
      'Device Code': '002',
      'Manufacturer': 'Logitech',
      'Model Number': 'MX Master 3S Wireless',
      'Function': 'Peripheral / Mouse',
      'Notes': 'Ergonomic mouse with Quiet Clicks'
    },
    {
      'Device Code': '003',
      'Manufacturer': 'Fortinet',
      'Model Number': 'FortiGate 60F',
      'Function': 'Network Security / Firewall',
      'Notes': 'Enterprise firewall with UTP license'
    }
  ];

  const worksheet = XLSX.utils.json_to_sheet(sampleRows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Sample Import');

  worksheet['!cols'] = [
    { wch: 16 },
    { wch: 20 },
    { wch: 28 },
    { wch: 24 },
    { wch: 26 },
  ];

  XLSX.writeFile(workbook, 'Sample_Devices_Import_Template.xlsx');
}
