import React, { useState } from 'react';
import type { Device, SortField, SortOrder } from '../types/device';
import { 
  Eye, 
  Edit,
  Trash2, 
  ArrowUpDown, 
  Download,
  AlertCircle,
  ShieldCheck,
  Tag
} from 'lucide-react';
import { exportDevicesToExcel } from '../utils/excelHelper';

interface DeviceTableProps {
  devices: Device[];
  sortField: SortField;
  sortOrder: SortOrder;
  onSortChange: (field: SortField, order: SortOrder) => void;
  onSelectDevice: (device: Device) => void;
  onEditDevice?: (device: Device) => void;
  onDeleteDevice: (deviceId: string) => void;
  onBatchDelete: (deviceIds: string[]) => void;
  onOpenAddModal: () => void;
  onOpenImportModal: () => void;
}

export const DeviceTable: React.FC<DeviceTableProps> = ({
  devices,
  sortField,
  sortOrder,
  onSortChange,
  onSelectDevice,
  onEditDevice,
  onDeleteDevice,
  onBatchDelete,
  onOpenAddModal,
  onOpenImportModal,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const handleCopyId = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSelectAll = () => {
    if (selectedIds.length === devices.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(devices.map(d => d.id));
    }
  };

  const handleToggleSelect = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const isAllSelected = devices.length > 0 && selectedIds.length === devices.length;

  const handleBatchDeleteClick = () => {
    if (window.confirm(`Are you sure you want to delete ${selectedIds.length} selected devices?`)) {
      onBatchDelete(selectedIds);
      setSelectedIds([]);
    }
  };

  const handleBatchExportClick = () => {
    const selectedDevices = devices.filter(d => selectedIds.includes(d.id));
    exportDevicesToExcel(selectedDevices, `Exported_Assets_${selectedIds.length}.xlsx`);
  };

  const getBrandBadgeStyle = (mfg: string) => {
    if (!mfg) return { initials: 'DV', style: { background: '#f1f5f9', color: '#475569', borderColor: '#cbd5e1' } };
    const name = mfg.toUpperCase();
    if (name.includes('AQARA')) return { initials: 'AQ', style: { background: '#f3e8ff', color: '#6d28d9', borderColor: '#ddd6fe' } };
    if (name.includes('SONOFF')) return { initials: 'SO', style: { background: '#eff6ff', color: '#1d4ed8', borderColor: '#bfdbfe' } };
    if (name.includes('TP-LINK') || name.includes('TPLINK')) return { initials: 'TP', style: { background: '#ecfeff', color: '#0891b2', borderColor: '#a5f3fc' } };
    if (name.includes('HIKVISION')) return { initials: 'HK', style: { background: '#ecfdf5', color: '#059669', borderColor: '#a7f3d0' } };
    if (name.includes('SHELLY')) return { initials: 'SH', style: { background: '#fffbeb', color: '#b45309', borderColor: '#fde68a' } };
    if (name.includes('ONKYO')) return { initials: 'ON', style: { background: '#eef2ff', color: '#4338ca', borderColor: '#c7d2fe' } };
    if (name.includes('APPLE')) return { initials: 'AP', style: { background: '#0f172a', color: '#ffffff', borderColor: '#0f172a' } };
    if (name.includes('RASPBERRY')) return { initials: 'RPI', style: { background: '#fff1f2', color: '#be123c', borderColor: '#fecdd3' } };
    
    const words = mfg.split(' ');
    const initials = words.length >= 2 ? (words[0][0] + words[1][0]) : mfg.substring(0, 2);
    return { initials: initials.toUpperCase(), style: { background: '#eff6ff', color: '#1d4ed8', borderColor: '#bfdbfe' } };
  };

  const getCategoryPillStyle = (func: string) => {
    const f = (func || '').toLowerCase();
    if (f.includes('light') || f.includes('bulb')) return { background: '#fffbeb', color: '#b45309', borderColor: '#fde68a' };
    if (f.includes('sensor') || f.includes('climate') || f.includes('temp') || f.includes('smoke')) return { background: '#f3e8ff', color: '#6d28d9', borderColor: '#ddd6fe' };
    if (f.includes('router') || f.includes('switch') || f.includes('network') || f.includes('ap')) return { background: '#ecfeff', color: '#0891b2', borderColor: '#a5f3fc' };
    if (f.includes('camera') || f.includes('security') || f.includes('lock') || f.includes('intercom') || f.includes('door')) return { background: '#ecfdf5', color: '#059669', borderColor: '#a7f3d0' };
    if (f.includes('media') || f.includes('av') || f.includes('receiver') || f.includes('display')) return { background: '#eef2ff', color: '#4338ca', borderColor: '#c7d2fe' };
    return { background: '#f1f5f9', color: '#475569', borderColor: '#cbd5e1' };
  };

  // Split devices 50/50 into 2 Side-by-Side Lists
  const leftList = devices.filter((_, index) => index % 2 === 0);
  const rightList = devices.filter((_, index) => index % 2 !== 0);

  const renderAssetCardRow = (device: Device) => {
    const isSelected = selectedIds.includes(device.id);
    const isCopied = copiedId === device.id;
    const brand = getBrandBadgeStyle(device.manufacturer);
    const categoryStyle = getCategoryPillStyle(device.function);

    return (
      <div
        key={device.id}
        onClick={() => onSelectDevice(device)}
        className={`asset-card-row ${isSelected ? 'selected' : ''}`}
      >
        {/* Left Content: Checkbox, Brand Avatar, Title */}
        <div className="asset-left-content">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={(e) => handleToggleSelect(device.id, e as any)}
            onClick={(e) => e.stopPropagation()}
            className="custom-checkbox"
          />

          {/* Brand Avatar Badge */}
          <div className="brand-avatar" style={brand.style}>
            {brand.initials}
          </div>

          {/* Model & Manufacturer Details */}
          <div className="asset-details-box">
            <h3 className="asset-model-title">{device.modelNumber}</h3>
            <div className="asset-meta-sub">
              <span className="asset-mfg-bold">{device.manufacturer}</span>
              <span>•</span>
              <span>Added {device.createdAt ? new Date(device.createdAt).toLocaleDateString() : 'Recently'}</span>
            </div>
          </div>
        </div>

        {/* Right Content: Category Pill, Unique ID Copy Pill, Action Buttons */}
        <div className="asset-right-actions" onClick={(e) => e.stopPropagation()}>
          {/* Category Tag Pill */}
          <span className="category-tag-pill" style={categoryStyle}>
            <Tag size={11} style={{ opacity: 0.7 }} />
            {device.function}
          </span>

          {/* 3-Digit Unique ID Pill */}
          <button
            onClick={(e) => handleCopyId(device.id, e)}
            className={`unique-id-copy-pill ${isCopied ? 'copied' : ''}`}
            title="Click to copy 3-digit Unique ID"
          >
            <ShieldCheck size={13} />
            <span>#{device.id}</span>
            <span style={{ fontSize: '0.62rem', textTransform: 'uppercase', paddingLeft: '3px', borderLeft: '1px solid rgba(0,0,0,0.1)' }}>
              {isCopied ? 'Copied!' : 'Copy'}
            </span>
          </button>

          {/* Action Buttons */}
          <button
            onClick={() => onSelectDevice(device)}
            className="btn-action-view"
            title="View Details & Asset Tag"
          >
            <Eye size={13} />
            <span>View Tag</span>
          </button>

          <button
            onClick={() => onEditDevice ? onEditDevice(device) : onSelectDevice(device)}
            className="btn-action-edit"
            title="Edit Device Data"
          >
            <Edit size={13} />
            <span>Edit</span>
          </button>

          <button
            onClick={() => {
              if (window.confirm(`Delete device ${device.id}?`)) {
                onDeleteDevice(device.id);
              }
            }}
            className="btn-action-delete"
            title="Delete Device"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', width: '100%' }}>
      {/* Refined Sort By Toolbar */}
      <div className="asset-list-toolbar">
        <div className="toolbar-left">
          <label className="select-all-label">
            <input
              type="checkbox"
              checked={isAllSelected}
              onChange={handleSelectAll}
              className="custom-checkbox"
            />
            <span>Select All ({devices.length})</span>
          </label>

          {selectedIds.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingLeft: '12px', borderLeft: '1px solid var(--border-subtle)' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 800, background: 'var(--blue-light)', color: 'var(--blue-primary)', padding: '3px 10px', borderRadius: '999px', border: '1px solid var(--blue-border)' }}>
                {selectedIds.length} Selected
              </span>
              <button className="btn btn-glass-header !bg-slate-100 !text-slate-700 !border-slate-300 !py-1 !px-2.5 !text-xs" onClick={handleBatchExportClick}>
                <Download size={13} />
                <span>Export ({selectedIds.length})</span>
              </button>
              <button className="btn btn-danger-outline !py-1 !px-2.5 !text-xs" onClick={handleBatchDeleteClick}>
                <Trash2 size={13} />
                <span>Delete ({selectedIds.length})</span>
              </button>
            </div>
          )}
        </div>

        {/* Apple Segmented Control Tab Bar */}
        <div className="segmented-control-group">
          <span className="segmented-control-lbl">Sort By:</span>
          <div className="segmented-tab-container">
            <button 
              className={`segmented-tab-btn ${sortField === 'function' ? 'active' : ''}`}
              onClick={() => onSortChange('function', sortOrder === 'asc' ? 'desc' : 'asc')}
            >
              <span>Category</span>
              <ArrowUpDown size={11} />
            </button>
            <button 
              className={`segmented-tab-btn ${sortField === 'manufacturer' ? 'active' : ''}`}
              onClick={() => onSortChange('manufacturer', sortOrder === 'asc' ? 'desc' : 'asc')}
            >
              <span>Manufacturer</span>
              <ArrowUpDown size={11} />
            </button>
            <button 
              className={`segmented-tab-btn ${sortField === 'id' ? 'active' : ''}`}
              onClick={() => onSortChange('id', sortOrder === 'asc' ? 'desc' : 'asc')}
            >
              <span>Unique ID</span>
              <ArrowUpDown size={11} />
            </button>
          </div>
        </div>
      </div>

      {/* 2 SIDE-BY-SIDE ASSET LISTS GRID */}
      {devices.length > 0 ? (
        <div className="dual-lists-grid">
          {/* Column 1 (Left Side List) */}
          <div className="list-column-panel">
            {leftList.map(renderAssetCardRow)}
          </div>

          {/* Column 2 (Right Side List) */}
          <div className="list-column-panel">
            {rightList.map(renderAssetCardRow)}
          </div>
        </div>
      ) : (
        /* Empty State */
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', padding: '60px 20px', textAlign: 'center' }}>
          <AlertCircle size={48} style={{ color: 'var(--text-light)', margin: '0 auto 12px' }} />
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-title)' }}>No Assets Found</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
            No registered devices match your search or filter criteria.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
            <button className="btn btn-primary-blue" onClick={onOpenAddModal}>
              + Add New Device
            </button>
            <button className="btn btn-glass-header !bg-slate-100 !text-slate-700 !border-slate-300" onClick={onOpenImportModal}>
              Import Excel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
