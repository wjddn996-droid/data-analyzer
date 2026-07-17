import React, { useMemo } from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';
import { Settings2, Maximize2 } from 'lucide-react';
import { DataPoint } from '../types';

interface ChartPanelProps {
  data: DataPoint[];
  columns: string[];
  xAxis: string;
  yAxes: string[];
  onXAxisChange: (val: string) => void;
  onYAxesChange: (vals: string[]) => void;
}

const COLORS = ['#2563eb', '#dc2626', '#16a34a', '#d97706', '#9333ea', '#0891b2'];

export default function ChartPanel({ 
  data, 
  columns, 
  xAxis, 
  yAxes, 
  onXAxisChange, 
  onYAxesChange 
}: ChartPanelProps) {

  const handleYAxisToggle = (col: string) => {
    if (yAxes.includes(col)) {
      onYAxesChange(yAxes.filter(y => y !== col));
    } else {
      onYAxesChange([...yAxes, col]);
    }
  };

  // Sample data to improve rendering performance if data is huge
  // Recharts can be slow with >10000 points, but for this prototype we'll assume it's okay,
  // or we can just slice it if it's too big.
  const chartData = useMemo(() => {
    if (data.length > 5000) {
      // Simple downsampling for prototype
      const step = Math.ceil(data.length / 5000);
      return data.filter((_, i) => i % step === 0);
    }
    return data;
  }, [data]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden h-full">
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
        <div className="flex items-center gap-2">
          <Settings2 className="w-5 h-5 text-slate-500" />
          <h2 className="font-semibold text-slate-800">Dynamic X-Y Mapping</h2>
        </div>
      </div>
      
      {/* Mapping Controls */}
      <div className="p-5 border-b border-slate-100 bg-white space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 block">X-Axis (Independent Variable)</label>
            <select 
              className="w-full bg-slate-50 border border-slate-200 text-slate-700 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5 outline-none transition-all"
              value={xAxis}
              onChange={(e) => onXAxisChange(e.target.value)}
            >
              <option value="" disabled>Select X-Axis</option>
              {columns.map(col => (
                <option key={col} value={col}>{col}</option>
              ))}
            </select>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 block">Y-Axes (Multiple Selection)</label>
            <div className="relative">
              <div className="w-full bg-slate-50 border border-slate-200 text-slate-700 text-sm rounded-lg p-2 max-h-32 overflow-y-auto flex flex-wrap gap-2">
                {columns.map(col => {
                  const isSelected = yAxes.includes(col);
                  return (
                    <button
                      key={col}
                      onClick={() => handleYAxisToggle(col)}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors border ${
                        isSelected 
                          ? 'bg-blue-100 border-blue-200 text-blue-700' 
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {col}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Chart Area */}
      <div className="p-5 flex-1 min-h-[400px]">
        {xAxis && yAxes.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis 
                dataKey={xAxis} 
                tick={{ fontSize: 12, fill: '#64748b' }} 
                tickLine={false}
                axisLine={{ stroke: '#cbd5e1' }}
                type="number"
                domain={['auto', 'auto']}
              />
              <YAxis 
                tick={{ fontSize: 12, fill: '#64748b' }} 
                tickLine={false}
                axisLine={{ stroke: '#cbd5e1' }}
              />
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)' }}
                labelStyle={{ fontWeight: 600, color: '#0f172a', marginBottom: '4px' }}
              />
              <Legend wrapperStyle={{ paddingTop: '20px' }} />
              {yAxes.map((y, index) => (
                <Line 
                  key={y}
                  type="monotone" 
                  dataKey={y} 
                  stroke={COLORS[index % COLORS.length]} 
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
            <Maximize2 className="w-8 h-8 mb-2 opacity-20" />
            <p>Select axes to render graph</p>
          </div>
        )}
      </div>
    </div>
  );
}
