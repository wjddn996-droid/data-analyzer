import React, { useState } from 'react';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { Upload, FileText, Activity, BarChart2, Trash2 } from 'lucide-react';
import { DataPoint, StandardCriteria } from '../types';
import ChartPanel from './ChartPanel';
import CompliancePanel from './CompliancePanel';

export default function Dashboard() {
  const [data, setData] = useState<DataPoint[]>([]);
  const [columns, setColumns] = useState<string[]>([]);
  const [xAxis, setxAxis] = useState<string>('');
  const [yAxes, setyAxes] = useState<string[]>([]);
  const [fileName, setFileName] = useState<string>('');

  const [standards, setStandards] = useState<StandardCriteria[]>([
    {
      id: 'std-1',
      targetColumn: '',
      condition: 'MAX_LESS_THAN',
      value: 100,
      description: 'Maximum pressure must be less than 100 bar (MIL-STD-810G, Method 500.6)',
    },
  ]);

  const [standardTitle, setStandardTitle] = useState('MIL-STD-810G.pdf');
  const [standardText, setStandardText] = useState(`Method 500.6 Low Pressure (Altitude)

2.1.1 Procedure I - Storage. Use Procedure I for materiel transported or stored at high ground elevations or transported by air in its shipping/storage configuration.

2.1.2 Procedure II - Operation. Use Procedure II to determine the performance of materiel under low pressure conditions.

The maximum operational pressure must not exceed 100 bar during the rapid decompression cycle.`);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const fileExtension = file.name.split('.').pop()?.toLowerCase();

    if (fileExtension === 'csv' || fileExtension === 'txt') {
      Papa.parse(file, {
        header: true,
        dynamicTyping: true,
        skipEmptyLines: true,
        complete: (results) => {
          if (results.data && results.data.length > 0) {
            setData(results.data as DataPoint[]);
            const cols = Object.keys(results.data[0] as object);
            setColumns(cols);
            
            if (cols.length >= 2) {
              setxAxis(cols[0]);
              setyAxes([cols[1]]);
            }
          }
        },
      });
    } else if (fileExtension === 'xlsx' || fileExtension === 'xls') {
      const reader = new FileReader();
      reader.onload = (e) => {
        const data = e.target?.result;
        if (data) {
          const workbook = XLSX.read(data, { type: 'binary' });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const json = XLSX.utils.sheet_to_json(worksheet, { defval: null }) as DataPoint[];
          
          if (json && json.length > 0) {
            setData(json);
            const cols = Object.keys(json[0] as object);
            setColumns(cols);

            if (cols.length >= 2) {
              setxAxis(cols[0]);
              setyAxes([cols[1]]);
            }
          }
        }
      };
      reader.readAsBinaryString(file);
    }
  };

  const handleStandardUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setStandardTitle(file.name);
    
    const fileExtension = file.name.split('.').pop()?.toLowerCase();
    
    if (fileExtension === 'txt' || fileExtension === 'md' || fileExtension === 'csv') {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          setStandardText(e.target.result as string);
        }
      };
      reader.readAsText(file);
    } else {
      setStandardText(`[Mock text extraction for ${file.name}]\n\nMethod 500.6 Low Pressure (Altitude)\n\n2.1.1 Procedure I - Storage. Use Procedure I for materiel transported or stored at high ground elevations or transported by air in its shipping/storage configuration.\n\n2.1.2 Procedure II - Operation. Use Procedure II to determine the performance of materiel under low pressure conditions.\n\nThe maximum operational pressure must not exceed 100 bar during the rapid decompression cycle.`);
    }
    
    // Clear value to allow same file re-upload
    event.target.value = '';
  };

  const handleClearData = () => {
    setData([]);
    setFileName('');
    setColumns([]);
    setxAxis('');
    setyAxes([]);
  };

  return (
    <div className="min-h-screen bg-[var(--color-canvas)] flex flex-col font-sans">
      {/* Top Nav (BMW M Style) */}
      <header className="bg-[var(--color-canvas)] border-b border-[var(--color-hairline)] sticky top-0 z-10 flex flex-col">
        {/* M Stripe Divider */}
        <div className="flex h-[4px] w-full">
          <div className="w-1/3 bg-[var(--color-m-blue-light)]"></div>
          <div className="w-1/3 bg-[var(--color-m-blue-dark)]"></div>
          <div className="w-1/3 bg-[var(--color-m-red)]"></div>
        </div>
        
        <div className="px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-[var(--color-surface-card)] p-2 rounded-none border border-[var(--color-hairline)]">
              <Activity className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight uppercase leading-[1.0]">StandardReview Pro</h1>
              <p className="text-sm text-[var(--color-body-text)] font-light mt-1">Experimental Data Integrated Analysis System</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 px-8 py-4 bg-transparent text-white hover:bg-white/10 transition-colors rounded-none font-bold uppercase cursor-pointer border border-[var(--color-hairline)] hover:border-white tracking-[1.5px] text-[14px]">
              <Upload className="w-4 h-4" />
              Upload Data
              <input 
                type="file" 
                accept=".csv,.txt,.xlsx,.xls" 
                className="hidden" 
                onChange={handleFileUpload} 
              />
            </label>
            <label className="flex items-center gap-2 px-8 py-4 bg-transparent text-white hover:bg-white/10 transition-colors rounded-none font-bold uppercase cursor-pointer border border-[var(--color-hairline)] hover:border-white tracking-[1.5px] text-[14px]">
              <FileText className="w-4 h-4" />
              Upload Standard
              <input 
                type="file" 
                accept=".pdf,.txt,.md" 
                className="hidden" 
                onChange={handleStandardUpload} 
              />
            </label>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-[40px] max-w-[1440px] mx-auto w-full flex flex-col gap-[64px]">
        
        {!data.length ? (
          <div className="flex-1 flex flex-col items-center justify-center border border-[var(--color-hairline)] bg-[var(--color-surface-card)] p-24 rounded-none min-h-[60vh]">
            <div className="mb-8 border border-[var(--color-hairline)] p-6 bg-[var(--color-canvas)]">
              <BarChart2 className="w-12 h-12 text-[var(--color-muted)]" />
            </div>
            <h2 className="text-[32px] font-bold text-white mb-4 uppercase tracking-tight">No Data Loaded</h2>
            <p className="text-[var(--color-body-text)] text-center max-w-lg mb-10 text-[16px] font-light leading-relaxed">
              Upload an experimental data file (CSV, TXT, XLSX, XLS) to begin mapping parameters and reviewing compliance against standards.
            </p>
            <label className="flex items-center gap-3 px-8 py-4 bg-transparent text-white hover:bg-white hover:text-black transition-colors rounded-none font-bold uppercase cursor-pointer border border-white tracking-[1.5px] text-[14px]">
              <Upload className="w-5 h-5" />
              Select File
              <input 
                type="file" 
                accept=".csv,.txt,.xlsx,.xls" 
                className="hidden" 
                onChange={handleFileUpload} 
              />
            </label>
          </div>
        ) : (
          <div className="flex flex-col gap-[40px] h-full">
            {/* Status Bar */}
            <div className="flex items-center justify-between bg-[var(--color-surface-card)] px-6 py-4 border border-[var(--color-hairline)] rounded-none">
              <div className="flex items-center gap-4">
                <FileText className="w-5 h-5 text-[var(--color-muted)]" />
                <span className="font-bold text-white uppercase tracking-wide text-[16px]">{fileName}</span>
                <span className="text-[14px] text-[var(--color-body-text)] border border-[var(--color-hairline)] px-3 py-1 font-light">
                  {data.length.toLocaleString()} ROWS
                </span>
              </div>
              <button 
                onClick={handleClearData}
                className="flex items-center gap-2 px-4 py-2 text-[14px] font-bold text-white uppercase tracking-[1.5px] border border-[var(--color-hairline)] hover:border-white transition-colors rounded-none bg-transparent"
                title="Remove current document"
              >
                <Trash2 className="w-4 h-4" />
                Clear
              </button>
            </div>

            {/* Split View */}
            <div className="flex flex-col lg:flex-row gap-[40px] h-full">
              {/* Left Column: Chart & Mapping (60%) */}
              <div className="w-full lg:w-[60%] flex flex-col gap-6">
                <ChartPanel 
                  data={data}
                  columns={columns}
                  xAxis={xAxis}
                  yAxes={yAxes}
                  onXAxisChange={setxAxis}
                  onYAxesChange={setyAxes}
                />
              </div>

              {/* Right Column: Standards & Compliance (40%) */}
              <div className="w-full lg:w-[40%] flex flex-col gap-6">
                <CompliancePanel 
                  data={data}
                  yAxes={yAxes}
                  standards={standards}
                  onStandardsChange={setStandards}
                  standardTitle={standardTitle}
                  onStandardTitleChange={setStandardTitle}
                  standardText={standardText}
                  onStandardTextChange={setStandardText}
                />
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
