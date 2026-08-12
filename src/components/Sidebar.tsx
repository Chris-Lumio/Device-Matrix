import React from 'react';
import { 
  Cpu, 
  HardDrive, 
  Layers, 
  Building, 
  ShieldCheck, 
  Plus, 
  Sun, 
  Moon, 
  Upload, 
  FileSpreadsheet
} from 'lucide-react';
import type { Device } from '../types/device';
import { exportDevicesToExcel } from '../utils/excelHelper';

interface SidebarProps {
  devices: Device[];
  activeCategory: string;
  onSelectCategory: (category: string) => void;
  onOpenAddModal: () => void;
  onOpenImportModal: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  devices,
  activeCategory,
  onSelectCategory,
  onOpenAddModal,
  onOpenImportModal,
  darkMode,
  onToggleDarkMode,
}) => {
  const categories = Array.from(new Set(devices.map(d => d.function))).sort();
  const manufacturers = Array.from(new Set(devices.map(d => d.manufacturer))).sort();

  return (
    <aside className="sidebar">
      <div>
        {/* Brand Logo Header */}
        <div className="sidebar-logo">
          <div className="logo-icon">
            <Cpu size={24} />
          </div>
          <div>
            <div className="logo-text">
              DeviceMatrix <span className="logo-tag">OS</span>
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              Next-Gen Inventory Engine
            </div>
          </div>
        </div>

        {/* Primary Navigation */}
        <div className="nav-section">
          <div className="nav-section-title">Navigation Workspace</div>
          <div 
            className={`nav-item ${activeCategory === 'ALL' ? 'active' : ''}`}
            onClick={() => onSelectCategory('ALL')}
          >
            <div className="nav-left">
              <HardDrive size={16} />
              <span>All Registered Devices</span>
            </div>
            <span className="nav-badge">{devices.length}</span>
          </div>

          <div 
            className={`nav-item ${activeCategory === 'UNIQUE_IDS' ? 'active' : ''}`}
            onClick={() => onSelectCategory('UNIQUE_IDS')}
          >
            <div className="nav-left">
              <ShieldCheck size={16} />
              <span>3-Digit ID Vault</span>
            </div>
            <span className="nav-badge">{devices.length}</span>
          </div>
        </div>

        {/* Categories / Functions Navigation */}
        <div className="nav-section">
          <div className="nav-section-title">Smart Categories ({categories.length})</div>
          {categories.slice(0, 6).map((cat) => {
            const count = devices.filter(d => d.function === cat).length;
            const isSelected = activeCategory === cat;
            return (
              <div
                key={cat}
                className={`nav-item ${isSelected ? 'active' : ''}`}
                onClick={() => onSelectCategory(cat)}
              >
                <div className="nav-left">
                  <Layers size={14} />
                  <span style={{ fontSize: '0.8rem' }}>{cat}</span>
                </div>
                <span className="nav-badge">{count}</span>
              </div>
            );
          })}
        </div>

        {/* Manufacturers */}
        <div className="nav-section">
          <div className="nav-section-title">Manufacturers ({manufacturers.length})</div>
          {manufacturers.slice(0, 4).map((mfg) => {
            const count = devices.filter(d => d.manufacturer === mfg).length;
            return (
              <div
                key={mfg}
                className="nav-item"
                onClick={() => onSelectCategory(`mfg:${mfg}`)}
              >
                <div className="nav-left">
                  <Building size={14} />
                  <span style={{ fontSize: '0.8rem' }}>{mfg}</span>
                </div>
                <span className="nav-badge">{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Sidebar Quick Actions & Controls */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', paddingTop: '16px', borderTop: '1px solid var(--border-glass)' }}>
        <button className="btn-prime w-full" onClick={onOpenAddModal}>
          <Plus size={16} />
          <span>+ Add Device</span>
        </button>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn-glass flex-1" onClick={onOpenImportModal} title="Import Excel file">
            <Upload size={14} />
            <span>Import</span>
          </button>
          <button className="btn-glass flex-1" onClick={() => exportDevicesToExcel(devices)} title="Export Excel">
            <FileSpreadsheet size={14} />
            <span>Export</span>
          </button>
          <button className="btn-glass" onClick={onToggleDarkMode} title="Toggle Theme">
            {darkMode ? <Sun size={14} /> : <Moon size={14} />}
          </button>
        </div>
      </div>
    </aside>
  );
};
