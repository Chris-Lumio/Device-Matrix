import React, { useState, useEffect, useRef } from 'react';
import type { Device } from '../types/device';
import { Search, X, Tag, ArrowRight, CornerDownLeft } from 'lucide-react';

interface SpotlightSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  devices: Device[];
  onSelectDevice: (device: Device) => void;
}

export const SpotlightSearchModal: React.FC<SpotlightSearchModalProps> = ({
  isOpen,
  onClose,
  devices,
  onSelectDevice,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    }
  }, [isOpen]);

  // Handle Global Keyboard Shortcuts (⌘K / Ctrl+K and Escape / Arrow Keys)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) {
          onClose();
        } else {
          // Trigger open via parent
        }
      }

      if (!isOpen) return;

      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Filter matching devices
  const results = devices.filter(d => {
    if (!query.trim()) return true;
    const q = query.toLowerCase().trim();
    return (
      d.id.toLowerCase().includes(q) ||
      d.manufacturer.toLowerCase().includes(q) ||
      d.modelNumber.toLowerCase().includes(q) ||
      d.function.toLowerCase().includes(q) ||
      (d.notes && d.notes.toLowerCase().includes(q))
    );
  }).slice(0, 8); // Top 8 results for Spotlight

  const handleSelectResult = (device: Device) => {
    onSelectDevice(device);
    onClose();
  };

  const getBrandInitials = (mfg: string) => {
    if (!mfg) return 'DV';
    const words = mfg.split(' ');
    if (words.length >= 2) {
      return (words[0][0] + words[1][0]).toUpperCase();
    }
    return mfg.substring(0, 2).toUpperCase();
  };

  return (
    <div className="modal-backdrop" onClick={onClose} style={{ alignItems: 'flex-start', paddingTop: '15vh' }}>
      <div 
        className="modal-box !max-w-2xl" 
        onClick={(e) => e.stopPropagation()}
        style={{
          background: '#ffffff',
          borderRadius: '16px',
          boxShadow: '0 25px 60px -15px rgba(15, 23, 42, 0.3), 0 0 0 1px rgba(15, 23, 42, 0.1)',
          overflow: 'hidden'
        }}
      >
        {/* Spotlight Top Bar */}
        <div style={{ display: 'flex', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid #e2e8f0', gap: '14px', background: '#ffffff' }}>
          <Search size={22} style={{ color: '#2563eb', flexShrink: 0 }} />
          <input
            ref={inputRef}
            type="text"
            placeholder="Spotlight Search by 3-digit ID, manufacturer, model, category..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            style={{
              width: '100%',
              border: 'none',
              outline: 'none',
              fontSize: '1.1rem',
              fontWeight: 600,
              color: '#0f172a',
              background: 'transparent'
            }}
          />
          {query ? (
            <button 
              onClick={() => setQuery('')}
              style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '22px', height: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', cursor: 'pointer' }}
            >
              <X size={14} />
            </button>
          ) : (
            <span style={{ fontSize: '0.72rem', fontWeight: 800, background: '#f1f5f9', border: '1px solid #cbd5e1', color: '#64748b', padding: '2px 8px', borderRadius: '6px', fontFamily: 'var(--font-mono)' }}>
              ESC
            </span>
          )}
        </div>

        {/* Spotlight Live Search Results */}
        <div style={{ maxHeight: '420px', overflowY: 'auto', padding: '12px 14px', background: '#f8fafc' }}>
          {results.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ fontSize: '0.68rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#64748b', padding: '4px 8px' }}>
                {query ? `Matching Results (${results.length})` : `Recent Assets (${results.length})`}
              </div>

              {results.map((device, index) => (
                <div
                  key={device.id}
                  onClick={() => handleSelectResult(device)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 16px',
                    borderRadius: '12px',
                    background: selectedIndex === index ? '#ffffff' : '#ffffff',
                    border: '1px solid #e2e8f0',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)'
                  }}
                  className="hover:!border-blue-500 hover:!shadow-md"
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: 1, minWidth: 0 }}>
                    {/* Brand Badge */}
                    <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#eff6ff', border: '1px solid #bfdbfe', color: '#1d4ed8', fontWeight: 900, fontSize: '0.8rem', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      {getBrandInitials(device.manufacturer)}
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {device.modelNumber}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600 }}>
                        {device.manufacturer}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
                    {/* Category */}
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, background: '#f1f5f9', border: '1px solid #e2e8f0', color: '#475569', padding: '3px 10px', borderRadius: '999px' }}>
                      <Tag size={10} style={{ display: 'inline', marginRight: '4px' }} />
                      {device.function}
                    </span>

                    {/* 3-Digit ID */}
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', fontWeight: 800, background: '#f3e8ff', border: '1px solid #ddd6fe', color: '#6d28d9', padding: '3px 10px', borderRadius: '6px' }}>
                      #{device.id}
                    </span>

                    <ArrowRight size={14} style={{ color: '#2563eb' }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: '#64748b' }}>
              <div style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a', marginBottom: '4px' }}>No Assets Found</div>
              <div style={{ fontSize: '0.82rem' }}>No devices match "{query}"</div>
            </div>
          )}
        </div>

        {/* Spotlight Footer Bar */}
        <div style={{ padding: '10px 20px', background: '#ffffff', borderTop: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <CornerDownLeft size={12} /> to select
            </span>
            <span>ESC to dismiss</span>
          </div>
          <span style={{ fontWeight: 800, color: '#2563eb' }}>
            Spotlight Search Engine
          </span>
        </div>
      </div>
    </div>
  );
};
