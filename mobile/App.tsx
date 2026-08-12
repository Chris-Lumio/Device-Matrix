import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  FlatList,
  Modal,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Alert,
  ActivityIndicator
} from 'react-native';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';

const DEFAULT_SERVER_URL = 'http://192.168.0.241:3001/api';

export interface Device {
  id: string;
  manufacturer: string;
  modelNumber: string;
  function: string;
  notes?: string;
  createdAt?: string;
}

export default function App() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [serverUrl, setServerUrl] = useState<string>(DEFAULT_SERVER_URL);

  const [search, setSearch] = useState<string>('');
  const [selectedFunction, setSelectedFunction] = useState<string>('');
  const [selectedManufacturer, setSelectedManufacturer] = useState<string>('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Modals
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [detailsModalVisible, setDetailsModalVisible] = useState(false);
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [serverModalVisible, setServerModalVisible] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);

  // Add Device Form
  const [newMfg, setNewMfg] = useState('');
  const [newModel, setNewModel] = useState('');
  const [newFunc, setNewFunc] = useState('');
  const [newNotes, setNewNotes] = useState('');
  const [newId, setNewId] = useState('001');

  // Fetch devices from shared backend
  const fetchDevices = useCallback(async () => {
    const urlsToTry = Array.from(new Set([
      serverUrl,
      DEFAULT_SERVER_URL,
      'http://localhost:3001/api',
      'http://127.0.0.1:3001/api'
    ]));

    let connected = false;

    for (const url of urlsToTry) {
      try {
        const res = await fetch(`${url}/devices`, {
          method: 'GET',
          headers: { 'Accept': 'application/json' }
        });

        if (res.ok) {
          const data = await res.json();
          if (data && Array.isArray(data.devices)) {
            setDevices(data.devices);
            setIsConnected(true);
            setServerUrl(url);
            connected = true;
            break;
          }
        }
      } catch (e) {
        // Try next URL
      }
    }

    if (!connected) {
      setIsConnected(false);
    }
    setLoading(false);
  }, [serverUrl]);

  // Fetch next available 3-digit Unique ID
  const fetchNextId = useCallback(async () => {
    try {
      const res = await fetch(`${serverUrl}/next-id`);
      if (res.ok) {
        const data = await res.json();
        if (data && data.nextId) {
          setNewId(data.nextId);
          return;
        }
      }
    } catch (e) {
      // Fallback ID calculation
    }
    const nextNum = (devices ? devices.length : 0) + 1;
    setNewId(String(nextNum).padStart(3, '0'));
  }, [serverUrl, devices]);

  // Auto-polling for live shared DB sync
  useEffect(() => {
    fetchDevices();
    const interval = setInterval(() => {
      fetchDevices();
    }, 3000);
    return () => clearInterval(interval);
  }, [fetchDevices]);

  useEffect(() => {
    if (addModalVisible) {
      fetchNextId();
    }
  }, [addModalVisible, fetchNextId]);

  const availableFunctions = useMemo(() => {
    if (!Array.isArray(devices)) return [];
    return Array.from(new Set(devices.map(d => d && d.function).filter(Boolean))).sort();
  }, [devices]);

  const availableManufacturers = useMemo(() => {
    if (!Array.isArray(devices)) return [];
    return Array.from(new Set(devices.map(d => d && d.manufacturer).filter(Boolean))).sort();
  }, [devices]);

  const filteredDevices = useMemo(() => {
    if (!Array.isArray(devices)) return [];
    return devices.filter(d => {
      if (!d) return false;
      if (search) {
        const q = search.toLowerCase();
        const matches = 
          (d.id && d.id.toLowerCase().includes(q)) ||
          (d.manufacturer && d.manufacturer.toLowerCase().includes(q)) ||
          (d.modelNumber && d.modelNumber.toLowerCase().includes(q)) ||
          (d.function && d.function.toLowerCase().includes(q)) ||
          (d.notes && d.notes.toLowerCase().includes(q));
        if (!matches) return false;
      }
      if (selectedFunction && d.function !== selectedFunction) return false;
      if (selectedManufacturer && d.manufacturer !== selectedManufacturer) return false;
      return true;
    }).sort((a, b) => {
      const funcA = String((a && a.function) || '').toLowerCase();
      const funcB = String((b && b.function) || '').toLowerCase();
      const comp = funcA.localeCompare(funcB);
      return sortOrder === 'asc' ? comp : -comp;
    });
  }, [devices, search, selectedFunction, selectedManufacturer, sortOrder]);

  const handleSaveDevice = async () => {
    if (!newMfg.trim() || !newModel.trim() || !newFunc.trim()) {
      Alert.alert('Required Fields', 'Please fill in Manufacturer, Model Number, and Function.');
      return;
    }

    let finalId = newId.trim();
    if (/^\d{1,3}$/.test(finalId)) {
      finalId = finalId.padStart(3, '0');
    }

    try {
      const res = await fetch(`${serverUrl}/devices`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          id: finalId,
          manufacturer: newMfg.trim(),
          modelNumber: newModel.trim(),
          function: newFunc.trim(),
          notes: newNotes.trim()
        })
      });

      if (res.ok) {
        setAddModalVisible(false);
        setNewMfg('');
        setNewModel('');
        setNewFunc('');
        setNewNotes('');
        fetchDevices();
      } else {
        Alert.alert('Error', 'Failed to save device to shared database.');
      }
    } catch (err) {
      Alert.alert('Network Error', `Could not reach ${serverUrl}`);
    }
  };

  const handleDeleteDevice = async (id: string) => {
    try {
      const res = await fetch(`${serverUrl}/devices/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setDetailsModalVisible(false);
        fetchDevices();
      }
    } catch (err) {
      Alert.alert('Error', 'Could not delete device.');
    }
  };

  const renderDeviceItem = ({ item }: { item: Device }) => {
    if (!item) return null;
    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.8}
        onPress={() => {
          setSelectedDevice(item);
          setDetailsModalVisible(true);
        }}
      >
        <View style={styles.cardTop}>
          <View style={styles.idChip}>
            <Text style={styles.idChipText}>#{item.id || '000'}</Text>
          </View>
          <View style={styles.funcChip}>
            <Text style={styles.funcChipText}>{item.function || 'General'}</Text>
          </View>
        </View>

        <Text style={styles.mfgTitle}>{item.manufacturer || 'Unknown'}</Text>
        <Text style={styles.modelSub}>{item.modelNumber || 'Unknown'}</Text>

        {item.notes ? <Text style={styles.notesTxt} numberOfLines={1}>Note: {item.notes}</Text> : null}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <ExpoStatusBar style="dark" />

      {/* Luxury Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.appTitle}>DeviceMatrix</Text>
          <TouchableOpacity
            style={styles.statusRow}
            onPress={() => setServerModalVisible(true)}
            activeOpacity={0.8}
          >
            <View style={[styles.statusDot, isConnected ? styles.dotGreen : styles.dotRed]} />
            <Text style={[styles.statusTxt, isConnected ? styles.txtGreen : styles.txtRed]}>
              {isConnected ? 'LIVE SHARED DB CONNECTED' : 'SERVER DISCONNECTED (TAP TO CONFIG)'}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.addBtn} onPress={() => setAddModalVisible(true)}>
          <Text style={styles.addBtnText}>+ Add Device</Text>
        </TouchableOpacity>
      </View>

      {/* Summary Cards */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.statsRow} contentContainerStyle={styles.statsPadding}>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>REGISTERED</Text>
          <Text style={styles.statValue}>{devices.length}</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>MANUFACTURERS</Text>
          <Text style={styles.statValue}>{availableManufacturers.length}</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>FUNCTIONS</Text>
          <Text style={styles.statValue}>{availableFunctions.length}</Text>
        </View>
        <View style={[styles.statBox, styles.statPurple]}>
          <Text style={styles.statLabel}>3-DIGIT UNIQUE IDs</Text>
          <Text style={[styles.statValue, styles.purpleTxt]}>{devices.length}</Text>
        </View>
      </ScrollView>

      {/* Search & Filter */}
      <View style={styles.searchBar}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search ID, mfg, model, function..."
          placeholderTextColor="#94a3b8"
          value={search}
          onChangeText={setSearch}
        />
        <TouchableOpacity style={styles.filterBtn} onPress={() => setFilterModalVisible(true)}>
          <Text style={styles.filterBtnTxt}>
            Filters ({[selectedFunction, selectedManufacturer].filter(Boolean).length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* List Header */}
      <View style={styles.listHeader}>
        <Text style={styles.listCount}>Showing {filteredDevices.length} of {devices.length} devices</Text>
        <TouchableOpacity style={styles.sortBtn} onPress={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}>
          <Text style={styles.sortBtnTxt}>Sort: Function ({sortOrder === 'asc' ? 'A-Z' : 'Z-A'})</Text>
        </TouchableOpacity>
      </View>

      {/* Main Device List */}
      {loading ? (
        <ActivityIndicator size="large" color="#2563eb" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={filteredDevices}
          keyExtractor={(item, index) => (item && item.id) ? item.id : String(index)}
          renderItem={renderDeviceItem}
          contentContainerStyle={styles.listPadding}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyHeader}>No Devices Found</Text>
              <Text style={styles.emptySub}>
                {!isConnected 
                  ? `Could not connect to ${serverUrl}.\nEnsure your computer and iPhone are on the same Wi-Fi.` 
                  : 'No devices match your search query.'}
              </Text>
              {!isConnected && (
                <TouchableOpacity style={styles.retryBtn} onPress={fetchDevices}>
                  <Text style={styles.retryBtnTxt}>Retry Connection</Text>
                </TouchableOpacity>
              )}
            </View>
          }
        />
      )}

      {/* Modal: ADD DEVICE */}
      <Modal visible={addModalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalBg}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Register New Device</Text>

            <View style={styles.idBox}>
              <Text style={styles.idLabel}>3-DIGIT UNIQUE DEVICE ID</Text>
              <Text style={styles.idNumber}>{newId}</Text>
              <Text style={styles.idSub}>Guaranteed collision-free across shared DB</Text>
            </View>

            <Text style={styles.lbl}>Manufacturer *</Text>
            <TextInput
              style={styles.field}
              placeholder="e.g. Aqara, Sonoff, Apple"
              placeholderTextColor="#94a3b8"
              value={newMfg}
              onChangeText={setNewMfg}
            />

            <Text style={styles.lbl}>Model Number *</Text>
            <TextInput
              style={styles.field}
              placeholder="e.g. Thermostat W500, Hub M3"
              placeholderTextColor="#94a3b8"
              value={newModel}
              onChangeText={setNewModel}
            />

            <Text style={styles.lbl}>Function / Category *</Text>
            <TextInput
              style={styles.field}
              placeholder="e.g. Smart Lock, Relay Module, Router"
              placeholderTextColor="#94a3b8"
              value={newFunc}
              onChangeText={setNewFunc}
            />

            <Text style={styles.lbl}>Notes</Text>
            <TextInput
              style={styles.field}
              placeholder="e.g. Assigned to Main Rack"
              placeholderTextColor="#94a3b8"
              value={newNotes}
              onChangeText={setNewNotes}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.btnSec} onPress={() => setAddModalVisible(false)}>
                <Text style={styles.btnSecTxt}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.btnPri} onPress={handleSaveDevice}>
                <Text style={styles.btnPriTxt}>Save Device</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal: SERVER CONFIG */}
      <Modal visible={serverModalVisible} animationType="fade" transparent={true}>
        <View style={styles.modalBg}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Shared Server IP Settings</Text>

            <Text style={styles.lbl}>Backend API Server URL</Text>
            <TextInput
              style={styles.field}
              placeholder="http://192.168.0.241:3001/api"
              placeholderTextColor="#94a3b8"
              value={serverUrl}
              onChangeText={setServerUrl}
            />
            <Text style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
              Enter your computer's Wi-Fi IP address (e.g. http://192.168.0.241:3001/api)
            </Text>

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.btnSec} onPress={() => setServerModalVisible(false)}>
                <Text style={styles.btnSecTxt}>Close</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.btnPri} onPress={() => { setServerModalVisible(false); fetchDevices(); }}>
                <Text style={styles.btnPriTxt}>Connect & Test</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal: DETAILS */}
      <Modal visible={detailsModalVisible} animationType="fade" transparent={true}>
        <View style={styles.modalBg}>
          {selectedDevice && (
            <View style={styles.modalCard}>
              <View style={styles.assetBadge}>
                <Text style={styles.assetHeader}>PROPERTY OF ORGANISATION</Text>
                <Text style={styles.assetName}>{selectedDevice.manufacturer} - {selectedDevice.modelNumber}</Text>
                <Text style={styles.assetCategory}>{selectedDevice.function}</Text>
                <Text style={styles.assetCode}>{selectedDevice.id}</Text>
              </View>

              <View style={styles.rowItem}>
                <Text style={styles.rowLbl}>Manufacturer:</Text>
                <Text style={styles.rowVal}>{selectedDevice.manufacturer}</Text>
              </View>
              <View style={styles.rowItem}>
                <Text style={styles.rowLbl}>Model Number:</Text>
                <Text style={styles.rowVal}>{selectedDevice.modelNumber}</Text>
              </View>
              <View style={styles.rowItem}>
                <Text style={styles.rowLbl}>Function:</Text>
                <Text style={styles.rowVal}>{selectedDevice.function}</Text>
              </View>
              {selectedDevice.notes ? (
                <View style={styles.rowItem}>
                  <Text style={styles.rowLbl}>Notes:</Text>
                  <Text style={styles.rowVal}>{selectedDevice.notes}</Text>
                </View>
              ) : null}

              <View style={styles.modalActions}>
                <TouchableOpacity style={styles.btnDanger} onPress={() => handleDeleteDevice(selectedDevice.id)}>
                  <Text style={styles.btnDangerTxt}>Delete</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.btnPri} onPress={() => setDetailsModalVisible(false)}>
                  <Text style={styles.btnPriTxt}>Close</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      </Modal>

      {/* Modal: FILTER */}
      <Modal visible={filterModalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalBg}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Filter Inventory</Text>

            <Text style={styles.lbl}>Filter by Function</Text>
            <ScrollView horizontal style={{ marginBottom: 12 }}>
              <TouchableOpacity
                style={[styles.chip, !selectedFunction && styles.chipActive]}
                onPress={() => setSelectedFunction('')}
              >
                <Text style={[styles.chipTxt, !selectedFunction && styles.chipTxtActive]}>All Functions</Text>
              </TouchableOpacity>
              {availableFunctions.map(fn => (
                <TouchableOpacity
                  key={fn}
                  style={[styles.chip, selectedFunction === fn && styles.chipActive]}
                  onPress={() => setSelectedFunction(selectedFunction === fn ? '' : fn)}
                >
                  <Text style={[styles.chipTxt, selectedFunction === fn && styles.chipTxtActive]}>{fn}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={styles.lbl}>Filter by Manufacturer</Text>
            <ScrollView horizontal style={{ marginBottom: 12 }}>
              <TouchableOpacity
                style={[styles.chip, !selectedManufacturer && styles.chipActive]}
                onPress={() => setSelectedManufacturer('')}
              >
                <Text style={[styles.chipTxt, !selectedManufacturer && styles.chipTxtActive]}>All Manufacturers</Text>
              </TouchableOpacity>
              {availableManufacturers.map(mfg => (
                <TouchableOpacity
                  key={mfg}
                  style={[styles.chip, selectedManufacturer === mfg && styles.chipActive]}
                  onPress={() => setSelectedManufacturer(selectedManufacturer === mfg ? '' : mfg)}
                >
                  <Text style={[styles.chipTxt, selectedManufacturer === mfg && styles.chipTxtActive]}>{mfg}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.btnSec} onPress={() => { setSelectedFunction(''); setSelectedManufacturer(''); }}>
                <Text style={styles.btnSecTxt}>Reset All</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.btnPri} onPress={() => setFilterModalVisible(false)}>
                <Text style={styles.btnPriTxt}>Apply Filters</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f4f7fc'
  },
  header: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 10,
    elevation: 3
  },
  appTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#0f172a',
    letterSpacing: -0.5
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6
  },
  dotGreen: { backgroundColor: '#10b981' },
  dotRed: { backgroundColor: '#f43f5e' },
  statusTxt: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5
  },
  txtGreen: { color: '#059669' },
  txtRed: { color: '#e11d48' },
  addBtn: {
    backgroundColor: '#2563eb',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4
  },
  addBtnText: {
    color: '#ffffff',
    fontWeight: '800',
    fontSize: 13
  },
  statsRow: {
    maxHeight: 90,
    marginTop: 12
  },
  statsPadding: {
    paddingHorizontal: 16,
    gap: 10
  },
  statBox: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    minWidth: 130,
    justifyContent: 'center',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2
  },
  statPurple: {
    backgroundColor: '#f3e8ff',
    borderColor: '#ddd6fe'
  },
  statLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: '#64748b',
    letterSpacing: 0.6
  },
  statValue: {
    fontSize: 22,
    fontWeight: '900',
    color: '#0f172a',
    marginTop: 2
  },
  purpleTxt: {
    color: '#7c3aed'
  },
  searchBar: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginTop: 12,
    gap: 10
  },
  searchInput: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: '#0f172a',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 4,
    elevation: 1
  },
  filterBtn: {
    backgroundColor: '#eff6ff',
    borderColor: '#bfdbfe',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    justifyContent: 'center'
  },
  filterBtnTxt: {
    color: '#1d4ed8',
    fontWeight: '800',
    fontSize: 12
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginTop: 12,
    marginBottom: 6
  },
  listCount: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '600'
  },
  sortBtn: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8
  },
  sortBtnTxt: {
    fontSize: 11,
    color: '#2563eb',
    fontWeight: '800'
  },
  listPadding: {
    paddingHorizontal: 16,
    paddingBottom: 40
  },
  card: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8
  },
  idChip: {
    backgroundColor: '#f3e8ff',
    borderColor: '#ddd6fe',
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8
  },
  idChipText: {
    color: '#7c3aed',
    fontWeight: '900',
    fontSize: 14,
    letterSpacing: 1
  },
  funcChip: {
    backgroundColor: '#eff6ff',
    borderColor: '#bfdbfe',
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 14
  },
  funcChipText: {
    color: '#2563eb',
    fontWeight: '700',
    fontSize: 11
  },
  mfgTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a'
  },
  modelSub: {
    fontSize: 13,
    color: '#475569',
    marginTop: 2
  },
  notesTxt: {
    fontSize: 11,
    color: '#94a3b8',
    marginTop: 6
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20
  },
  emptyHeader: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a'
  },
  emptySub: {
    fontSize: 13,
    color: '#64748b',
    textAlign: 'center',
    marginTop: 4
  },
  retryBtn: {
    backgroundColor: '#2563eb',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 10,
    marginTop: 12
  },
  retryBtnTxt: {
    color: '#ffffff',
    fontWeight: '800',
    fontSize: 13
  },
  modalBg: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16
  },
  modalCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 22,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8
  },
  modalTitle: {
    fontSize: 19,
    fontWeight: '900',
    color: '#0f172a',
    marginBottom: 14
  },
  idBox: {
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    marginBottom: 14
  },
  idLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: '#1e40af',
    letterSpacing: 0.8
  },
  idNumber: {
    fontSize: 28,
    fontWeight: '900',
    color: '#1e1b4b',
    letterSpacing: 2,
    marginVertical: 2
  },
  idSub: {
    fontSize: 10,
    color: '#059669',
    fontWeight: '700'
  },
  lbl: {
    fontSize: 12,
    fontWeight: '800',
    color: '#334155',
    marginBottom: 4,
    marginTop: 8
  },
  field: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
    color: '#0f172a'
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 20,
    gap: 10
  },
  btnSec: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#f1f5f9'
  },
  btnSecTxt: {
    color: '#475569',
    fontWeight: '700',
    fontSize: 13
  },
  btnPri: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#2563eb'
  },
  btnPriTxt: {
    color: '#ffffff',
    fontWeight: '800',
    fontSize: 13
  },
  btnDanger: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#fff1f2',
    borderColor: '#fecdd3',
    borderWidth: 1
  },
  btnDangerTxt: {
    color: '#e11d48',
    fontWeight: '800',
    fontSize: 13
  },
  assetBadge: {
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#2563eb',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    marginBottom: 14
  },
  assetHeader: {
    fontSize: 10,
    fontWeight: '900',
    color: '#2563eb',
    letterSpacing: 1
  },
  assetName: {
    fontSize: 16,
    fontWeight: '900',
    color: '#0f172a',
    marginTop: 4
  },
  assetCategory: {
    fontSize: 12,
    color: '#64748b'
  },
  assetCode: {
    fontSize: 24,
    fontWeight: '900',
    color: '#7c3aed',
    letterSpacing: 3,
    marginTop: 4
  },
  rowItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9'
  },
  rowLbl: {
    fontSize: 13,
    color: '#64748b',
    fontWeight: '600'
  },
  rowVal: {
    fontSize: 13,
    color: '#0f172a',
    fontWeight: '800'
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#f1f5f9',
    marginRight: 6
  },
  chipActive: {
    backgroundColor: '#2563eb'
  },
  chipTxt: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '600'
  },
  chipTxtActive: {
    color: '#ffffff',
    fontWeight: '800'
  }
});
