import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { Category } from '../types';
import { CategoryIcon } from './CategoryIcon';

interface CategoryBarProps {
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (categoryId: string) => void;
}

/** Kartu kategori dengan ilustrasi; `id: 'all'` = semua kategori. */
export const CategoryBar: React.FC<CategoryBarProps> = ({ categories, selectedCategory, onSelectCategory }) => (
  <section id="kategori" className="scroll-mt-24 rounded-2xl border border-line bg-surface p-5 sm:p-6 text-left">
    <div className="flex items-start justify-between gap-4">
      <div>
        <h2 className="text-base font-bold text-ink">Kategori Populer</h2>
        <p className="text-xs text-muted mt-0.5">Jelajahi berdasarkan kategori favorit Anda</p>
      </div>
      <button
        type="button"
        onClick={() => onSelectCategory('all')}
        className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary-hover cursor-pointer shrink-0"
      >
        Lihat Semua <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </div>

    <div className="mt-5 flex gap-3 overflow-x-auto no-scrollbar pb-1">
      {categories.map((category) => {
        const isSelected = selectedCategory === category.id;
        return (
          <button
            key={category.id}
            type="button"
            onClick={() => onSelectCategory(category.id)}
            aria-pressed={isSelected}
            className={`group shrink-0 w-28 sm:w-32 flex flex-col items-center gap-2 rounded-2xl border px-3 py-4 transition-all cursor-pointer ${
              isSelected
                ? 'border-primary bg-primary-soft ring-2 ring-primary/15'
                : 'border-line bg-surface hover:border-primary/40 hover:shadow-md hover:shadow-primary/5'
            }`}
          >
            <span className="w-14 h-14 rounded-2xl bg-canvas flex items-center justify-center group-hover:scale-105 transition-transform">
              <CategoryIcon iconName={category.icon_name} className="w-11 h-11" />
            </span>
            <span className={`text-xs font-semibold text-center leading-tight ${isSelected ? 'text-primary' : 'text-ink'}`}>
              {category.name}
            </span>
            {category.CategoryCount !== undefined && (
              <span className="text-[10px] text-muted">{category.CategoryCount} produk</span>
            )}
          </button>
        );
      })}
    </div>
  </section>
);
