import React, { useState } from 'react';
import type { Device, ColumnMapping } from '../types/device';
import { 
  parseExcelFile, 
  guessColumnMapping, 
  processImportedRows, 
  downloadSampleExcelTemplate 
} from '../utils/excelHelper';
import { 
  X, 
  UploadCloud, 
  FileSpreadsheet, 
  CheckCircle2, 
  Download,
  ArrowRight
} from 'lucide-react';

interface ImportExcelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportDevices: (newDevices: Device[]) => void;
  existingDevices: Device[];
}

export const ImportExcelModal: React.FC<ImportExcelModalProps> = ({
  isOpen,
  onClose,
  onImportDevices,
  existingDevices,
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [parsedHeaders, setParsedHeaders] = useState<string[]>([]);
  const [parsedRows, setParsedRows] = useState<Record<string, any>[]>([]);
  const [sheetName, setSheetName] = useState('');
  const [mapping, setMapping] = useState<ColumnMapping>({
    idKey: '',
    manufacturerKey: '',
    modelNumberKey: '',
    functionKey: '',
    notesKey: ''
  });
  const [duplicateAction] = useState<'auto_generate' | 'skip'>('auto_generate');

  const [step, setStep] = useState<'upload' | 'mapping' | 'results'>('upload');
  const [importSummary, setImportSummary] = useState<{
    importedCount: number;
    skippedCount: number;
    remappedIdCount: number;
  } | null>(null);

  if (!isOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      await processSelectedFile(selectedFile);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      await processSelectedFile(droppedFile);
    }
  };

  const processSelectedFile = async (selectedFile: File) => {
    try {
      setFile(selectedFile);
      const { headers, rows, sheetName } = await parseExcelFile(selectedFile);
      setParsedHeaders(headers);
      setParsedRows(rows);
      setSheetName(sheetName);

      const guessed = guessColumnMapping(headers);
      setMapping(guessed);

      setStep('mapping');
    } catch (err) {
      console.error(err);
      alert('Failed to parse Excel file. Please ensure it is a valid .xlsx, .xls, or .csv file.');
    }
  };

  const handleConfirmImport = () => {
    if (!mapping.manufacturerKey || !mapping.modelNumberKey || !mapping.functionKey) {
      alert('Please map Manufacturer, Model Number, and Function columns before importing.');
      return;
    }

    const { importedDevices, skippedCount, remappedIdCount } = processImportedRows(
      parsedRows,
      mapping,
      existingDevices,
      duplicateAction
    );

    onImportDevices(importedDevices);

    setImportSummary({
      importedCount: importedDevices.length,
      skippedCount,
      remappedIdCount
    });

    setStep('results');
  };

  const handleReset = () => {
    setFile(null);
    setParsedHeaders([]);
    setParsedRows([]);
    setStep('upload');
    setImportSummary(null);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <FileSpreadsheet size={22} style={{ color: 'var(--blue-primary)' }} />
            <div>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-title)' }}>
                Import Devices from Excel
              </h2>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Import device inventory with automatic 3-digit Unique ID protection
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

        {/* Body */}
        <div className="modal-body-content">
          {step === 'upload' && (
            <div style={{ textAlign: 'center' }}>
              <div 
                style={{ border: '2px dashed var(--border-strong)', borderRadius: 'var(--radius-lg)', padding: '40px 20px', background: 'var(--bg-subtle)', cursor: 'pointer' }}
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
              >
                <UploadCloud size={48} style={{ color: 'var(--blue-primary)', margin: '0 auto 12px' }} />
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-title)' }}>Drag & Drop your Excel file here</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '16px' }}>Supports .xlsx, .xls, .csv files</p>

                <label className="btn btn-primary-blue" style={{ cursor: 'pointer', display: 'inline-flex' }}>
                  Browse Excel File
                  <input
                    type="file"
                    accept=".xlsx, .xls, .csv"
                    style={{ display: 'none' }}
                    onChange={handleFileChange}
                  />
                </label>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '18px', padding: '14px', borderRadius: 'var(--radius-md)', background: 'var(--blue-light)', border: '1px solid var(--blue-border)' }}>
                <FileSpreadsheet size={20} style={{ color: 'var(--blue-primary)', flexShrink: 0 }} />
                <div style={{ textAlign: 'left', flex: 1 }}>
                  <h4 style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--text-title)' }}>Need a sample Excel template?</h4>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Download our ready-to-use template populated with sample devices.</p>
                </div>
                <button 
                  className="btn btn-glass-header !bg-white !text-blue-700 !border-blue-300 !py-1.5 !px-3 !text-xs"
                  onClick={downloadSampleExcelTemplate}
                >
                  <Download size={14} />
                  <span>Template</span>
                </button>
              </div>
            </div>
          )}

          {step === 'mapping' && file && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px', borderRadius: 'var(--radius-md)', background: 'var(--bg-subtle)', border: '1px solid var(--border-subtle)', fontSize: '0.82rem' }}>
                <FileSpreadsheet size={18} style={{ color: 'var(--blue-primary)' }} />
                <div>
                  <strong>{file.name}</strong> ({parsedRows.length} rows from sheet "{sheetName}")
                </div>
                <button className="btn btn-glass-header !bg-slate-200 !text-slate-700 !border-slate-300 !py-1 !px-2 !text-xs" style={{ marginLeft: 'auto' }} onClick={handleReset}>
                  Change
                </button>
              </div>

              <div>
                <label className="form-label">Column Mapping</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div>
                    <label className="form-label" style={{ fontSize: '0.75rem' }}>Manufacturer Column *</label>
                    <select
                      className="select-field"
                      value={mapping.manufacturerKey}
                      onChange={(e) => setMapping({ ...mapping, manufacturerKey: e.target.value })}
                    >
                      <option value="">-- Select Column --</option>
                      {parsedHeaders.map(h => (
                        <option key={h} value={h}>{h}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="form-label" style={{ fontSize: '0.75rem' }}>Model Number Column *</label>
                    <select
                      className="select-field"
                      value={mapping.modelNumberKey}
                      onChange={(e) => setMapping({ ...mapping, modelNumberKey: e.target.value })}
                    >
                      <option value="">-- Select Column --</option>
                      {parsedHeaders.map(h => (
                        <option key={h} value={h}>{h}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="form-label" style={{ fontSize: '0.75rem' }}>Function / Category Column *</label>
                    <select
                      className="select-field"
                      value={mapping.functionKey}
                      onChange={(e) => setMapping({ ...mapping, functionKey: e.target.value })}
                    >
                      <option value="">-- Select Column --</option>
                      {parsedHeaders.map(h => (
                        <option key={h} value={h}>{h}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="form-label" style={{ fontSize: '0.75rem' }}>Unique ID Column (Optional)</label>
                    <select
                      className="select-field"
                      value={mapping.idKey}
                      onChange={(e) => setMapping({ ...mapping, idKey: e.target.value })}
                    >
                      <option value="">-- Auto-generate Unique IDs --</option>
                      {parsedHeaders.map(h => (
                        <option key={h} value={h}>{h}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 'results' && importSummary && (
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <CheckCircle2 size={56} style={{ color: 'var(--emerald-accent)', margin: '0 auto 12px' }} />
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-title)' }}>Import Completed Successfully!</h2>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '20px' }}>
                <div style={{ background: 'var(--emerald-light)', border: '1px solid rgba(5, 150, 105, 0.3)', padding: '16px', borderRadius: 'var(--radius-md)' }}>
                  <span style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--emerald-accent)', display: 'block' }}>{importSummary.importedCount}</span>
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)' }}>Devices Imported</span>
                </div>
                <div style={{ background: 'var(--purple-light)', border: '1px solid var(--purple-border)', padding: '16px', borderRadius: 'var(--radius-md)' }}>
                  <span style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--purple-accent)', display: 'block' }}>{importSummary.remappedIdCount}</span>
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)' }}>3-Digit Unique IDs Protected</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="modal-foot">
          {step === 'mapping' && (
            <>
              <button className="btn btn-glass-header !bg-slate-100 !text-slate-700 !border-slate-300" onClick={handleReset}>
                Back
              </button>
              <button 
                className="btn btn-primary-blue" 
                onClick={handleConfirmImport}
                disabled={!mapping.manufacturerKey || !mapping.modelNumberKey || !mapping.functionKey}
              >
                <span>Confirm & Import ({parsedRows.length} Devices)</span>
                <ArrowRight size={16} />
              </button>
            </>
          )}

          {step === 'results' && (
            <button className="btn btn-primary-blue" style={{ width: '100%' }} onClick={onClose}>
              Done & Return to Inventory
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
