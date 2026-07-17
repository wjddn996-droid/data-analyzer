import React, { useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, XCircle, AlertCircle, Plus } from 'lucide-react';
import { DataPoint, StandardCriteria, ColumnStats } from '../types';

interface CompliancePanelProps {
  data: DataPoint[];
  yAxes: string[];
  standards: StandardCriteria[];
  onStandardsChange: (standards: StandardCriteria[]) => void;
}

export default function CompliancePanel({ data, yAxes, standards, onStandardsChange }: CompliancePanelProps) {
  const [activeTab, setActiveTab] = useState<'compliance' | 'pdf'>('compliance');

  // Compute stats for selected Y-axes
  const stats = useMemo(() => {
    const result: Record<string, ColumnStats> = {};
    if (data.length === 0) return result;

    yAxes.forEach(col => {
      let max = -Infinity;
      let min = Infinity;
      let sum = 0;
      let count = 0;

      for (let i = 0; i < data.length; i++) {
        const val = data[i][col];
        if (typeof val === 'number' && !isNaN(val)) {
          if (val > max) max = val;
          if (val < min) min = val;
          sum += val;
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
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden h-full">
      {/* Tabs */}
      <div className="flex border-b border-slate-100 bg-slate-50/50">
        <button 
          onClick={() => setActiveTab('compliance')}
          className={`flex-1 py-4 px-4 text-sm font-medium transition-colors ${activeTab === 'compliance' ? 'text-blue-700 border-b-2 border-blue-600 bg-white' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'}`}
        >
          Compliance Dashboard
        </button>
        <button 
          onClick={() => setActiveTab('pdf')}
          className={`flex-1 py-4 px-4 text-sm font-medium transition-colors ${activeTab === 'pdf' ? 'text-blue-700 border-b-2 border-blue-600 bg-white' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'}`}
        >
          PDF Standard Viewer
        </button>
      </div>

      <div className="p-5 flex-1 overflow-y-auto">
        {activeTab === 'compliance' ? (
          <div className="space-y-6">
            
            {/* Stats Overview */}
            {yAxes.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-slate-800 mb-3 uppercase tracking-wider">Parameter Statistics</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {yAxes.map(y => {
                    const s = stats[y];
                    return (
                      <div key={y} className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                        <div className="text-xs font-medium text-slate-500 mb-1 truncate">{y}</div>
                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <div className="text-[10px] text-slate-400 uppercase">Max</div>
                            <div className="text-sm font-semibold text-slate-700">{s?.max.toFixed(2) ?? '-'}</div>
                          </div>
                          <div>
                            <div className="text-[10px] text-slate-400 uppercase">Min</div>
                            <div className="text-sm font-semibold text-slate-700">{s?.min.toFixed(2) ?? '-'}</div>
                          </div>
                          <div>
                            <div className="text-[10px] text-slate-400 uppercase">Mean</div>
                            <div className="text-sm font-semibold text-slate-700">{s?.mean.toFixed(2) ?? '-'}</div>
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
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-slate-800 uppercase tracking-wider">Automated Judgement</h3>
                <button 
                  className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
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
                  <Plus className="w-3 h-3" /> Add Criteria
                </button>
              </div>
              
              {standards.length === 0 ? (
                <div className="text-sm text-slate-500 italic bg-slate-50 p-4 rounded-xl border border-slate-100">
                  No criteria defined.
                </div>
              ) : (
                <div className="space-y-3">
                  {standards.map((std, idx) => {
                    const result = evaluateStandard(std);
                    const isPending = !result;
                    
                    return (
                      <div key={std.id} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm relative overflow-hidden group">
                        {/* Status Indicator line */}
                        <div className={`absolute left-0 top-0 bottom-0 w-1 ${isPending ? 'bg-slate-300' : result.passed ? 'bg-green-500' : 'bg-red-500'}`} />
                        
                        <div className="flex items-start justify-between pl-3 gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                                {std.targetColumn || 'Not mapped'}
                              </span>
                              <span className="text-xs font-mono text-slate-500">
                                {conditionLabels[std.condition]} {std.value}
                              </span>
                            </div>
                            <p className="text-sm text-slate-700 mb-2">{std.description}</p>
                            
                            {!isPending && (
                              <div className="text-xs text-slate-500 mt-2 flex items-center gap-1">
                                Actual value: <span className="font-semibold text-slate-700">{result.actualValue.toFixed(4)}</span>
                              </div>
                            )}
                          </div>
                          
                          <div className="flex-shrink-0 flex items-center justify-center">
                            {isPending ? (
                              <div className="flex flex-col items-center text-slate-400">
                                <AlertCircle className="w-6 h-6 mb-1" />
                                <span className="text-[10px] font-medium uppercase tracking-wider">Unmapped</span>
                              </div>
                            ) : result.passed ? (
                              <div className="flex flex-col items-center text-green-600">
                                <CheckCircle2 className="w-6 h-6 mb-1" />
                                <span className="text-[10px] font-bold uppercase tracking-wider">Pass</span>
                              </div>
                            ) : (
                              <div className="flex flex-col items-center text-red-600">
                                <XCircle className="w-6 h-6 mb-1" />
                                <span className="text-[10px] font-bold uppercase tracking-wider">Fail</span>
                              </div>
                            )}
                          </div>
                        </div>
                        
                        {/* Edit controls (Simplified for prototype) */}
                        <div className="mt-3 pt-3 border-t border-slate-100 pl-3 grid grid-cols-3 gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <select 
                              className="text-xs border-slate-200 rounded p-1"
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
                              className="text-xs border-slate-200 rounded p-1"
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
                              className="text-xs border-slate-200 rounded p-1"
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
          <div className="flex flex-col h-full bg-slate-900 rounded-xl overflow-hidden relative">
            <div className="bg-slate-800 px-4 py-2 border-b border-slate-700 flex justify-between items-center">
               <div className="flex items-center gap-2">
                 <BookOpen className="w-4 h-4 text-slate-400" />
                 <span className="text-xs text-slate-300 font-medium">MIL-STD-810G.pdf</span>
               </div>
               <span className="text-[10px] bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded">Mock Viewer</span>
            </div>
            <div className="p-6 text-slate-300 text-sm font-serif leading-relaxed overflow-y-auto space-y-4">
              <h4 className="text-lg text-white font-bold mb-4">Method 500.6 Low Pressure (Altitude)</h4>
              <p>
                <strong>2.1.1 Procedure I - Storage.</strong> Use Procedure I for materiel transported or stored at high ground elevations or transported by air in its shipping/storage configuration.
              </p>
              <div className="bg-blue-900/30 p-3 rounded-lg border border-blue-500/30">
                <strong>Highlighted Criteria (Auto-Extracted):</strong><br/>
                "The maximum operational pressure must not exceed <span className="text-blue-300 font-bold bg-blue-900/50 px-1 rounded">100 bar</span> during the rapid decompression cycle."
              </div>
              <p>
                <strong>2.1.2 Procedure II - Operation.</strong> Use Procedure II to determine the performance of materiel under low pressure conditions.
              </p>
              <p>
                <em>Note: This is a simulated PDF viewer for the prototype. In a production environment, this would render the actual PDF document with bounding box highlights over the extracted criteria.</em>
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
