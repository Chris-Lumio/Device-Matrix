import React from 'react';
import { 
  Cpu, 
  Plus, 
  Download, 
  Upload, 
  FileSpreadsheet, 
  Sun, 
  Moon, 
  Trash2,
  Search
} from 'lucide-react';
import { downloadSampleExcelTemplate, exportDevicesToExcel } from '../utils/excelHelper';
import type { Device } from '../types/device';

interface HeaderProps {
  devices: Device[];
  filteredDevices: Device[];
  isLiveConnected: boolean;
  onOpenAddModal: () => void;
  onOpenImportModal: () => void;
  onOpenSpotlight: () => void;
  onClearAllDevices: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  devices,
  filteredDevices,
  isLiveConnected,
  onOpenAddModal,
  onOpenImportModal,
  onOpenSpotlight,
  onClearAllDevices,
  darkMode,
  onToggleDarkMode,
}) => {
  return (
    <header className="apple-header">
      {/* Brand Identity */}
      <div className="brand-section">
        <div className="brand-logo-box">
          <Cpu size={24} />
        </div>
        <div>
          <h1 className="brand-title-txt">
            DeviceMatrix <span className="brand-v-tag">Enterprise</span>
          </h1>
          <p className="brand-sub-txt">
            Live Inventory Management & 3-Digit Unique ID Engine
          </p>
        </div>
      </div>

      {/* Action Toolbar */}
      <div className="header-action-group">
        {/* Live Shared Server Indicator */}
        <div className="live-status-pill" title="Live Backend Database Real-Time Sync Active">
          <div className="pulse-dot-green" />
          <span>{isLiveConnected ? 'SHARED DB LIVE' : 'OFFLINE MODE'}</span>
        </div>

        {/* macOS Spotlight Search Trigger Button */}
        <button 
          onClick={onOpenSpotlight} 
          className="btn btn-glass-header !bg-blue-600/20 !border-blue-400/40 !text-white hover:!bg-blue-600/30" 
          title="Open macOS Spotlight Search (⌘K / Ctrl+K)"
        >
          <Search size={15} />
          <span>Spotlight Search</span>
          <span style={{ fontSize: '0.65rem', background: 'rgba(255,255,255,0.2)', padding: '1px 6px', borderRadius: '4px', fontFamily: 'var(--font-mono)' }}>
            ⌘K
          </span>
        </button>

        <button 
          onClick={onToggleDarkMode} 
          className="btn btn-glass-header" 
          title={darkMode ? 'Light Theme' : 'Dark Theme'}
        >
          {darkMode ? <Sun size={15} /> : <Moon size={15} />}
        </button>

        <button 
          onClick={downloadSampleExcelTemplate} 
          className="btn btn-glass-header"
          title="Download Sample Excel Import File"
        >
          <Download size={15} />
          <span className="hidden sm:inline">Sample Excel</span>
        </button>

        <button 
          onClick={onOpenImportModal} 
          className="btn btn-glass-header"
        >
          <Upload size={15} />
          <span>Import Excel</span>
        </button>

        <button 
          onClick={() => exportDevicesToExcel(filteredDevices.length > 0 ? filteredDevices : devices)} 
          className="btn btn-glass-header"
          title="Export Inventory to Excel File"
        >
          <FileSpreadsheet size={15} />
          <span>Export XLSX</span>
        </button>

        {devices.length > 0 && (
          <button 
            onClick={() => {
              if (window.confirm('Are you sure you want to clear all devices from inventory?')) {
                onClearAllDevices();
              }
            }} 
            className="btn btn-danger-outline"
            title="Clear all records"
          >
            <Trash2 size={15} />
          </button>
        )}

        <button 
          onClick={onOpenAddModal} 
          className="btn btn-primary-blue"
        >
          <Plus size={16} />
          <span>+ Add Device</span>
        </button>
      </div>
    </header>
  );
};
