export interface DataPoint {
  [key: string]: string | number | null;
}

export interface StandardCriteria {
  id: string;
  targetColumn: string;
  condition: 'MAX_GREATER_THAN' | 'MAX_LESS_THAN' | 'MIN_GREATER_THAN' | 'MIN_LESS_THAN' | 'MEAN_GREATER_THAN' | 'MEAN_LESS_THAN';
  value: number;
  description: string;
}

export interface ColumnStats {
  max: number;
  min: number;
  mean: number;
}
