export type Page = 'home' | 'atlas' | 'game' | 'results' | 'performance' | 'admin' | 'account';
export type CategoryId = 'A1' | 'A2' | 'B1' | 'B2' | 'B3' | 'B4' | 'B5' | 'B6' | 'B7';
export interface Category { id: CategoryId; name: string; group: 'Convencional' | 'Atípico'; description: string; features: string; comparison: string }
