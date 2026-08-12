import React, { useState, useEffect } from 'react';
import type { Device } from '../types/device';
import { generateUniqueDeviceId, isIdUnique, formatThreeDigitId } from '../utils/idGenerator';
import { X, ShieldCheck, RefreshCw, AlertTriangle, PlusCircle } from 'lucide-react';

interface AddDeviceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddDevice: (device: Device) => void;
  existingDevices: Device[];
}

export const AddDeviceModal: React.FC<AddDeviceModalProps> = ({
  isOpen,
  onClose,
  onAddDevice,
  existingDevices,
}) => {
  const [manufacturer, setManufacturer] = useState('');
  const [modelNumber, setModelNumber] = useState('');
  const [functionCategory, setFunctionCategory] = useState('');
  const [customId, setCustomId] = useState('');
  const [isManualId, setIsManualId] = useState(false);
  const [notes, setNotes] = useState('');

  const [idError, setIdError] = useState<string | null>(null);

  const presetFunctions = [
    'Smart Lighting', 'Relay Module', 'Climate Sensor', 'Safety Sensor',
    'Security Camera', 'Smart Lock', 'Media & AV', 'Router / Switch'
  ];

  useEffect(() => {
    if (!isManualId) {
      const generated = generateUniqueDeviceId(manufacturer, modelNumber, existingDevices);
      setCustomId(generated);
      setIdError(null);
    }
  }, [manufacturer, modelNumber, existingDevices, isManualId]);

  useEffect(() => {
    if (customId) {
      let formattedId = customId.trim();
      if (/^\d{1,3}$/.test(formattedId)) {
        formattedId = formatThreeDigitId(parseInt(formattedId, 10));
      }

      if (!/^\d{3}$/.test(formattedId)) {
        setIdError('Unique ID must be exactly 3 digits (e.g. 001, 002, 042, 999).');
        return;
      }

      const unique = isIdUnique(formattedId, existingDevices);
      if (!unique) {
        setIdError(`Unique ID "${formattedId}" is already registered or in use! Must be unique.`);
      } else {
        setIdError(null);
      }
    } else {
      setIdError('Unique ID cannot be empty.');
    }
  }, [customId, existingDevices]);

  if (!isOpen) return null;

  const handleRegenerateId = () => {
    setIsManualId(false);
    const generated = generateUniqueDeviceId(manufacturer, modelNumber, existingDevices);
    setCustomId(generated);
    setIdError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manufacturer.trim() || !modelNumber.trim() || !functionCategory.trim()) {
      alert('Please fill in Manufacturer, Model Number, and Function.');
      return;
    }

    let finalId = customId.trim();
    if (/^\d{1,3}$/.test(finalId)) {
      finalId = formatThreeDigitId(parseInt(finalId, 10));
    }

    if (idError || !finalId || !/^\d{3}$/.test(finalId)) {
      alert('Cannot save: Unique ID must be a unique 3-digit number (e.g. 001).');
      return;
    }

    const newDevice: Device = {
      id: finalId,
      manufacturer: manufacturer.trim(),
      modelNumber: modelNumber.trim(),
      function: functionCategory.trim(),
      notes: notes.trim(),
      createdAt: new Date().toISOString(),
      source: 'manual'
    };

    onAddDevice(newDevice);
    onClose();

    setManufacturer('');
    setModelNumber('');
    setFunctionCategory('');
    setIsManualId(false);
    setNotes('');
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <PlusCircle size={22} style={{ color: 'var(--blue-primary)' }} />
            <div>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-title)' }}>
                Register New Device
              </h2>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                System assigns a strict 3-digit Unique ID (e.g. 001, 002...)
              </span>
            </div>
          </div>
          <button 
            className="btn btn-glass-header !bg-slate-100 !text-slate-600 !border-slate-300 hover:!bg-slate-200 !p-1.5" 
            onClick={onClose}
          >
            <X size={16} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit}>
          <div className="modal-body-content">
            {/* 3-Digit ID Auto Generator Box */}
            <div style={{ background: 'var(--blue-light)', border: '1px solid var(--blue-border)', borderRadius: 'var(--radius-md)', padding: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                <label className="form-label !mb-0" style={{ color: 'var(--blue-primary)' }}>
                  <ShieldCheck size={16} style={{ display: 'inline', marginRight: '4px' }} />
                  3-Digit Unique Device ID (Collision-Free)
                </label>
                <button 
                  type="button" 
                  className="btn btn-glass-header !bg-white !text-blue-700 !border-blue-300 !py-1 !px-2 !text-xs"
                  onClick={handleRegenerateId}
                >
                  <RefreshCw size={12} />
                  <span>Re-generate</span>
                </button>
              </div>

              <input
                type="text"
                maxLength={3}
                className="input-field"
                style={{ fontFamily: 'var(--font-mono)', fontSize: '1.4rem', fontWeight: 900, textAlign: 'center', letterSpacing: '0.15em', color: 'var(--purple-accent)' }}
                value={customId}
                onChange={(e) => {
                  setIsManualId(true);
                  setCustomId(e.target.value);
                }}
                onBlur={() => {
                  if (/^\d{1,3}$/.test(customId.trim())) {
                    setCustomId(formatThreeDigitId(parseInt(customId.trim(), 10)));
                  }
                }}
                placeholder="001"
              />

              {idError ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: '#e11d48', marginTop: '6px', fontWeight: 600 }}>
                  <AlertTriangle size={14} />
                  <span>{idError}</span>
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: 'var(--emerald-accent)', marginTop: '6px', fontWeight: 600 }}>
                  <ShieldCheck size={14} />
                  <span>Guaranteed 3-Digit Unique ID across all database records</span>
                </div>
              )}
            </div>

            {/* Manufacturer & Model */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label className="form-label">Manufacturer *</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. Aqara, Sonoff, TP-Link"
                  value={manufacturer}
                  onChange={(e) => setManufacturer(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="form-label">Model Number *</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. Door and Window Sensor"
                  value={modelNumber}
                  onChange={(e) => setModelNumber(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Category / Function */}
            <div>
              <label className="form-label">Category / Function *</label>
              <input
                type="text"
                className="input-field"
                placeholder="e.g. Climate Sensor, Smart Lock, Router"
                value={functionCategory}
                onChange={(e) => setFunctionCategory(e.target.value)}
                required
              />
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '8px' }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>Quick select:</span>
                {presetFunctions.map((fn) => (
                  <button
                    type="button"
                    key={fn}
                    className={`modal-chip-btn ${functionCategory === fn ? 'active' : ''}`}
                    onClick={() => setFunctionCategory(fn)}
                  >
                    {fn}
                  </button>
                ))}
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="form-label">Notes / Description</label>
              <input
                type="text"
                className="input-field"
                placeholder="e.g. Main entrance sensor"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>

          {/* Footer */}
          <div className="modal-foot">
            <button type="button" className="btn btn-glass-header !bg-slate-100 !text-slate-700 !border-slate-300" onClick={onClose}>
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn btn-primary-blue" 
              disabled={!!idError || !manufacturer || !modelNumber || !functionCategory}
            >
              Save Device Entry
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
