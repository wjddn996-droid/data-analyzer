import React, { useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, XCircle, AlertCircle, Plus } from 'lucide-react';
import { DataPoint, StandardCriteria, ColumnStats } from '../types';

interface CompliancePanelProps {
  data: DataPoint[];
  yAxes: string[];
  standards: StandardCriteria[];
  onStandardsChange: (standards: StandardCriteria[]) => void;
  standardTitle: string;
  onStandardTitleChange: (val: string) => void;
  standardText: string;
  onStandardTextChange: (val: string) => void;
}

export default function CompliancePanel({ data, yAxes, standards, onStandardsChange, standardTitle, onStandardTitleChange, standardText, onStandardTextChange }: CompliancePanelProps) {
  const [activeTab, setActiveTab] = useState<'compliance' | 'pdf'>('compliance');

  // Compute stats for selected Y-axes
  const stats = useMemo(() => {
    const result: Record<string, ColumnStats> = {};
    if (data.length === 0) return result;

    const parseValue = (val: any) => {
      if (typeof val === 'number') return val;
      if (typeof val === 'string') {
        const cleaned = val.replace(/,/g, '').trim();
        if (cleaned === '') return null;
        const num = Number(cleaned);
        return isNaN(num) ? null : num;
      }
      return null;
    };

    yAxes.forEach(col => {
      let max = -Infinity;
      let min = Infinity;
      let sum = 0;
      let count = 0;

      for (let i = 0; i < data.length; i++) {
        const parsedVal = parseValue(data[i][col]);
        if (parsedVal !== null) {
          if (parsedVal > max) max = parsedVal;
          if (parsedVal < min) min = parsedVal;
          sum += parsedVal;
          count++;
        }
      }

      result[col] = {
        max: max !== -Infinity ? max : 0,
        min: min !== Infinity ? min : 0,
        mean: count > 0 ? sum / count : 0,
      };
    });

    return result;
  }, [data, yAxes]);

  // Evaluate standard
  const evaluateStandard = (std: StandardCriteria) => {
    if (!yAxes.includes(std.targetColumn)) return null;
    
    const colStats = stats[std.targetColumn];
    if (!colStats) return null;

    let passed = false;
    let actualValue = 0;

    switch (std.condition) {
      case 'MAX_LESS_THAN':
        passed = colStats.max < std.value;
        actualValue = colStats.max;
        break;
      case 'MAX_GREATER_THAN':
        passed = colStats.max > std.value;
        actualValue = colStats.max;
        break;
      case 'MIN_LESS_THAN':
        passed = colStats.min < std.value;
        actualValue = colStats.min;
        break;
      case 'MIN_GREATER_THAN':
        passed = colStats.min > std.value;
        actualValue = colStats.min;
        break;
      case 'MEAN_LESS_THAN':
        passed = colStats.mean < std.value;
        actualValue = colStats.mean;
        break;
      case 'MEAN_GREATER_THAN':
        passed = colStats.mean > std.value;
        actualValue = colStats.mean;
        break;
    }

    return { passed, actualValue };
  };

  const conditionLabels: Record<string, string> = {
    'MAX_LESS_THAN': 'Max <',
    'MAX_GREATER_THAN': 'Max >',
    'MIN_LESS_THAN': 'Min <',
    'MIN_GREATER_THAN': 'Min >',
    'MEAN_LESS_THAN': 'Mean <',
    'MEAN_GREATER_THAN': 'Mean >',
  };

  return (
    <div className="bg-[var(--color-surface-card)] rounded-none border border-[var(--color-hairline)] shadow-sm flex flex-col overflow-hidden h-full">
      {/* Tabs */}
      <div className="flex border-b border-[var(--color-hairline)] bg-[var(--color-canvas)]">
        <button 
          onClick={() => setActiveTab('compliance')}
          className={`flex-1 py-4 px-4 text-[14px] uppercase tracking-[1.5px] transition-colors ${activeTab === 'compliance' ? 'text-white border-b-2 border-white font-bold' : 'text-[var(--color-body-text)] hover:text-white font-bold'}`}
        >
          Compliance Dashboard
        </button>
        <button 
          onClick={() => setActiveTab('pdf')}
          className={`flex-1 py-4 px-4 text-[14px] uppercase tracking-[1.5px] transition-colors ${activeTab === 'pdf' ? 'text-white border-b-2 border-white font-bold' : 'text-[var(--color-body-text)] hover:text-white font-bold'}`}
        >
          Standard Viewer
        </button>
      </div>

      <div className="p-6 flex-1 overflow-y-auto">
        {activeTab === 'compliance' ? (
          <div className="space-y-[40px]">
            
            {/* Stats Overview */}
            {yAxes.length > 0 && (
              <div>
                <h3 className="text-[18px] font-bold text-white mb-4 uppercase tracking-wider">Parameter Statistics</h3>
                <div className="grid grid-cols-1 gap-4">
                  {yAxes.map(y => {
                    const s = stats[y];
                    return (
                      <div key={y} className="bg-[var(--color-surface-soft)] border border-[var(--color-hairline)] rounded-none p-6">
                        <div className="text-[14px] font-bold uppercase tracking-[1.5px] text-[var(--color-body-text)] mb-4 truncate">{y}</div>
                        <div className="grid grid-cols-3 gap-6">
                          <div>
                            <div className="text-[12px] font-bold tracking-[1.5px] text-[var(--color-muted)] uppercase mb-1">Max</div>
                            <div className="text-[32px] font-bold text-white leading-none">{s?.max.toFixed(2) ?? '-'}</div>
                          </div>
                          <div>
                            <div className="text-[12px] font-bold tracking-[1.5px] text-[var(--color-muted)] uppercase mb-1">Min</div>
                            <div className="text-[32px] font-bold text-white leading-none">{s?.min.toFixed(2) ?? '-'}</div>
                          </div>
                          <div>
                            <div className="text-[12px] font-bold tracking-[1.5px] text-[var(--color-muted)] uppercase mb-1">Mean</div>
                            <div className="text-[32px] font-bold text-white leading-none">{s?.mean.toFixed(2) ?? '-'}</div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Standards Evaluation */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-[18px] font-bold text-white uppercase tracking-wider">Automated Judgement</h3>
                <button 
                  className="text-[14px] text-white hover:text-[var(--color-muted)] font-bold uppercase tracking-[1.5px] flex items-center gap-2 transition-colors"
                  onClick={() => {
                    const newStd: StandardCriteria = {
                      id: `std-${Date.now()}`,
                      targetColumn: yAxes[0] || '',
                      condition: 'MAX_LESS_THAN',
                      value: 0,
                      description: 'New Criteria'
                    };
                    onStandardsChange([...standards, newStd]);
                  }}
                >
                  <Plus className="w-4 h-4" /> Add Criteria
                </button>
              </div>
              
              {standards.length === 0 ? (
                <div className="text-[16px] font-light text-[var(--color-muted)] bg-[var(--color-surface-soft)] p-6 border border-[var(--color-hairline)]">
                  No criteria defined.
                </div>
              ) : (
                <div className="space-y-4">
                  {standards.map((std, idx) => {
                    const result = evaluateStandard(std);
                    const isPending = !result;
                    
                    return (
                      <div key={std.id} className="bg-[var(--color-canvas)] border border-[var(--color-hairline)] rounded-none p-6 shadow-none relative overflow-hidden group" style={{ backgroundColor: '#7d3c3c' }}>
                        {/* Status Indicator line */}
                        <div className={`absolute left-0 top-0 bottom-0 w-[4px] ${isPending ? 'bg-[var(--color-hairline)]' : result.passed ? 'bg-[#0fa336]' : 'bg-[var(--color-m-red)]'}`} />
                        
                        <div className="flex items-start justify-between pl-4 gap-6">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-3">
                              <span className="text-[12px] font-bold uppercase tracking-[1.5px] px-3 py-1 bg-[var(--color-surface-elevated)] text-white border border-[var(--color-hairline)]">
                                {std.targetColumn || 'Not mapped'}
                              </span>
                              <span className="text-[14px] font-light text-[var(--color-body-text)]">
                                {conditionLabels[std.condition]} {std.value}
                              </span>
                            </div>
                            <p className="text-[16px] font-light text-[var(--color-body-text)] mb-4">{std.description}</p>
                            
                            {!isPending && (
                              <div className="text-[14px] text-[var(--color-muted)] flex items-center gap-2">
                                Actual value: <span className="font-bold text-white">{result.actualValue.toFixed(4)}</span>
                              </div>
                            )}
                          </div>
                          
                          <div className="flex-shrink-0 flex items-center justify-center">
                            {isPending ? (
                              <div className="flex flex-col items-center text-[var(--color-muted)]">
                                <AlertCircle className="w-8 h-8 mb-2" />
                                <span className="text-[12px] font-bold uppercase tracking-[1.5px]">Unmapped</span>
                              </div>
                            ) : result.passed ? (
                              <div className="flex flex-col items-center text-[#0fa336]">
                                <CheckCircle2 className="w-8 h-8 mb-2" />
                                <span className="text-[12px] font-bold uppercase tracking-[1.5px]">Pass</span>
                              </div>
                            ) : (
                              <div className="flex flex-col items-center text-[var(--color-m-red)]">
                                <XCircle className="w-8 h-8 mb-2" />
                                <span className="text-[12px] font-bold uppercase tracking-[1.5px]">Fail</span>
                              </div>
                            )}
                          </div>
                        </div>
                        
                        {/* Edit controls */}
                        <div className="mt-6 pt-6 border-t border-[var(--color-hairline)] pl-4 grid grid-cols-1 sm:grid-cols-3 gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
                            <select 
                              className="text-[14px] font-light bg-[var(--color-surface-soft)] text-white border-[var(--color-hairline)] rounded-none p-3 focus:ring-0 focus:border-white outline-none"
                              value={std.targetColumn}
                              onChange={(e) => {
                                const newStds = [...standards];
                                newStds[idx].targetColumn = e.target.value;
                                onStandardsChange(newStds);
                              }}
                            >
                              <option value="">Map Column...</option>
                              {yAxes.map(y => <option key={y} value={y}>{y}</option>)}
                            </select>
                            <select 
                              className="text-[14px] font-light bg-[var(--color-surface-soft)] text-white border-[var(--color-hairline)] rounded-none p-3 focus:ring-0 focus:border-white outline-none"
                              value={std.condition}
                              onChange={(e) => {
                                const newStds = [...standards];
                                newStds[idx].condition = e.target.value as any;
                                onStandardsChange(newStds);
                              }}
                            >
                              {Object.entries(conditionLabels).map(([k, v]) => (
                                <option key={k} value={k}>{v}</option>
                              ))}
                            </select>
                            <input 
                              type="number" 
                              className="text-[14px] font-light bg-[var(--color-surface-soft)] text-white border-[var(--color-hairline)] rounded-none p-3 focus:ring-0 focus:border-white outline-none"
                              value={std.value}
                              onChange={(e) => {
                                const newStds = [...standards];
                                newStds[idx].value = Number(e.target.value);
                                onStandardsChange(newStds);
                              }}
                            />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            
          </div>
        ) : (
          <div className="flex flex-col h-full bg-[var(--color-surface-soft)] rounded-none overflow-hidden relative border border-[var(--color-hairline)]">
            <div className="bg-[var(--color-canvas)] px-6 py-4 border-b border-[var(--color-hairline)] flex justify-between items-center">
               <div className="flex items-center gap-3 w-full">
                 <BookOpen className="w-5 h-5 text-white" />
                 <input 
                   type="text" 
                   value={standardTitle}
                   onChange={(e) => onStandardTitleChange(e.target.value)}
                   className="bg-transparent border-none text-[16px] text-white font-bold uppercase tracking-wide focus:outline-none focus:ring-0 w-full"
                   placeholder="Enter Standard Title..."
                 />
               </div>
            </div>
            <div className="flex-1 flex flex-col">
              <textarea 
                value={standardText}
                onChange={(e) => onStandardTextChange(e.target.value)}
                className="flex-1 w-full p-8 bg-transparent text-[var(--color-body-text)] text-[16px] font-light leading-relaxed resize-none focus:outline-none focus:ring-0"
                placeholder="Paste or type standard specification text here..."
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
