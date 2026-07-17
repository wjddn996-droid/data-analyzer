import React, { useState, useMemo } from 'react';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { Upload, FileText, Activity, CheckCircle2, XCircle, AlertCircle, Settings2, BarChart2, BookOpen } from 'lucide-react';
import { DataPoint, StandardCriteria, ColumnStats } from '../types';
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
            
            // Auto-select first suitable columns if possible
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

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-slate-900 tracking-tight">StandardReview Pro</h1>
            <p className="text-xs text-slate-500 font-medium">Experimental Data Integrated Analysis System</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors rounded-lg font-medium cursor-pointer border border-blue-200">
            <Upload className="w-4 h-4" />
            Upload Data
            <input 
              type="file" 
              accept=".csv,.txt,.xlsx,.xls" 
              className="hidden" 
              onChange={handleFileUpload} 
            />
          </label>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6 max-w-[1600px] mx-auto w-full flex flex-col gap-6">
        
        {!data.length ? (
          <div className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-2xl bg-slate-50/50 p-12">
            <div className="bg-white p-4 rounded-full shadow-sm mb-4 border border-slate-100">
              <BarChart2 className="w-10 h-10 text-slate-400" />
            </div>
            <h2 className="text-xl font-semibold text-slate-800 mb-2">No Data Loaded</h2>
            <p className="text-slate-500 text-center max-w-md mb-6">
              Upload an experimental data file (CSV, TXT, XLSX, XLS) to begin mapping parameters and reviewing compliance against standards.
            </p>
            <label className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white hover:bg-blue-700 transition-colors rounded-xl font-medium cursor-pointer shadow-sm">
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
          <>
            {/* Status Bar */}
            <div className="flex items-center justify-between bg-white px-5 py-3 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-slate-400" />
                <span className="font-medium text-slate-700">{fileName}</span>
                <span className="text-sm text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md">
                  {data.length.toLocaleString()} rows
                </span>
              </div>
            </div>

            {/* Split View */}
            <div className="flex flex-col lg:flex-row gap-6 h-full">
              {/* Left Column: Chart & Mapping (60%) */}
              <div className="w-full lg:w-3/5 flex flex-col gap-6">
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
              <div className="w-full lg:w-2/5 flex flex-col gap-6">
                <CompliancePanel 
                  data={data}
                  yAxes={yAxes}
                  standards={standards}
                  onStandardsChange={setStandards}
                />
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
