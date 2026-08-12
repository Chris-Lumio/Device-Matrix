import React, { useState, useEffect, useRef } from 'react';
import type { Device } from '../types/device';
import { 
  X, 
  ShieldCheck, 
  Copy, 
  Check, 
  Edit, 
  Save, 
  Trash2,
  Calendar,
  Tag,
  Building2,
  HardDrive,
  Edit2,
  Sparkles,
  Info
} from 'lucide-react';

interface DeviceDetailsModalProps {
  device: Device | null;
  isOpen: boolean;
  initialIsEditing?: boolean;
  onClose: () => void;
  onUpdateDevice: (updatedDevice: Device) => void;
  onDeleteDevice: (deviceId: string) => void;
}

export const DeviceDetailsModal: React.FC<DeviceDetailsModalProps> = ({
  device,
  isOpen,
  initialIsEditing = false,
  onClose,
  onUpdateDevice,
  onDeleteDevice,
}) => {
  if (!isOpen || !device) return null;

  const [isEditing, setIsEditing] = useState(initialIsEditing);
  const [copied, setCopied] = useState(false);
  const [focusedFieldName, setFocusedFieldName] = useState<string | null>(null);

  // Form Fields State
  const [manufacturer, setManufacturer] = useState(device.manufacturer || '');
  const [modelNumber, setModelNumber] = useState(device.modelNumber || '');
  const [functionCategory, setFunctionCategory] = useState(device.function || '');
  const [notes, setNotes] = useState(device.notes || '');

  const manufacturerInputRef = useRef<HTMLInputElement>(null);
  const modelInputRef = useRef<HTMLInputElement>(null);
  const functionInputRef = useRef<HTMLInputElement>(null);
  const notesInputRef = useRef<HTMLInputElement>(null);

  const presetFunctions = [
    'Smart Lighting', 'Relay Module', 'Climate Sensor', 'Safety Sensor',
    'Security Camera', 'Smart Lock', 'Media & AV', 'Router / Switch'
  ];

  // Sync state whenever device or isOpen or initialIsEditing changes
  useEffect(() => {
    if (device) {
      setManufacturer(device.manufacturer || '');
      setModelNumber(device.modelNumber || '');
      setFunctionCategory(device.function || '');
      setNotes(device.notes || '');
    }
    setIsEditing(initialIsEditing);
  }, [device, isOpen, initialIsEditing]);

  // Auto-focus designated input field when entering edit mode
  useEffect(() => {
    if (isEditing && focusedFieldName) {
      setTimeout(() => {
        if (focusedFieldName === 'manufacturer') manufacturerInputRef.current?.focus();
        else if (focusedFieldName === 'modelNumber') modelInputRef.current?.focus();
        else if (focusedFieldName === 'function') functionInputRef.current?.focus();
        else if (focusedFieldName === 'notes') notesInputRef.current?.focus();
      }, 50);
    }
  }, [isEditing, focusedFieldName]);

  const handleStartFieldEdit = (fieldName?: string) => {
    if (fieldName) setFocusedFieldName(fieldName);
    setIsEditing(true);
  };

  const handleCopyId = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(device.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (!manufacturer.trim() || !modelNumber.trim() || !functionCategory.trim()) {
      alert('Please fill in Manufacturer, Model Number, and Category / Function.');
      return;
    }

    const updated: Device = {
      ...device,
      manufacturer: manufacturer.trim(),
      modelNumber: modelNumber.trim(),
      function: functionCategory.trim(),
      notes: notes.trim(),
      updatedAt: new Date().toISOString()
    };

    onUpdateDevice(updated);
    setIsEditing(false);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="modal-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ 
              width: '38px', 
              height: '38px', 
              borderRadius: '10px', 
              background: isEditing ? 'var(--blue-light)' : 'var(--purple-light)', 
              border: `1px solid ${isEditing ? 'var(--blue-border)' : 'var(--purple-border)'}`,
              color: isEditing ? 'var(--blue-primary)' : 'var(--purple-accent)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              {isEditing ? <Edit size={20} /> : <ShieldCheck size={20} />}
            </div>
            <div>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-title)' }}>
                {isEditing ? 'Edit Asset Specifications' : 'Asset Tag Details'}
              </h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '1px' }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', fontWeight: 700, color: 'var(--purple-accent)' }}>
                  Asset ID: #{device.id}
                </span>
                {isEditing && (
                  <span style={{ fontSize: '0.68rem', fontWeight: 800, background: '#eff6ff', color: '#2563eb', padding: '1px 7px', borderRadius: '999px', border: '1px solid #bfdbfe' }}>
                    LIVE EDITING MODE
                  </span>
                )}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {!isEditing && (
              <button
                className="btn btn-primary-blue !py-1.5 !px-3.5 !text-xs"
                onClick={() => handleStartFieldEdit()}
                title="Edit Device Data"
              >
                <Edit size={13} />
                <span>Edit Device</span>
              </button>
            )}
            <button 
              className="btn btn-glass-header !bg-slate-100 !text-slate-600 !border-slate-300 hover:!bg-slate-200 !p-1.5" 
              onClick={onClose}
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="modal-body-content">
          {!isEditing ? (
            /* VIEW MODE */
            <>
              {/* Printable Barcode Asset Tag Card */}
              <div 
                className="printable-tag-card group" 
                onClick={() => handleStartFieldEdit('manufacturer')}
                style={{ cursor: 'pointer' }}
                title="Click to edit device specifications"
              >
                <div className="printable-tag-head">
                  <span className="tag-org-label">PROPERTY OF ORGANISATION</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className="tag-protected-badge">UNIQUE ID PROTECTED</span>
                    <button
                      type="button"
                      className="btn btn-glass-header !bg-blue-600 !text-white !py-0.5 !px-2.5 !text-xs"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleStartFieldEdit();
                      }}
                    >
                      <Edit2 size={11} />
                      <span>Edit Tag</span>
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.25rem', fontWeight: 900, color: 'var(--text-title)' }}>
                      {device.manufacturer}
                    </h3>
                    <p style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-body)' }}>
                      {device.modelNumber}
                    </p>
                    <span className="category-tag-pill" style={{ background: 'var(--blue-light)', color: 'var(--blue-primary)', border: '1px solid var(--blue-border)', marginTop: '8px' }}>
                      <Tag size={12} />
                      {device.function}
                    </span>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div className="tag-id-code">#{device.id}</div>
                    <button
                      onClick={handleCopyId}
                      className={`unique-id-copy-pill ${copied ? 'copied' : ''}`}
                      style={{ marginTop: '6px' }}
                    >
                      {copied ? <Check size={12} /> : <Copy size={12} />}
                      <span>{copied ? 'Copied!' : 'Copy ID'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Interactive Details View Grid (Click any field cell to edit) */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div className="detail-grid-box">
                  <div 
                    className="detail-cell !cursor-pointer hover:!border-blue-400 transition-all group"
                    onClick={() => handleStartFieldEdit('manufacturer')}
                    title="Click to edit Manufacturer"
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span className="detail-cell-label">
                        <Building2 size={12} /> Manufacturer
                      </span>
                      <Edit2 size={12} style={{ color: 'var(--blue-primary)', opacity: 0.6 }} />
                    </div>
                    <span className="detail-cell-val">{device.manufacturer}</span>
                  </div>

                  <div 
                    className="detail-cell !cursor-pointer hover:!border-blue-400 transition-all group"
                    onClick={() => handleStartFieldEdit('modelNumber')}
                    title="Click to edit Model Number"
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span className="detail-cell-label">
                        <HardDrive size={12} /> Model Number
                      </span>
                      <Edit2 size={12} style={{ color: 'var(--blue-primary)', opacity: 0.6 }} />
                    </div>
                    <span className="detail-cell-val">{device.modelNumber}</span>
                  </div>
                </div>

                <div 
                  className="detail-cell !cursor-pointer hover:!border-blue-400 transition-all group"
                  onClick={() => handleStartFieldEdit('function')}
                  title="Click to edit Category / Function"
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span className="detail-cell-label">
                      <Tag size={12} /> Category / Function
                    </span>
                    <Edit2 size={12} style={{ color: 'var(--blue-primary)', opacity: 0.6 }} />
                  </div>
                  <span className="detail-cell-val">{device.function}</span>
                </div>

                <div 
                  className="detail-cell !cursor-pointer hover:!border-blue-400 transition-all group"
                  onClick={() => handleStartFieldEdit('notes')}
                  title="Click to edit Notes / Location"
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span className="detail-cell-label">Notes / Location</span>
                    <Edit2 size={12} style={{ color: 'var(--blue-primary)', opacity: 0.6 }} />
                  </div>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-body)' }}>
                    {device.notes || 'No custom notes added. (Click to add)'}
                  </span>
                </div>

                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 4px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Calendar size={12} />
                    <span>Added: {device.createdAt ? new Date(device.createdAt).toLocaleString() : 'N/A'}</span>
                  </div>
                  {device.updatedAt && (
                    <span>Last Updated: {new Date(device.updatedAt).toLocaleString()}</span>
                  )}
                </div>
              </div>
            </>
          ) : (
            /* EDIT MODE (Polished Enterprise Form + Live Preview Banner) */
            <form id="edit-device-form" onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              {/* Real-time Live Asset Tag Preview Card */}
              <div style={{ background: 'linear-gradient(135deg, #eff6ff, #f3e8ff)', border: '1px solid #bfdbfe', borderRadius: 'var(--radius-md)', padding: '14px 18px', boxShadow: '0 4px 12px rgba(37, 99, 235, 0.05)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ fontSize: '0.7rem', fontWeight: 900, color: '#2563eb', textTransform: 'uppercase', letterSpacing: '0.08em', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Sparkles size={12} /> Live Preview Tag Update
                  </span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', fontWeight: 900, color: '#6d28d9', background: '#ffffff', padding: '2px 8px', borderRadius: '6px', border: '1px solid #ddd6fe' }}>
                    ID: #{device.id}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.15rem', fontWeight: 900, color: '#0f172a' }}>
                      {manufacturer || 'Manufacturer Name'}
                    </h4>
                    <p style={{ fontSize: '0.85rem', fontWeight: 700, color: '#334155' }}>
                      {modelNumber || 'Model Number'}
                    </p>
                  </div>
                  <span className="category-tag-pill" style={{ background: '#ffffff', color: '#2563eb', border: '1px solid #bfdbfe' }}>
                    <Tag size={11} />
                    {functionCategory || 'Category'}
                  </span>
                </div>
              </div>

              {/* Manufacturer & Model Fields */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div>
                  <label className="form-label">
                    <Building2 size={13} style={{ display: 'inline', marginRight: '5px', color: 'var(--blue-primary)' }} />
                    Manufacturer *
                  </label>
                  <input
                    ref={manufacturerInputRef}
                    type="text"
                    className="input-field"
                    placeholder="e.g. Aqara, Sonoff, TP-Link"
                    value={manufacturer}
                    onChange={(e) => setManufacturer(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="form-label">
                    <HardDrive size={13} style={{ display: 'inline', marginRight: '5px', color: 'var(--blue-primary)' }} />
                    Model Number *
                  </label>
                  <input
                    ref={modelInputRef}
                    type="text"
                    className="input-field"
                    placeholder="e.g. Door and Window Sensor"
                    value={modelNumber}
                    onChange={(e) => setModelNumber(e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* Category / Function Field & Preset Chips */}
              <div>
                <label className="form-label">
                  <Tag size={13} style={{ display: 'inline', marginRight: '5px', color: 'var(--blue-primary)' }} />
                  Category / Function *
                </label>
                <input
                  ref={functionInputRef}
                  type="text"
                  className="input-field"
                  placeholder="e.g. Climate Sensor, Smart Lock, Router"
                  value={functionCategory}
                  onChange={(e) => setFunctionCategory(e.target.value)}
                  required
                />
                
                <div style={{ marginTop: '10px' }}>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '6px' }}>
                    Quick Select Preset Category:
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {presetFunctions.map((fn) => {
                      const isActive = functionCategory === fn;
                      return (
                        <button
                          type="button"
                          key={fn}
                          className={`modal-chip-btn ${isActive ? 'active' : ''}`}
                          onClick={() => setFunctionCategory(fn)}
                        >
                          {isActive && <Check size={11} />}
                          <span>{fn}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Notes Field */}
              <div>
                <label className="form-label">
                  <Info size={13} style={{ display: 'inline', marginRight: '5px', color: 'var(--blue-primary)' }} />
                  Notes / Location / Description
                </label>
                <input
                  ref={notesInputRef}
                  type="text"
                  className="input-field"
                  placeholder="e.g. Living room desk, battery replaced July 2026"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              {/* ID Notice Banner */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.75rem', color: 'var(--text-muted)', background: 'var(--bg-main)', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
                <ShieldCheck size={14} style={{ color: 'var(--purple-accent)', flexShrink: 0 }} />
                <span>Device Unique ID (<strong>#{device.id}</strong>) is permanently linked and collision-free.</span>
              </div>
            </form>
          )}
        </div>

        {/* Modal Footer */}
        <div className="modal-foot">
          {!isEditing ? (
            <>
              <button 
                className="btn btn-danger-outline" 
                onClick={() => {
                  if (window.confirm(`Delete device ${device.id}?`)) {
                    onDeleteDevice(device.id);
                    onClose();
                  }
                }}
              >
                <Trash2 size={14} />
                <span>Delete</span>
              </button>
              <button 
                className="btn btn-primary-blue" 
                style={{ marginLeft: 'auto' }} 
                onClick={() => handleStartFieldEdit()}
              >
                <Edit size={14} />
                <span>Edit Specifications</span>
              </button>
              <button className="btn btn-glass-header !bg-slate-100 !text-slate-700 !border-slate-300 hover:!bg-slate-200" onClick={onClose}>
                Close
              </button>
            </>
          ) : (
            <>
              <button 
                type="button"
                className="btn btn-glass-header !bg-slate-100 !text-slate-700 !border-slate-300 hover:!bg-slate-200" 
                style={{ marginLeft: 'auto' }} 
                onClick={() => setIsEditing(false)}
              >
                Cancel
              </button>
              <button 
                type="submit"
                form="edit-device-form"
                onClick={handleSave}
                className="btn btn-primary-blue" 
                disabled={!manufacturer || !modelNumber || !functionCategory}
              >
                <Save size={14} />
                <span>Save Changes</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};



