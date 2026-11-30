'use client';

import React from 'react';

interface EmptyCrewStateProps {
  icon: string;
  title: string;
  description: string;
  ctaLabel?: string;
  onAction: () => void;
}

export function EmptyCrewState({
  icon,
  title,
  description,
  ctaLabel = 'Find My Ride →',
  onAction,
}: EmptyCrewStateProps) {
  return (
    <div className="bg-white rounded-3xl p-6 border border-[#E6E9EF] shadow-sm text-center space-y-3">
      <div className="w-11 h-11 rounded-2xl bg-[#FBF6EC] border border-[#C89D54]/40 text-[#0D1F3C] font-extrabold text-sm flex items-center justify-center mx-auto">
        {icon}
      </div>
      <h2 className="text-base font-bold text-[#0D1F3C]">{title}</h2>
      <p className="text-xs text-[#5C667A] leading-relaxed">{description}</p>
      <button
        type="button"
        onClick={onAction}
        className="w-full bg-[#0D1F3C] hover:bg-[#162E54] text-white text-xs font-bold py-3 rounded-2xl transition cursor-pointer"
      >
        {ctaLabel}
      </button>
    </div>
  );
}
