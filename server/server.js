const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

// Ultra-permissive CORS for React Native, Mobile Devices, and Web Browsers
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', '*');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});
app.use(cors({ origin: '*', methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'] }));
app.use(express.json());

const DATA_DIR = path.join(__dirname, 'data');
const DEVICES_FILE = path.join(DATA_DIR, 'devices.json');
const HISTORICAL_IDS_FILE = path.join(DATA_DIR, 'registered_ids.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initial dataset of 40 smart devices
const DEFAULT_DEVICES = [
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

function loadDevices() {
  if (!fs.existsSync(DEVICES_FILE)) {
    saveDevices(DEFAULT_DEVICES);
    return DEFAULT_DEVICES;
  }
  try {
    const raw = fs.readFileSync(DEVICES_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (e) {
    return DEFAULT_DEVICES;
  }
}

function saveDevices(devices) {
  fs.writeFileSync(DEVICES_FILE, JSON.stringify(devices, null, 2), 'utf8');
  registerHistoricalIds(devices.map(d => d.id));
}

function loadHistoricalIds() {
  if (!fs.existsSync(HISTORICAL_IDS_FILE)) {
    const initialIds = DEFAULT_DEVICES.map(d => d.id);
    fs.writeFileSync(HISTORICAL_IDS_FILE, JSON.stringify(initialIds, null, 2), 'utf8');
    return new Set(initialIds);
  }
  try {
    const raw = fs.readFileSync(HISTORICAL_IDS_FILE, 'utf8');
    return new Set(JSON.parse(raw));
  } catch (e) {
    return new Set();
  }
}

function registerHistoricalIds(ids) {
  const currentSet = loadHistoricalIds();
  ids.forEach(id => {
    if (id && id.trim()) {
      currentSet.add(id.trim());
    }
  });
  fs.writeFileSync(HISTORICAL_IDS_FILE, JSON.stringify(Array.from(currentSet), null, 2), 'utf8');
}

function generateUnique3DigitId(devices) {
  const activeIds = new Set(devices.map(d => d.id));
  const historical = loadHistoricalIds();
  const used = new Set([...Array.from(activeIds), ...Array.from(historical)]);

  let num = 1;
  let candidate = String(num).padStart(3, '0');
  while (used.has(candidate)) {
    num++;
    candidate = String(num).padStart(3, '0');
  }
  return candidate;
}

let sseClients = [];

function broadcast(eventType, data) {
  const message = `event: ${eventType}\ndata: ${JSON.stringify(data)}\n\n`;
  sseClients.forEach(client => client.res.write(message));
}

app.get('/api/events', (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
    'Access-Control-Allow-Origin': '*'
  });

  res.write(`event: connected\ndata: ${JSON.stringify({ message: 'Live Shared DB Connected' })}\n\n`);

  const clientId = Date.now();
  const newClient = { id: clientId, res };
  sseClients.push(newClient);

  req.on('close', () => {
    sseClients = sseClients.filter(c => c.id !== clientId);
  });
});

app.get('/api/devices', (req, res) => {
  const devices = loadDevices();
  res.json({ success: true, count: devices.length, devices });
});

app.get('/api/next-id', (req, res) => {
  const devices = loadDevices();
  const nextId = generateUnique3DigitId(devices);
  res.json({ success: true, nextId });
});

app.post('/api/devices', (req, res) => {
  const devices = loadDevices();
  const { manufacturer, modelNumber, function: func, notes, id } = req.body;

  let finalId = id ? String(id).trim() : '';
  if (finalId && /^\d{1,3}$/.test(finalId)) {
    finalId = finalId.padStart(3, '0');
  }

  const activeSet = new Set(devices.map(d => d.id));
  const historicalSet = loadHistoricalIds();
  const allUsed = new Set([...Array.from(activeSet), ...Array.from(historicalSet)]);

  if (!finalId || allUsed.has(finalId)) {
    finalId = generateUnique3DigitId(devices);
  }

  const newDevice = {
    id: finalId,
    manufacturer: manufacturer || 'Unknown Manufacturer',
    modelNumber: modelNumber || 'Unknown Model',
    function: func || 'General Device',
    notes: notes || '',
    createdAt: new Date().toISOString(),
    source: req.body.source || 'api'
  };

  const updatedDevices = [newDevice, ...devices];
  saveDevices(updatedDevices);

  broadcast('device_added', { device: newDevice, totalCount: updatedDevices.length });
  res.status(201).json({ success: true, device: newDevice });
});

app.put('/api/devices/:id', (req, res) => {
  const { id } = req.params;
  let devices = loadDevices();
  const index = devices.findIndex(d => d.id === id);

  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Device not found' });
  }

  const updatedDevice = {
    ...devices[index],
    ...req.body,
    id: devices[index].id,
    updatedAt: new Date().toISOString()
  };

  devices[index] = updatedDevice;
  saveDevices(devices);

  broadcast('device_updated', { device: updatedDevice });
  res.json({ success: true, device: updatedDevice });
});

app.delete('/api/devices/:id', (req, res) => {
  const { id } = req.params;
  let devices = loadDevices();
  const filtered = devices.filter(d => d.id !== id);

  saveDevices(filtered);
  broadcast('device_deleted', { id, totalCount: filtered.length });
  res.json({ success: true, message: `Device ${id} deleted` });
});

app.delete('/api/devices', (req, res) => {
  saveDevices([]);
  broadcast('inventory_cleared', { totalCount: 0 });
  res.json({ success: true, message: 'All devices cleared' });
});

app.post('/api/devices/import', (req, res) => {
  const { devices: importedList } = req.body;
  if (!Array.isArray(importedList)) {
    return res.status(400).json({ success: false, message: 'Invalid device array' });
  }

  const currentDevices = loadDevices();
  const batchProcessed = [...currentDevices];
  const addedList = [];

  for (const item of importedList) {
    let rawId = String(item.id || '').trim();
    if (rawId && /^\d{1,3}$/.test(rawId)) {
      rawId = rawId.padStart(3, '0');
    }

    const activeSet = new Set(batchProcessed.map(d => d.id));
    const historicalSet = loadHistoricalIds();
    const allUsed = new Set([...Array.from(activeSet), ...Array.from(historicalSet)]);

    if (!rawId || allUsed.has(rawId)) {
      rawId = generateUnique3DigitId(batchProcessed);
    }

    const newDev = {
      id: rawId,
      manufacturer: item.manufacturer || 'Unknown Manufacturer',
      modelNumber: item.modelNumber || 'Unknown Model',
      function: item.function || 'General Device',
      notes: item.notes || '',
      createdAt: new Date().toISOString(),
      source: 'excel_import'
    };

    addedList.push(newDev);
    batchProcessed.push(newDev);
  }

  saveDevices(batchProcessed);
  broadcast('bulk_imported', { addedCount: addedList.length, totalCount: batchProcessed.length });
  res.json({ success: true, importedCount: addedList.length, totalCount: batchProcessed.length });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Shared Live Database Server listening on ALL interfaces on http://0.0.0.0:${PORT}`);
});
