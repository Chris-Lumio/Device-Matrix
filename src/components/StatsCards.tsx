import React from 'react';
import type { Device } from '../types/device';
import { 
  ShieldCheck, 
  Building, 
  Layers, 
  HardDrive
} from 'lucide-react';

interface StatsCardsProps {
  devices: Device[];
}

export const StatsCards: React.FC<StatsCardsProps> = ({ devices }) => {
  const uniqueManufacturers = new Set(devices.map(d => d.manufacturer)).size;
  const uniqueFunctions = new Set(devices.map(d => d.function)).size;

  return (
    <div className="apple-metrics-grid">
      {/* Total Registered Assets */}
      <div className="apple-stat-card">
        <div>
          <div className="stat-lbl-txt">Total Managed Devices</div>
          <div className="stat-val-txt">{devices.length}</div>
        </div>
        <div className="stat-icon-pill">
          <HardDrive size={22} />
        </div>
      </div>

      {/* Unique Manufacturers */}
      <div className="apple-stat-card">
        <div>
          <div className="stat-lbl-txt">Unique Manufacturers</div>
          <div className="stat-val-txt">{uniqueManufacturers}</div>
        </div>
        <div className="stat-icon-pill">
          <Building size={22} />
        </div>
      </div>

      {/* Device Categories / Functions */}
      <div className="apple-stat-card">
        <div>
          <div className="stat-lbl-txt">Device Categories</div>
          <div className="stat-val-txt">{uniqueFunctions}</div>
        </div>
        <div className="stat-icon-pill">
          <Layers size={22} />
        </div>
      </div>

      {/* Strict 3-Digit Unique ID Engine */}
      <div className="apple-stat-card purple-glow">
        <div>
          <div className="stat-lbl-txt">3-Digit Unique IDs</div>
          <div className="stat-val-txt purple">{devices.length}</div>
        </div>
        <div className="stat-icon-pill purple">
          <ShieldCheck size={22} />
        </div>
      </div>
    </div>
  );
};
