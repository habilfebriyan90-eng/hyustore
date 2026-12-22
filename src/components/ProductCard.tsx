import { useState } from 'react';
import { Check, ChevronDown, ChevronUp, Info, ShoppingBag } from 'lucide-react';
import { AppLogo } from './AppLogo';
import { formatPriceK, formatRupiah } from '../data.js';
import type { AppItem } from '../types';

interface ProductCardProps {
  app: AppItem;
  onAddToCart: (payload: {
    appId: string;
    appName: string;
    planName: string;
    durationLabel: string;
    price: number;
    requiresEmail?: boolean;
  }) => void;
}

export function ProductCard({ app, onAddToCart }: ProductCardProps) {
  const [planIndex, setPlanIndex] = useState(0);
  const [durationIndex, setDurationIndex] = useState(0);
  const [showNotes, setShowNotes] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const selectedPlan = app.plans[planIndex] ?? app.plans[0];
  const selectedDuration = selectedPlan.durations[durationIndex] ?? selectedPlan.durations[0];

  const handlePlanChange = (idx: number) => {
    setPlanIndex(idx);
    setDurationIndex(0);
  };

  const handleAdd = () => {
    onAddToCart({
      appId: app.id,
      appName: app.name,
      planName: selectedPlan.name,
      durationLabel: selectedDuration.label,
      price: selectedDuration.price,
      requiresEmail: app.requiresEmail,
    });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  const hasSpecialNotes = Boolean(app.specialNotes && app.specialNotes.length > 0);

  return (
    <article className="pastel-card rounded-3xl p-4 sm:p-5 flex flex-col h-full transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_14px_34px_-12px_rgba(214,60,133,0.28)]">
      {/* Header row with authentic app logo + name */}
      <div className="flex items-start gap-3">
        <AppLogo appId={app.id} size="md" />
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-semibold text-[#2563EB] tracking-wide">
            {app.category}
          </div>
          <h3 className="font-display text-lg font-bold text-[#2E1A35] leading-snug">
            {app.name}
          </h3>
          <p className="text-xs text-[#634C6B] mt-0.5 leading-relaxed">
            {app.subtitle}
          </p>
        </div>
      </div>

      {/* Short inline note (LokLok, Amazon Prime, CanvaPro) */}
      {app.note && (
        <div className="mt-3 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] px-3 py-2 text-xs text-[#1E3A8A] flex items-start gap-2">
          <Info className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#2563EB]" aria-hidden="true" />
          <span className="leading-relaxed">{app.note}</span>
        </div>
      )}

      {/* Plan selector */}
      <div className="mt-4">
        <div className="text-[11px] font-bold text-[#634C6B] mb-2">
          Pilih Paket
        </div>
        <div className="flex flex-wrap gap-1.5">
          {app.plans.map((plan, idx) => {
            const active = idx === planIndex;
            return (
              <button
                key={plan.name}
                type="button"
                onClick={() => handlePlanChange(idx)}
                className={`min-h-[34px] px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#D63C85] text-white shadow-sm'
                    : 'bg-[#FDF2F8] text-[#6B214A] border border-[#FBCFE8] hover:bg-[#FCE7F3]'
                }`}
              >
                {plan.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Duration & price selector */}
      <div className="mt-3.5">
        <div className="text-[11px] font-bold text-[#634C6B] mb-2">
          Pilih Durasi / Varian
        </div>
        <div className="flex flex-wrap gap-1.5">
          {selectedPlan.durations.map((dur, idx) => {
            const active = idx === durationIndex;
            return (
              <button
                key={dur.label}
                type="button"
                onClick={() => setDurationIndex(idx)}
                className={`min-h-[36px] px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 tabular-nums ${
                  active
                    ? 'bg-[#2563EB] text-white shadow-sm'
                    : 'bg-[#F0F9FF] text-[#1E40AF] border border-[#BAE6FD] hover:bg-[#E0F2FE]'
                }`}
              >
                <span>{dur.label}</span>
                <span aria-hidden="true" className={active ? 'text-sky-200' : 'text-sky-400'}>·</span>
                <span className="font-bold">{formatPriceK(dur.price)}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Expandable notes for ChatGPT & Claude */}
      {hasSpecialNotes && (
        <div className="mt-3.5 rounded-2xl bg-[#FFF5F9] border border-[#F9CEE2] overflow-hidden">
          <button
            type="button"
            onClick={() => setShowNotes((prev) => !prev)}
            className="w-full px-3 py-2 flex items-center justify-between text-xs font-bold text-[#9D174D] hover:bg-[#FCE7F3]/60 transition-colors cursor-pointer"
            aria-expanded={showNotes}
          >
            <span className="flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              {app.specialNotesTitle || 'Catatan Penting'}
            </span>
            {showNotes ? (
              <ChevronUp className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
          </button>
          {showNotes && (
            <ul className="px-3.5 pb-3 pt-1 space-y-1.5 text-[11.5px] leading-relaxed text-[#4A2545] list-disc pl-6">
              {app.specialNotes!.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Spacer pushes price + CTA neatly to card bottom */}
      <div className="mt-auto pt-4 flex items-center justify-between gap-3 border-t border-[#F7D7E7] mt-4">
        <div>
          <div className="text-[11px] font-medium text-[#634C6B]">Harga</div>
          <div className="font-display text-xl font-bold text-[#2E1A35] tabular-nums leading-tight">
            {formatRupiah(selectedDuration.price)}
          </div>
        </div>
        <button
          type="button"
          onClick={handleAdd}
          className={`min-h-[44px] px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 active:scale-[0.97] ${
            justAdded
              ? 'bg-[#059669] text-white shadow-sm'
              : 'bg-[#D63C85] text-white hover:bg-[#B5266A] shadow-sm shadow-pink-300/60'
          }`}
        >
          {justAdded ? (
            <>
              <Check className="w-4 h-4" aria-hidden="true" />
              Ditambahkan!
            </>
          ) : (
            <>
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              Tambah ke Keranjang
            </>
          )}
        </button>
      </div>
    </article>
  );
}
