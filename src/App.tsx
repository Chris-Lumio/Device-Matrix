import { useState, useEffect, useMemo, useCallback } from 'react';
import type { Device, FilterState, SortField, SortOrder } from './types/device';
import { 
  fetchDevicesFromApi, 
  addDeviceToApi, 
  updateDeviceInApi, 
  deleteDeviceFromApi, 
  clearAllDevicesInApi,
  importDevicesToApi,
  subscribeToLiveEvents
} from './utils/api';
import { INITIAL_SAMPLE_DEVICES } from './utils/excelHelper';
import { Header } from './components/Header';
import { StatsCards } from './components/StatsCards';
import { DeviceTable } from './components/DeviceTable';
import { AddDeviceModal } from './components/AddDeviceModal';
import { ImportExcelModal } from './components/ImportExcelModal';
import { DeviceDetailsModal } from './components/DeviceDetailsModal';
import { FilterModal } from './components/FilterModal';
import { SpotlightSearchModal } from './components/SpotlightSearchModal';
import { Filter, RotateCcw, Search } from 'lucide-react';

export function App() {
  const [devices, setDevices] = useState<Device[]>(INITIAL_SAMPLE_DEVICES);
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [isLiveConnected, setIsLiveConnected] = useState<boolean>(true);

  // Spotlight Search Modal State
  const [isSpotlightOpen, setIsSpotlightOpen] = useState<boolean>(false);

  // Filter Modal state
  const [isFilterModalOpen, setIsFilterModalOpen] = useState<boolean>(false);

  // Filters State
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    function: [],
    manufacturer: [],
    modelNumber: ''
  });

  // Sorting State
  const [sortField, setSortField] = useState<SortField>('function');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');

  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);
  const [isModalEditMode, setIsModalEditMode] = useState<boolean>(false);

  const handleSelectDevice = (dev: Device) => {
    setSelectedDevice(dev);
    setIsModalEditMode(false);
  };

  const handleEditDevice = (dev: Device) => {
    setSelectedDevice(dev);
    setIsModalEditMode(true);
  };

  // Sync devices with API
  const refreshDevicesFromSharedDb = useCallback(async () => {
    const remoteDevices = await fetchDevicesFromApi();
    if (remoteDevices && Array.isArray(remoteDevices)) {
      setDevices(remoteDevices);
      setIsLiveConnected(true);
    }
  }, []);

  // Initial load & subscribe to Live Shared Database Push Updates
  useEffect(() => {
    refreshDevicesFromSharedDb();

    const unsubscribe = subscribeToLiveEvents(() => {
      refreshDevicesFromSharedDb();
    });

    return () => {
      unsubscribe();
    };
  }, [refreshDevicesFromSharedDb]);

  // Global Keyboard Shortcut for Spotlight Search (⌘K / Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSpotlightOpen(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Apply theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  // Handle adding new device
  const handleAddDevice = async (newDevice: Device) => {
    setDevices(prev => [newDevice, ...prev]);
    const saved = await addDeviceToApi(newDevice);
    if (saved) {
      refreshDevicesFromSharedDb();
    }
  };

  // Handle importing devices from Excel
  const handleImportDevices = async (newDevices: Device[]) => {
    setDevices(prev => [...newDevices, ...prev]);
    await importDevicesToApi(newDevices);
    refreshDevicesFromSharedDb();
  };

  // Handle updating device
  const handleUpdateDevice = async (updatedDevice: Device) => {
    setDevices(prev => prev.map(d => d.id === updatedDevice.id ? updatedDevice : d));
    if (selectedDevice?.id === updatedDevice.id) {
      setSelectedDevice(updatedDevice);
    }
    await updateDeviceInApi(updatedDevice);
    refreshDevicesFromSharedDb();
  };

  // Handle deleting single device
  const handleDeleteDevice = async (deviceId: string) => {
    setDevices(prev => prev.filter(d => d.id !== deviceId));
    if (selectedDevice?.id === deviceId) {
      setSelectedDevice(null);
    }
    await deleteDeviceFromApi(deviceId);
    refreshDevicesFromSharedDb();
  };

  // Handle batch deletion
  const handleBatchDelete = async (deviceIds: string[]) => {
    setDevices(prev => prev.filter(d => !deviceIds.includes(d.id)));
    for (const id of deviceIds) {
      await deleteDeviceFromApi(id);
    }
    refreshDevicesFromSharedDb();
  };

  // Handle clear all
  const handleClearAllDevices = async () => {
    setDevices([]);
    await clearAllDevicesInApi();
    refreshDevicesFromSharedDb();
  };

  // Filter and Sort Devices
  const filteredAndSortedDevices = useMemo(() => {
    return devices.filter(device => {
      if (filters.search) {
        const query = filters.search.toLowerCase();
        const matchesSearch = 
          device.id.toLowerCase().includes(query) ||
          device.manufacturer.toLowerCase().includes(query) ||
          device.modelNumber.toLowerCase().includes(query) ||
          device.function.toLowerCase().includes(query) ||
          (device.notes && device.notes.toLowerCase().includes(query));
        
        if (!matchesSearch) return false;
      }

      if (filters.function.length > 0) {
        if (!filters.function.includes(device.function)) return false;
      }

      if (filters.manufacturer.length > 0) {
        if (!filters.manufacturer.includes(device.manufacturer)) return false;
      }

      return true;
    }).sort((a, b) => {
      let fieldA = a[sortField] || '';
      let fieldB = b[sortField] || '';

      if (sortField === 'createdAt') {
        fieldA = a.createdAt || '';
        fieldB = b.createdAt || '';
      }

      const comparison = String(fieldA).localeCompare(String(fieldB), undefined, { numeric: true, sensitivity: 'base' });
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [devices, filters, sortField, sortOrder]);

  const activeFiltersCount = 
    (filters.search ? 1 : 0) + 
    filters.function.length + 
    filters.manufacturer.length + 
    (filters.modelNumber ? 1 : 0);

  return (
    <div className="apple-app-container">
      {/* Top Header Bar */}
      <Header
        devices={devices}
        filteredDevices={filteredAndSortedDevices}
        isLiveConnected={isLiveConnected}
        onOpenAddModal={() => setIsAddModalOpen(true)}
        onOpenImportModal={() => setIsImportModalOpen(true)}
        onOpenSpotlight={() => setIsSpotlightOpen(true)}
        onClearAllDevices={handleClearAllDevices}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode(!darkMode)}
      />

      {/* Metric Dashboard Cards */}
      <StatsCards devices={devices} />

      {/* Control Bar (Filter Modal Trigger + Devices Counter + Spotlight Shortcut) */}
      <div className="apple-control-bar">
        <div className="flex items-center gap-3">
          <button 
            className="btn btn-primary-blue"
            onClick={() => setIsFilterModalOpen(true)}
          >
            <Filter size={16} />
            <span>Filter & Search Inventory</span>
            {activeFiltersCount > 0 && (
              <span className="bg-white text-blue-700 font-extrabold text-xs px-2 py-0.5 rounded-full ml-1">
                {activeFiltersCount}
              </span>
            )}
          </button>

          <button 
            className="btn btn-glass-header !bg-slate-100 !text-slate-700 !border-slate-300 hover:!bg-slate-200"
            onClick={() => setIsSpotlightOpen(true)}
          >
            <Search size={15} />
            <span>Spotlight (⌘K)</span>
          </button>

          {activeFiltersCount > 0 && (
            <button 
              className="btn btn-glass-header !bg-slate-100 !text-slate-700 !border-slate-300 hover:!bg-slate-200"
              onClick={() => setFilters({ search: '', function: [], manufacturer: [], modelNumber: '' })}
            >
              <RotateCcw size={14} />
              <span>Reset Active Filters</span>
            </button>
          )}
        </div>

        <div className="text-sm font-bold text-slate-600">
          Showing <strong className="text-slate-900 font-extrabold">{filteredAndSortedDevices.length}</strong> of {devices.length} Devices
        </div>
      </div>

      {/* Asset Matrix Items List */}
      <DeviceTable
        devices={filteredAndSortedDevices}
        sortField={sortField}
        sortOrder={sortOrder}
        onSortChange={(field, order) => {
          setSortField(field);
          setSortOrder(order);
        }}
        onSelectDevice={handleSelectDevice}
        onEditDevice={handleEditDevice}
        onDeleteDevice={handleDeleteDevice}
        onBatchDelete={handleBatchDelete}
        onOpenAddModal={() => setIsAddModalOpen(true)}
        onOpenImportModal={() => setIsImportModalOpen(true)}
      />

      {/* macOS Spotlight Search Modal */}
      <SpotlightSearchModal
        isOpen={isSpotlightOpen}
        onClose={() => setIsSpotlightOpen(false)}
        devices={devices}
        onSelectDevice={handleSelectDevice}
      />

      {/* Filter Modal Popup */}
      <FilterModal
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        devices={devices}
        filters={filters}
        onFilterChange={setFilters}
        sortField={sortField}
        sortOrder={sortOrder}
        onSortChange={(field, order) => {
          setSortField(field);
          setSortOrder(order);
        }}
        onResetFilters={() => setFilters({ search: '', function: [], manufacturer: [], modelNumber: '' })}
        filteredCount={filteredAndSortedDevices.length}
        totalCount={devices.length}
      />

      {/* Other Modals */}
      <AddDeviceModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddDevice={handleAddDevice}
        existingDevices={devices}
      />

      <ImportExcelModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImportDevices={handleImportDevices}
        existingDevices={devices}
      />

      <DeviceDetailsModal
        device={selectedDevice}
        isOpen={!!selectedDevice}
        initialIsEditing={isModalEditMode}
        onClose={() => setSelectedDevice(null)}
        onUpdateDevice={handleUpdateDevice}
        onDeleteDevice={handleDeleteDevice}
      />
    </div>
  );
}

export default App;
