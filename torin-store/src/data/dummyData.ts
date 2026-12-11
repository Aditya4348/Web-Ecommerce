import type { Category } from '../types';

export const CATEGORIES: Category[] = [
  { id: 'all', name: 'Semua Kategori', icon_name: 'LayoutGrid', CategoryCount: 12 },
  { id: 'elektronik', name: 'Elektronik & Audio', icon_name: 'Laptop', CategoryCount: 4 },
  { id: 'fashion-pria', name: 'Pakaian Pria', icon_name: 'Shirt', CategoryCount: 3 },
  { id: 'fashion-wanita', name: 'Pakaian Wanita', icon_name: 'Sparkles', CategoryCount: 2 },
  { id: 'aksesoris', name: 'Aksesoris & Jam', icon_name: 'Watch', CategoryCount: 2 },
  { id: 'sepatu', name: 'Alas Kaki', icon_name: 'Footprints', CategoryCount: 3 },
  { id: 'perabot', name: 'Interior & Meja', icon_name: 'Armchair', CategoryCount: 2 },
];
