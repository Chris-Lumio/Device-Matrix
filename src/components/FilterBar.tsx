import React from 'react';
import type { Device, FilterState, SortField, SortOrder } from '../types/device';
import { Search, Filter, RotateCcw } from 'lucide-react';

interface FilterBarProps {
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

export const FilterBar: React.FC<FilterBarProps> = ({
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
    <div className="panel-card">
      {/* Search Input Bar */}
      <div className="search-bar-row">
        <div className="search-input-box">
          <Search size={18} className="search-icon-svg" />
          <input
            type="text"
            className="search-input-field"
            placeholder={`Search across ${filteredCount} of ${totalCount} registered enterprise assets...`}
            value={filters.search}
            onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
          />
        </div>

        {/* Sort Controls */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider hidden sm:inline">Sort:</span>
          <select
            className="select-field !py-2 !text-xs !font-semibold"
            value={`${sortField}-${sortOrder}`}
            onChange={(e) => {
              const [field, order] = e.target.value.split('-') as [SortField, SortOrder];
              onSortChange(field, order);
            }}
          >
            <option value="function-asc">Function (A - Z)</option>
            <option value="function-desc">Function (Z - A)</option>
            <option value="manufacturer-asc">Manufacturer (A - Z)</option>
            <option value="manufacturer-desc">Manufacturer (Z - A)</option>
            <option value="modelNumber-asc">Model Number (A - Z)</option>
            <option value="id-asc">3-Digit Unique ID (Asc)</option>
            <option value="createdAt-desc">Recently Added First</option>
          </select>

          {activeFiltersCount > 0 && (
            <button className="btn btn-outline btn-sm" onClick={onResetFilters}>
              <RotateCcw size={14} />
              <span>Reset ({activeFiltersCount})</span>
            </button>
          )}
        </div>
      </div>

      {/* Function Filter Chips */}
      <div className="filter-chips-row">
        <span className="chip-lbl">
          <Filter size={12} className="inline mr-1" />
          Functions:
        </span>
        <button
          className={`chip-btn ${filters.function.length === 0 ? 'active' : ''}`}
          onClick={() => onFilterChange({ ...filters, function: [] })}
        >
          All ({devices.length})
        </button>

        {availableFunctions.map((fn) => {
          const isSelected = filters.function.includes(fn);
          const count = devices.filter(d => d.function === fn).length;
          return (
            <button
              key={fn}
              className={`chip-btn ${isSelected ? 'active' : ''}`}
              onClick={() => handleFunctionToggle(fn)}
            >
              {fn} ({count})
            </button>
          );
        })}
      </div>

      {/* Manufacturer Filter Chips */}
      <div className="filter-chips-row" style={{ marginTop: '10px', paddingTop: '10px' }}>
        <span className="chip-lbl">
          <Filter size={12} className="inline mr-1" />
          Manufacturers:
        </span>
        <button
          className={`chip-btn ${filters.manufacturer.length === 0 ? 'active' : ''}`}
          onClick={() => onFilterChange({ ...filters, manufacturer: [] })}
        >
          All ({availableManufacturers.length})
        </button>

        {availableManufacturers.slice(0, 10).map((mfg) => {
          const isSelected = filters.manufacturer.includes(mfg);
          const count = devices.filter(d => d.manufacturer === mfg).length;
          return (
            <button
              key={mfg}
              className={`chip-btn ${isSelected ? 'active' : ''}`}
              onClick={() => handleManufacturerToggle(mfg)}
            >
              {mfg} ({count})
            </button>
          );
        })}
      </div>
    </div>
  );
};
