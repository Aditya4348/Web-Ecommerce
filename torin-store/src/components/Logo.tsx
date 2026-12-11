import React from 'react';

export const Logo: React.FC<{ compact?: boolean }> = ({ compact }) => (
  <span className="flex items-center gap-2.5">
    <span className="w-9 h-9 rounded-xl bg-ink text-white flex items-center justify-center font-extrabold text-base">M</span>
    {!compact && <span className="font-extrabold text-lg tracking-tight text-ink">MiniShop</span>}
  </span>
);
