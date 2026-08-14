export type StockCategory =
  | 'main'
  | 'edge'
  | 'stair'
  | 'tMolding'
  | 'reducer'
  | 'endCap'
  | 'stairNose'
  | 'quarterRound';

export type ProductField =
  | 'stock'
  | 'edgeStock'
  | 'stairStock'
  | 'tMolding'
  | 'reducer'
  | 'endCap'
  | 'stairNose'
  | 'quarterRound';

export type Product = {
  id: string;
  name: string;
  stock?: number;
  edgeStock?: number;
  stairStock?: number;
  tMolding?: number;
  reducer?: number;
  endCap?: number;
  stairNose?: number;
  quarterRound?: number;
  note?: string;
  unit?: string;
  sqftPerUnit?: number;
  createdTime?: number;
};

export type StockLog = {
  id?: string;
  name: string;
  type: 'in' | 'out';
  qty: number;
  category: StockCategory;
  operator: string;
  unit?: string;
  time: string;
};

export type OrderLine = {
  name: string;
  qty: number;
  unit?: string;
};

export type Order = {
  id: string;
  customer: string;
  note?: string;
  sales?: string;
  products: OrderLine[];
  status?: string;
  time: string;
};

export const CATEGORY_FIELD: Record<StockCategory, ProductField> = {
  main: 'stock',
  edge: 'edgeStock',
  stair: 'stairStock',
  tMolding: 'tMolding',
  reducer: 'reducer',
  endCap: 'endCap',
  stairNose: 'stairNose',
  quarterRound: 'quarterRound',
};

export const CATEGORIES: StockCategory[] = [
  'main',
  'edge',
  'stair',
  'tMolding',
  'reducer',
  'endCap',
  'stairNose',
  'quarterRound',
];

export function isLowStock(p: Product) {
  return {
    stock: (p.stock || 0) < 100,
    edge: (p.edgeStock || 0) < 5,
    stair: (p.stairStock || 0) < 5,
  };
}

export function totalSqft(p: Product) {
  return (p.stock || 0) * (p.sqftPerUnit || 0);
}

export function parseMm(note?: string): number | null {
  if (!note) return null;
  const m = note.match(/(\d+(?:\.\d+)?)\s*mm/i);
  if (!m) return null;
  const n = parseFloat(m[1]);
  return Number.isFinite(n) ? n : null;
}

export function thicknessLabel(note?: string): string | null {
  const n = parseMm(note);
  if (n == null) return null;
  return `${n}mm`;
}
