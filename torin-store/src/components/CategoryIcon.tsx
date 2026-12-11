import React from 'react';
import { Footprints, LayoutGrid, Package } from 'lucide-react';
import headphones from '../assets/category-headphones.png';
import shirt from '../assets/category-shirt.png';
import earbuds from '../assets/category-earbuds.png';
import computer from '../assets/category-computer.png';

/** Ikon 3D per `icon_name` kategori dari backend. */
const ILLUSTRATIONS: Record<string, string> = {
  Laptop: headphones,
  Shirt: shirt,
  Watch: earbuds,
  Armchair: computer,
};

/** Kategori tanpa ilustrasi memakai ikon garis dengan warna aksen. */
const FALLBACK_ICONS: Record<string, React.ElementType> = {
  Footprints,
  LayoutGrid,
};

export const CategoryIcon: React.FC<{ iconName: string; className?: string }> = ({ iconName, className = 'w-10 h-10' }) => {
  const src = ILLUSTRATIONS[iconName];
  if (src) {
    return <img src={src} alt="" aria-hidden="true" className={`${className} object-contain`} />;
  }
  const Icon = FALLBACK_ICONS[iconName] ?? Package;
  return (
    <span className={`${className} flex items-center justify-center`} aria-hidden="true">
      <Icon className="w-3/4 h-3/4 text-primary" strokeWidth={1.8} />
    </span>
  );
};
