import { useEffect, useMemo, useState } from 'react';
import { Award, Gift, MessageCircle, Sparkles } from 'lucide-react';
import { LOYALTY_FREE_APPS, LOYALTY_MIN_ORDER_K, STORE_INFO, formatRupiah } from '../data.js';
import { BowSvg, HeartSvg } from './PastelDecor';

const LOYALTY_STORAGE_KEY = 'piwwa_hyustore_loyalty_stamps_v1';

type ClaimType = 'register' | 'add_stamp' | 'disc10' | 'free1' | 'disc25';

const CLAIM_OPTIONS: { id: ClaimType; label: string; minStamps: number }[] = [
  { id: 'register', label: 'Daftar Loyalty Card', minStamps: 0 },
  { id: 'add_stamp', label: 'Klaim +1 Stamp (Min. 25k)', minStamps: 0 },
  { id: 'disc10', label: 'Klaim Diskon 10% (Stamp 4)', minStamps: 4 },
  { id: 'free1', label: 'Klaim Free 1 Apk (Stamp 7)', minStamps: 7 },
  { id: 'disc25', label: 'Klaim Diskon 25% (Stamp 10)', minStamps: 10 },
];

export function LoyaltyCardSection() {
  const [previewMode, setPreviewMode] = useState<'start' | 'full'>('start');
  const [stamps, setStamps] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(LOYALTY_STORAGE_KEY) || '1');
      if (Number.isNaN(saved)) return 1;
      return Math.min(10, Math.max(0, Math.round(saved)));
    } catch {
      return 1;
    }
  });
  const [customerName, setCustomerName] = useState('');
  const [claimType, setClaimType] = useState<ClaimType>('register');
  const [freeApp, setFreeApp] = useState<string>(LOYALTY_FREE_APPS[0]);

  useEffect(() => {
    try {
      localStorage.setItem(LOYALTY_STORAGE_KEY, String(stamps));
    } catch {
      // Ignore storage errors
    }
  }, [stamps]);

  const handleToggleStamp = (index: number) => {
    const clickedNum = index + 1;
    setStamps((prev) => (prev === clickedNum ? clickedNum - 1 : clickedNum));
  };

  const whatsappMessage = useMemo(() => {
    const cleanName = customerName.trim() || '-';
    const header = `Halo kak ${STORE_INFO.name}! Aku mau info / klaim Loyalty Card Piwwa nih:`;

    let requestLine = 'Permintaan: Daftar Loyalty Card Piwwa';
    if (claimType === 'add_stamp') {
      requestLine = `Permintaan: Klaim +1 Stamp (sudah order minimal ${formatRupiah(LOYALTY_MIN_ORDER_K)})`;
    } else if (claimType === 'disc10') {
      requestLine = 'Permintaan: Klaim Reward Stamp 4 — Diskon 10%';
    } else if (claimType === 'free1') {
      requestLine = `Permintaan: Klaim Reward Stamp 7 — Free 1 Apk (Pilihan: ${freeApp})`;
    } else if (claimType === 'disc25') {
      requestLine = 'Permintaan: Klaim Reward Stamp 10 — Diskon 25%';
    }

    return [
      header,
      '',
      `Nama: ${cleanName}`,
      `Jumlah Stamp Sekarang: ${stamps}/10`,
      requestLine,
      '',
      'Mohon dibantu cek & validasi stamp-nya ya kak. Terima kasih!',
    ].join('\n');
  }, [customerName, claimType, freeApp, stamps]);

  const waUrl = `https://wa.me/${STORE_INFO.whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`;

  const currentImage =
    previewMode === 'full' ? STORE_INFO.loyaltyCardFullImage : STORE_INFO.loyaltyCardStartImage;

  const unlockedRewardText =
    stamps >= 10
      ? 'Diskon 25% siap diklaim!'
      : stamps >= 7
      ? 'Free 1 Apk siap diklaim!'
      : stamps >= 4
      ? 'Diskon 10% siap diklaim!'
      : `${4 - stamps} stamp lagi untuk Diskon 10%`;

  return (
    <section id="loyalty" className="scroll-mt-24 relative pastel-card rounded-3xl p-4 sm:p-6 space-y-5">
      <BowSvg className="w-11 h-7 absolute -top-3.5 right-6 drop-shadow-xs pointer-events-none animate-bow-wiggle" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-2xl bg-[#FEF3C7] border border-[#FDE68A] text-[#B45309] flex items-center justify-center shrink-0 animate-float-badge">
            <Award className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-bold text-[#D63C85] tracking-wide">
              Program Member Setia
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2E1A35] leading-tight">
              Loyalty Card Piwwa
            </h2>
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 bg-[#FFF7ED] border border-[#FED7AA] text-[#9A3412] rounded-full px-3.5 py-1.5 text-xs font-bold self-start sm:self-auto">
          <Gift className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Min. order {formatRupiah(LOYALTY_MIN_ORDER_K)} = 1 stamp</span>
        </div>
      </div>

      {/* Main 2-column content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Loyalty Card Visual + Preview Toggle + Rules */}
        <div className="lg:col-span-6 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#634C6B]">
              Tampilan Kartu
            </span>
            <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#FDF2F8] border border-[#FBCFE8]">
              <button
                type="button"
                onClick={() => setPreviewMode('start')}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  previewMode === 'start'
                    ? 'bg-[#D63C85] text-white shadow-xs'
                    : 'text-[#9D174D] hover:bg-white/70'
                }`}
              >
                Awal (1 Stamp)
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode('full')}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  previewMode === 'full'
                    ? 'bg-[#D63C85] text-white shadow-xs'
                    : 'text-[#9D174D] hover:bg-white/70'
                }`}
              >
                Full (10 Stamp)
              </button>
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden border-2 border-[#F8C8DC] shadow-sm bg-[#FFF4F8]">
            <img
              src={currentImage}
              alt={
                previewMode === 'full'
                  ? 'Loyalty Card Piwwa penuh 10 stamp'
                  : 'Loyalty Card Piwwa dengan 1 stamp pertama'
              }
              referrerPolicy="no-referrer"
              className="w-full h-auto object-cover"
            />
          </div>

          {/* Rewards & S&K summary */}
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-2xl bg-[#FFF5F9] border border-[#F9CEE2] p-2.5 text-center">
              <div className="text-[10.5px] font-bold text-[#9D174D]">Stamp 4</div>
              <div className="font-display text-sm sm:text-base font-bold text-[#2E1A35]">Diskon 10%</div>
            </div>
            <div className="rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD] p-2.5 text-center">
              <div className="text-[10.5px] font-bold text-[#1E40AF]">Stamp 7</div>
              <div className="font-display text-sm sm:text-base font-bold text-[#2E1A35]">Free 1 Apk</div>
            </div>
            <div className="rounded-2xl bg-[#FEFCE8] border border-[#FDE68A] p-2.5 text-center">
              <div className="text-[10.5px] font-bold text-[#92400E]">Stamp 10</div>
              <div className="font-display text-sm sm:text-base font-bold text-[#2E1A35]">Diskon 25%</div>
            </div>
          </div>

          <p className="text-xs text-[#634C6B] leading-relaxed">
            Pilihan Free 1 Apk: <strong className="text-[#2E1A35]">{LOYALTY_FREE_APPS.join(', ')}</strong>. Validasi &amp; stempel resmi dikonfirmasi oleh admin melalui WhatsApp setelah pembayaran.
          </p>
        </div>

        {/* Right: Interactive Stamp Tracker + Auto WhatsApp Form */}
        <div className="lg:col-span-6 rounded-3xl bg-gradient-to-br from-[#FFF9FC] via-white to-[#F0F9FF] border border-[#F4CCE0] p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-bold text-[#2E1A35]">
                Catatan Stamp Kamu
              </h3>
              <p className="text-xs text-[#634C6B]">
                Klik angka anak ayam sesuai stamp yang sudah kamu punya
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#FEF08A] text-[#713F12] text-xs font-extrabold tabular-nums shrink-0">
              {stamps}/10
            </span>
          </div>

          {/* 10 clickable chick stamps */}
          <div className="grid grid-cols-5 gap-2">
            {Array.from({ length: 10 }).map((_, idx) => {
              const num = idx + 1;
              const filled = num <= stamps;
              const milestone =
                num === 4 ? '10%' : num === 7 ? 'Free' : num === 10 ? '25%' : null;
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => handleToggleStamp(idx)}
                  aria-label={`Set stamp ke ${num}${milestone ? `, hadiah ${milestone}` : ''}`}
                  className={`relative min-h-[54px] rounded-2xl border-2 flex flex-col items-center justify-center transition-all cursor-pointer active:scale-95 ${
                    filled
                      ? 'bg-[#FEF08A] border-[#F59E0B] text-[#713F12] shadow-xs'
                      : 'bg-white border-dashed border-[#F3BBD6] text-[#9F82A8] hover:border-[#EC4899]'
                  }`}
                >
                  <span className="text-base leading-none" aria-hidden="true">
                    {filled ? '🐥' : '🤍'}
                  </span>
                  <span className="text-[10px] font-bold mt-0.5 tabular-nums">{num}</span>
                  {milestone && (
                    <span className="absolute -bottom-2 px-1.5 py-0.2 rounded-full bg-[#E11D48] text-white text-[8.5px] font-bold leading-tight whitespace-nowrap">
                      {milestone}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="pt-1 flex items-center gap-1.5 text-xs font-bold text-[#9D174D]">
            <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{unlockedRewardText}</span>
          </div>

          {/* WhatsApp Auto Form */}
          <div className="space-y-3 pt-3 border-t border-[#F4D2E4]">
            <div>
              <label htmlFor="loyalty-name" className="block text-xs font-semibold text-[#4A2545] mb-1">
                Nama kamu
              </label>
              <input
                id="loyalty-name"
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Contoh: Piwwa / Nadia"
                className="w-full min-h-[42px] px-3.5 rounded-2xl bg-white border border-[#EFC7DD] text-sm text-[#2E1A35] placeholder:text-[#9F82A8] focus:outline-none focus:ring-2 focus:ring-[#F472B6]"
              />
            </div>

            <div>
              <label htmlFor="loyalty-claim" className="block text-xs font-semibold text-[#4A2545] mb-1">
                Mau ngapain?
              </label>
              <select
                id="loyalty-claim"
                value={claimType}
                onChange={(e) => setClaimType(e.target.value as ClaimType)}
                className="w-full min-h-[42px] px-3.5 rounded-2xl bg-white border border-[#EFC7DD] text-sm text-[#2E1A35] focus:outline-none focus:ring-2 focus:ring-[#F472B6]"
              >
                {CLAIM_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {claimType === 'free1' && (
              <div>
                <span className="block text-xs font-semibold text-[#4A2545] mb-1.5">
                  Pilih Aplikasi Gratis (Reward Stamp 7)
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {LOYALTY_FREE_APPS.map((app) => {
                    const active = freeApp === app;
                    return (
                      <button
                        key={app}
                        type="button"
                        onClick={() => setFreeApp(app)}
                        className={`min-h-[38px] px-2.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#2563EB] text-white shadow-xs'
                            : 'bg-[#EFF6FF] text-[#1E40AF] border border-[#BFDBFE] hover:bg-[#DBEAFE]'
                        }`}
                      >
                        {app}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-md shadow-green-200 transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Kirim / Klaim via WhatsApp</span>
            </a>

            <p className="text-[11px] text-[#634C6B] flex items-center justify-center gap-1 text-center">
              <HeartSvg className="w-3.5 h-3.5 shrink-0" />
              <span>Otomatis membuka WhatsApp dengan pesan stamp &amp; reward kamu</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
