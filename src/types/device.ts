export interface Device {
  id: string;
  manufacturer: string;
  modelNumber: string;
  function: string;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
  source: 'manual' | 'excel_import';
}

export type SortField = 'id' | 'function' | 'manufacturer' | 'modelNumber' | 'createdAt';
export type SortOrder = 'asc' | 'desc';

export interface FilterState {
  search: string;
  function: string[];
  manufacturer: string[];
  modelNumber: string;
}

export interface ColumnMapping {
  idKey: string;
  manufacturerKey: string;
  modelNumberKey: string;
  functionKey: string;
  notesKey: string;
}

export interface ExcelImportRow {
  [key: string]: any;
}
