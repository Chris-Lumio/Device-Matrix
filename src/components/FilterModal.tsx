import React from 'react';
import type { Device, FilterState, SortField, SortOrder } from '../types/device';
import { Search, Filter, RotateCcw, X, Check } from 'lucide-react';

interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  devices: Device[];
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
  sortField: SortField;
  sortOrder: SortOrder;
  onSortChange: (field: SortField, order: SortOrder) => void;
  onResetFilters: () => void;
  filteredCount: number;
  totalCount: number;
}

export const FilterModal: React.FC<FilterModalProps> = ({
  isOpen,
  onClose,
  devices,
  filters,
  onFilterChange,
  sortField,
  sortOrder,
  onSortChange,
  onResetFilters,
  filteredCount,
  totalCount,
}) => {
  if (!isOpen) return null;

  const availableFunctions = Array.from(new Set(devices.map(d => d.function))).sort();
  const availableManufacturers = Array.from(new Set(devices.map(d => d.manufacturer))).sort();

  const activeFiltersCount = 
    (filters.search ? 1 : 0) + 
    filters.function.length + 
    filters.manufacturer.length + 
    (filters.modelNumber ? 1 : 0);

  const handleFunctionToggle = (fn: string) => {
    const isSelected = filters.function.includes(fn);
    const updated = isSelected 
      ? filters.function.filter(f => f !== fn)
      : [...filters.function, fn];
    
    onFilterChange({ ...filters, function: updated });
  };

  const handleManufacturerToggle = (mfg: string) => {
    const isSelected = filters.manufacturer.includes(mfg);
    const updated = isSelected
      ? filters.manufacturer.filter(m => m !== mfg)
      : [...filters.manufacturer, mfg];
    
    onFilterChange({ ...filters, manufacturer: updated });
  };

  return (
    <div 
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '20px'
      }}
      onClick={onClose}
    >
      <div 
        style={{
          background: '#ffffff',
          border: '1px solid #cbd5e1',
          borderRadius: '20px',
          boxShadow: '0 25px 50px -12px rgba(15, 23, 42, 0.25)',
          width: '100%',
          maxWidth: '640px',
          overflow: 'hidden'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div style={{ padding: '20px 24px', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#ffffff' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#eff6ff', border: '1px solid #bfdbfe', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb' }}>
              <Filter size={20} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', fontFamily: 'var(--font-heading)' }}>
                Filter & Search Inventory
              </h2>
              <span style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600 }}>
                Showing {filteredCount} of {totalCount} Assets ({activeFiltersCount} Active Filters)
              </span>
            </div>
          </div>
          <button 
            onClick={onClose}
            style={{ background: '#f1f5f9', border: '1px solid #cbd5e1', color: '#475569', padding: '6px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px', background: '#ffffff' }}>
          {/* Keyword Search */}
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 800, color: '#334155', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>
              Search Keyword
            </label>
            <div style={{ position: 'relative' }}>
              <Search size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input
                type="text"
                placeholder="Search 3-digit Unique ID, manufacturer, model, function..."
                value={filters.search}
                onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
                style={{
                  width: '100%',
                  padding: '11px 16px 11px 42px',
                  borderRadius: '12px',
                  border: '1px solid #cbd5e1',
                  background: '#ffffff',
                  color: '#0f172a',
                  fontSize: '0.9rem',
                  fontWeight: 500,
                  outline: 'none'
                }}
              />
            </div>
          </div>

          {/* Sort By Controls */}
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 800, color: '#334155', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>
              Sorting Field & Order
            </label>
            <select
              value={`${sortField}-${sortOrder}`}
              onChange={(e) => {
                const [field, order] = e.target.value.split('-') as [SortField, SortOrder];
                onSortChange(field, order);
              }}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: '10px',
                border: '1px solid #cbd5e1',
                background: '#ffffff',
                color: '#0f172a',
                fontSize: '0.88rem',
                fontWeight: 600,
                outline: 'none'
              }}
            >
              <option value="function-asc">Category / Function (A - Z)</option>
              <option value="function-desc">Category / Function (Z - A)</option>
              <option value="manufacturer-asc">Manufacturer (A - Z)</option>
              <option value="manufacturer-desc">Manufacturer (Z - A)</option>
              <option value="modelNumber-asc">Model Number (A - Z)</option>
              <option value="id-asc">3-Digit Unique ID (Ascending)</option>
              <option value="createdAt-desc">Recently Added First</option>
            </select>
          </div>

          {/* Categories / Functions Chips */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#334155', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Categories / Functions
              </span>
              {filters.function.length > 0 && (
                <button 
                  onClick={() => onFilterChange({ ...filters, function: [] })}
                  style={{ background: 'none', border: 'none', color: '#2563eb', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}
                >
                  Clear Selection ({filters.function.length})
                </button>
              )}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', maxHeight: '150px', overflowY: 'auto', padding: '12px', borderRadius: '12px', border: '1px solid #e2e8f0', background: '#f8fafc' }}>
              {availableFunctions.map((fn) => {
                const isSelected = filters.function.includes(fn);
                const count = devices.filter(d => d.function === fn).length;
                return (
                  <button
                    key={fn}
                    onClick={() => handleFunctionToggle(fn)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '6px 14px',
                      borderRadius: '999px',
                      fontSize: '0.78rem',
                      fontWeight: isSelected ? 800 : 700,
                      background: isSelected ? '#0f172a' : '#ffffff',
                      color: isSelected ? '#ffffff' : '#334155',
                      border: isSelected ? '1px solid #0f172a' : '1px solid #cbd5e1',
                      cursor: 'pointer',
                      boxShadow: isSelected ? '0 2px 6px rgba(15, 23, 42, 0.2)' : 'none',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    {isSelected && <Check size={12} />}
                    <span>{fn} ({count})</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Manufacturers Chips */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#334155', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Manufacturers
              </span>
              {filters.manufacturer.length > 0 && (
                <button 
                  onClick={() => onFilterChange({ ...filters, manufacturer: [] })}
                  style={{ background: 'none', border: 'none', color: '#2563eb', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}
                >
                  Clear Selection ({filters.manufacturer.length})
                </button>
              )}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', maxHeight: '150px', overflowY: 'auto', padding: '12px', borderRadius: '12px', border: '1px solid #e2e8f0', background: '#f8fafc' }}>
              {availableManufacturers.map((mfg) => {
                const isSelected = filters.manufacturer.includes(mfg);
                const count = devices.filter(d => d.manufacturer === mfg).length;
                return (
                  <button
                    key={mfg}
                    onClick={() => handleManufacturerToggle(mfg)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '6px 14px',
                      borderRadius: '999px',
                      fontSize: '0.78rem',
                      fontWeight: isSelected ? 800 : 700,
                      background: isSelected ? '#0f172a' : '#ffffff',
                      color: isSelected ? '#ffffff' : '#334155',
                      border: isSelected ? '1px solid #0f172a' : '1px solid #cbd5e1',
                      cursor: 'pointer',
                      boxShadow: isSelected ? '0 2px 6px rgba(15, 23, 42, 0.2)' : 'none',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    {isSelected && <Check size={12} />}
                    <span>{mfg} ({count})</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div style={{ padding: '18px 24px', borderTop: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '12px', background: '#f1f5f9' }}>
          {activeFiltersCount > 0 && (
            <button 
              onClick={onResetFilters}
              style={{ padding: '10px 18px', borderRadius: '12px', background: '#ffffff', border: '1px solid #cbd5e1', color: '#334155', fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <RotateCcw size={14} />
              <span>Reset All</span>
            </button>
          )}
          <button 
            onClick={onClose}
            style={{ padding: '10px 22px', borderRadius: '12px', background: '#2563eb', border: 'none', color: '#ffffff', fontSize: '0.85rem', fontWeight: 800, cursor: 'pointer', boxShadow: '0 4px 14px rgba(37, 99, 235, 0.3)' }}
          >
            Apply Filters ({filteredCount} Devices)
          </button>
        </div>
      </div>
    </div>
  );
};
