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

const COLORS = ['#0066b1', '#1c69d4', '#e22718', '#0653b6', '#ffffff', '#bbbbbb'];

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

  const chartData = useMemo(() => {
    let sourceData = data;
    if (data.length > 5000) {
      // Simple downsampling for prototype
      const step = Math.ceil(data.length / 5000);
      sourceData = data.filter((_, i) => i % step === 0);
    }
    
    // Ensure the mapped axes are parsed as numbers if possible
    return sourceData.map(item => {
      const formattedItem = { ...item };
      
      const parseValue = (val: any) => {
        if (typeof val === 'number') return val;
        if (typeof val === 'string') {
          const cleaned = val.replace(/,/g, '').trim();
          if (cleaned === '') return null;
          const num = Number(cleaned);
          return isNaN(num) ? val : num;
        }
        return val;
      };

      if (xAxis) {
        formattedItem[xAxis] = parseValue(formattedItem[xAxis]);
      }
      yAxes.forEach(y => {
        formattedItem[y] = parseValue(formattedItem[y]);
      });
      
      return formattedItem;
    });
  }, [data, xAxis, yAxes]);

  return (
    <div className="bg-[var(--color-surface-card)] rounded-none border border-[var(--color-hairline)] flex flex-col overflow-hidden h-full">
      <div className="px-6 py-4 border-b border-[var(--color-hairline)] flex items-center justify-between bg-[var(--color-canvas)]">
        <div className="flex items-center gap-3">
          <Settings2 className="w-5 h-5 text-white" />
          <h2 className="text-[18px] font-bold text-white uppercase tracking-wider">Dynamic X-Y Mapping</h2>
        </div>
      </div>
      
      {/* Mapping Controls */}
      <div className="p-6 border-b border-[var(--color-hairline)] bg-[var(--color-surface-card)] space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <label className="text-[14px] font-bold text-white uppercase tracking-[1.5px] block">X-Axis (Independent Variable)</label>
            <select 
              className="w-full bg-[var(--color-canvas)] border border-[var(--color-hairline)] text-white text-[16px] font-light rounded-none focus:ring-0 focus:border-white block p-3 outline-none transition-colors"
              value={xAxis}
              onChange={(e) => onXAxisChange(e.target.value)}
            >
              <option value="" disabled>Select X-Axis</option>
              {columns.map(col => (
                <option key={col} value={col}>{col}</option>
              ))}
            </select>
          </div>
          
          <div className="space-y-3">
            <label className="text-[14px] font-bold text-white uppercase tracking-[1.5px] block">Y-Axes (Multiple Selection)</label>
            <div className="relative">
              <div className="w-full bg-[var(--color-canvas)] border border-[var(--color-hairline)] p-3 max-h-32 overflow-y-auto flex flex-wrap gap-2">
                {columns.map(col => {
                  const isSelected = yAxes.includes(col);
                  return (
                    <button
                      key={col}
                      onClick={() => handleYAxisToggle(col)}
                      className={`px-4 py-2 rounded-none text-[14px] font-bold uppercase tracking-[1.5px] transition-colors border ${
                        isSelected 
                          ? 'bg-white border-white text-black' 
                          : 'bg-transparent border-[var(--color-hairline)] text-white hover:border-white'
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
      <div className="p-6 flex-1 w-full" style={{ minHeight: 400 }}>
        {xAxis && yAxes.length > 0 ? (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart
              data={chartData}
              margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-hairline)" />
              <XAxis 
                dataKey={xAxis} 
                tick={{ fontSize: 12, fill: 'var(--color-body-text)' }} 
                tickLine={false}
                axisLine={{ stroke: 'var(--color-hairline)' }}
              />
              <YAxis 
                tick={{ fontSize: 12, fill: 'var(--color-body-text)' }} 
                tickLine={false}
                axisLine={{ stroke: 'var(--color-hairline)' }}
              />
              <Tooltip 
                contentStyle={{ 
                  borderRadius: '0px', 
                  border: '1px solid var(--color-hairline)', 
                  backgroundColor: 'var(--color-surface-card)',
                  color: 'white'
                }}
                itemStyle={{ color: 'white' }}
                labelStyle={{ fontWeight: 700, color: 'white', marginBottom: '8px', textTransform: 'uppercase' }}
              />
              <Legend wrapperStyle={{ paddingTop: '20px', color: 'var(--color-body-text)' }} />
              {yAxes.map((y, index) => (
                <Line 
                  key={y}
                  type="monotone" 
                  dataKey={y} 
                  stroke={COLORS[index % COLORS.length]} 
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 6, strokeWidth: 0, fill: COLORS[index % COLORS.length] }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-[var(--color-muted)]">
            <Maximize2 className="w-8 h-8 mb-4 opacity-50" />
            <p className="uppercase tracking-[1.5px] font-bold text-[14px]">Select axes to render graph</p>
          </div>
        )}
      </div>
    </div>
  );
}
