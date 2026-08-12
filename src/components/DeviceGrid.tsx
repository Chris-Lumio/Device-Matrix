import React, { useState } from 'react';
import type { Device } from '../types/device';
import { Copy, Check, Eye, Edit, Trash2, Tag } from 'lucide-react';

interface DeviceGridProps {
  devices: Device[];
  onSelectDevice: (device: Device) => void;
  onEditDevice?: (device: Device) => void;
  onDeleteDevice: (id: string) => void;
}

export const DeviceGrid: React.FC<DeviceGridProps> = ({
  devices,
  onSelectDevice,
  onEditDevice,
  onDeleteDevice,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="device-grid-view">
      {devices.map((device) => (
        <div 
          key={device.id} 
          className="grid-card"
          onClick={() => onSelectDevice(device)}
        >
          <div className="grid-card-header">
            <div className="grid-id-pill font-mono">
              #{device.id}
            </div>
            <span className="grid-func-tag">
              <Tag size={11} className="inline mr-1" />
              {device.function}
            </span>
          </div>

          <div>
            <div className="grid-mfg">{device.manufacturer}</div>
            <h3 className="grid-model">{device.modelNumber}</h3>
          </div>

          <div className="grid-card-footer">
            <button 
              className="btn-glass !py-1 !px-2.5 !text-xs" 
              onClick={(e) => handleCopy(device.id, e)}
            >
              {copiedId === device.id ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
              <span>{copiedId === device.id ? 'Copied' : 'Copy ID'}</span>
            </button>

            <div style={{ display: 'flex', gap: '6px' }}>
              <button 
                className="btn-glass !p-1.5"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectDevice(device);
                }}
                title="View Details & Asset Tag"
              >
                <Eye size={14} />
              </button>
              <button 
                className="btn-glass !p-1.5 !text-blue-500 hover:!bg-blue-50"
                onClick={(e) => {
                  e.stopPropagation();
                  onEditDevice ? onEditDevice(device) : onSelectDevice(device);
                }}
                title="Edit Device Data"
              >
                <Edit size={14} />
              </button>
              <button 
                className="btn-glass !p-1.5 !text-rose-400"
                onClick={(e) => {
                  e.stopPropagation();
                  if (window.confirm(`Delete device ${device.id}?`)) {
                    onDeleteDevice(device.id);
                  }
                }}
                title="Delete Device"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
