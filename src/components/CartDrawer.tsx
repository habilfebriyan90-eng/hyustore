import { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { LOYALTY_MIN_ORDER_K, PAYMENT_METHODS, STORE_INFO, formatPriceK, formatRupiah } from '../data.js';
import { AppLogo } from './AppLogo';
import type { CartItem } from '../types';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (key: string, delta: number) => void;
  onRemove: (key: string) => void;
  onClear: () => void;
  onJumpToRules: () => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function CartDrawer({
  open,
  onClose,
  items,
  onUpdateQty,
  onRemove,
  onClear,
  onJumpToRules,
}: CartDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0]);
  const [email, setEmail] = useState('');
  const [note, setNote] = useState('');
  const [agreedRules, setAgreedRules] = useState(false);
  const [copied, setCopied] = useState(false);
  const [touched, setTouched] = useState(false);

  const hasCanvaPro = useMemo(
    () => items.some((item) => item.requiresEmail || item.appId === 'canvapro'),
    [items],
  );

  const totalK = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.qty, 0),
    [items],
  );

  const totalQty = useMemo(
    () => items.reduce((sum, item) => sum + item.qty, 0),
    [items],
  );

  const trimmedName = customerName.trim();
  const trimmedEmail = email.trim();
  const trimmedNote = note.trim();

  const errors = useMemo(() => {
    const list: string[] = [];
    if (items.length === 0) list.push('Keranjang masih kosong.');
    if (!trimmedName) list.push('Nama wajib diisi.');
    if (hasCanvaPro && !trimmedEmail) {
      list.push('Email wajib diisi karena kamu memesan CanvaPro (sistem invite).');
    } else if (trimmedEmail && !EMAIL_REGEX.test(trimmedEmail)) {
      list.push('Format email belum valid.');
    }
    if (!agreedRules) list.push('Centang "Sudah membaca ketentuan" terlebih dahulu.');
    return list;
  }, [items.length, trimmedName, hasCanvaPro, trimmedEmail, agreedRules]);

  const isValid = errors.length === 0;

  const orderMessage = useMemo(() => {
    const itemLines = items
      .map(
        (item, idx) =>
          `${idx + 1}. ${item.appName} — ${item.planName} (${item.durationLabel}) x${item.qty} = ${formatPriceK(
            item.price * item.qty,
          )} (${formatRupiah(item.price * item.qty)})`,
      )
      .join('\n');

    const parts = [
      `Halo kak ${STORE_INFO.name}! Mau order aplikasi premium nih:`,
      '',
      `Nama: ${trimmedName || '-'}`,
      `Metode Bayar: ${paymentMethod}`,
    ];

    if (trimmedEmail || hasCanvaPro) {
      parts.push(`Email: ${trimmedEmail || '-'}`);
    }

    parts.push('', 'Daftar Pesanan:', itemLines || '-', '', `Total: ${formatRupiah(totalK)} (${formatPriceK(totalK)})`);

    if (trimmedNote) {
      parts.push(`Catatan: ${trimmedNote}`);
    }

    if (totalK >= LOYALTY_MIN_ORDER_K) {
      parts.push('Loyalty Card: Total >= 25k, sekalian klaim +1 stamp Loyalty Card Piwwa ya kak!');
    }

    parts.push('', 'Sudah membaca ketentuan toko ya kak. Apakah stoknya masih tersedia? Terima kasih!');

    return parts.join('\n');
  }, [items, trimmedName, paymentMethod, trimmedEmail, hasCanvaPro, totalK, trimmedNote]);

  const whatsappUrl = `https://wa.me/${STORE_INFO.whatsappNumber}?text=${encodeURIComponent(orderMessage)}`;

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(orderMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored silently if clipboard API blocked
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-stretch sm:justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Keranjang Belanja"
    >
      {/* Backdrop */}
      <button
        type="button"
        onClick={onClose}
        className="fixed inset-0 bg-[#2E1A35]/45 backdrop-blur-xs cursor-pointer"
        aria-label="Tutup keranjang"
      />

      {/* Drawer / Bottom Sheet */}
      <div className="relative z-10 w-full sm:max-w-md max-h-[90vh] sm:max-h-full bg-[#FFFBFD] rounded-t-3xl sm:rounded-t-none sm:rounded-l-3xl shadow-2xl border-t-2 sm:border-t-0 sm:border-l-2 border-[#F5C6DF] flex flex-col overflow-hidden">
        {/* Grab handle on mobile */}
        <div className="sm:hidden pt-2.5 flex justify-center">
          <div className="w-10 h-1.5 rounded-full bg-[#F3B8D8]" />
        </div>

        {/* Header */}
        <div className="px-5 py-3.5 flex items-center justify-between border-b border-[#F8D8E9] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-2xl bg-[#FCE7F3] text-[#D63C85] flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#2E1A35] leading-tight">
                Keranjang
              </h2>
              <p className="text-xs text-[#634C6B] tabular-nums">
                {totalQty} item · Total {formatRupiah(totalK)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {items.length > 0 && (
              <button
                type="button"
                onClick={onClear}
                className="px-2.5 py-1.5 rounded-xl text-xs font-semibold text-[#B5266A] hover:bg-[#FCE7F3] transition-colors cursor-pointer"
              >
                Kosongkan
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center text-[#634C6B] hover:bg-[#FCE7F3] hover:text-[#2E1A35] transition-colors cursor-pointer"
              aria-label="Tutup keranjang"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {items.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <div className="mx-auto h-14 w-14 rounded-3xl bg-[#FDF2F8] border border-[#FBCFE8] flex items-center justify-center text-[#D63C85]">
                <ShoppingBag className="w-7 h-7" aria-hidden="true" />
              </div>
              <p className="font-display text-lg font-bold text-[#2E1A35]">
                Keranjang kamu masih kosong
              </p>
              <p className="text-xs text-[#634C6B] max-w-xs mx-auto leading-relaxed">
                Yuk pilih aplikasi favoritmu di pricelist, terus tambahin ke sini untuk order cepat lewat WhatsApp!
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-2 px-5 py-2.5 rounded-2xl bg-[#D63C85] text-white text-xs font-bold hover:bg-[#B5266A] transition-colors cursor-pointer"
              >
                Lihat Pricelist
              </button>
            </div>
          ) : (
            <>
              {/* Item list */}
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.key}
                    className="rounded-2xl bg-white border border-[#F5D6E6] p-3 flex items-start gap-3"
                  >
                    <AppLogo appId={item.appId} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-[#2E1A35] leading-snug truncate">
                            {item.appName}
                          </h3>
                          <p className="text-[11px] text-[#634C6B] leading-snug">
                            {item.planName} · {item.durationLabel}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemove(item.key)}
                          className="min-h-[32px] min-w-[32px] -mr-1 -mt-1 rounded-lg flex items-center justify-center text-[#9E7BA0] hover:text-[#DC2626] hover:bg-red-50 transition-colors cursor-pointer"
                          aria-label={`Hapus ${item.appName}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center gap-1 bg-[#FDF2F8] border border-[#FBCFE8] rounded-xl p-0.5">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, -1)}
                            className="h-7 w-7 rounded-lg flex items-center justify-center text-[#9D174D] hover:bg-white transition-colors cursor-pointer"
                            aria-label={`Kurangi jumlah ${item.appName}`}
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="min-w-[24px] text-center text-xs font-bold text-[#2E1A35] tabular-nums">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, 1)}
                            className="h-7 w-7 rounded-lg flex items-center justify-center text-[#9D174D] hover:bg-white transition-colors cursor-pointer"
                            aria-label={`Tambah jumlah ${item.appName}`}
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="text-right tabular-nums">
                          <div className="text-xs font-bold text-[#2E1A35]">
                            {formatRupiah(item.price * item.qty)}
                          </div>
                          <div className="text-[10.5px] text-[#634C6B]">
                            {formatPriceK(item.price)} / item
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Order form */}
              <div className="space-y-3.5 pt-2 border-t border-[#F7D7E7]">
                <h3 className="font-display text-base font-bold text-[#2E1A35]">
                  Data Pemesanan
                </h3>

                <div>
                  <label htmlFor="order-name" className="block text-xs font-semibold text-[#4A2545] mb-1">
                    Nama <span className="text-[#D63C85]">*</span>
                  </label>
                  <input
                    id="order-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Contoh: Nadia"
                    className="w-full min-h-[42px] px-3.5 rounded-2xl bg-white border border-[#EFC7DD] text-sm text-[#2E1A35] placeholder:text-[#9F82A8] focus:outline-none focus:ring-2 focus:ring-[#F472B6]"
                  />
                </div>

                <div>
                  <span className="block text-xs font-semibold text-[#4A2545] mb-1.5">
                    Metode Pembayaran <span className="text-[#D63C85]">*</span>
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {PAYMENT_METHODS.map((method) => {
                      const active = paymentMethod === method;
                      return (
                        <button
                          key={method}
                          type="button"
                          onClick={() => setPaymentMethod(method)}
                          className={`min-h-[40px] px-3 py-2 rounded-2xl text-xs font-bold transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#2563EB] text-white shadow-sm'
                              : 'bg-[#F0F9FF] text-[#1E40AF] border border-[#BAE6FD] hover:bg-[#E0F2FE]'
                          }`}
                        >
                          {method}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label htmlFor="order-email" className="block text-xs font-semibold text-[#4A2545] mb-1">
                    Email {hasCanvaPro ? <span className="text-[#D63C85]">* (Wajib untuk CanvaPro)</span> : <span className="text-[#7E6486] font-normal">(opsional)</span>}
                  </label>
                  <input
                    id="order-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={hasCanvaPro ? 'Masukkan email akun Canva kamu' : 'contoh@email.com'}
                    className={`w-full min-h-[42px] px-3.5 rounded-2xl bg-white border text-sm text-[#2E1A35] placeholder:text-[#9F82A8] focus:outline-none focus:ring-2 focus:ring-[#F472B6] ${
                      hasCanvaPro && !trimmedEmail && touched ? 'border-[#DC2626]' : 'border-[#EFC7DD]'
                    }`}
                  />
                </div>

                <div>
                  <label htmlFor="order-note" className="block text-xs font-semibold text-[#4A2545] mb-1">
                    Catatan <span className="text-[#7E6486] font-normal">(opsional)</span>
                  </label>
                  <textarea
                    id="order-note"
                    rows={2}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Contoh: mau login di TV, atau request jam aktif..."
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#EFC7DD] text-sm text-[#2E1A35] placeholder:text-[#9F82A8] focus:outline-none focus:ring-2 focus:ring-[#F472B6] resize-none"
                  />
                </div>

                <label className="flex items-start gap-2.5 p-3 rounded-2xl bg-[#FFF5F9] border border-[#F9CEE2] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreedRules}
                    onChange={(e) => setAgreedRules(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded accent-[#D63C85] shrink-0"
                  />
                  <span className="text-xs text-[#4A2545] leading-relaxed">
                    Sudah membaca{' '}
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onJumpToRules();
                      }}
                      className="font-bold text-[#B5266A] underline underline-offset-2 cursor-pointer"
                    >
                      ketentuan sebelum membeli
                    </button>{' '}
                    dan siap mengikuti peraturan toko.
                  </span>
                </label>

                {touched && !isValid && (
                  <div className="rounded-2xl bg-red-50 border border-red-200 p-3 text-xs text-red-800 space-y-1">
                    {errors.map((err) => (
                      <p key={err}>• {err}</p>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer CTA */}
        {items.length > 0 && (
          <div className="px-5 py-4 bg-white border-t border-[#F6CEE2] space-y-2.5 shrink-0">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-[#634C6B]">Total Pembayaran</span>
              <span className="font-display text-xl font-bold text-[#2E1A35] tabular-nums">
                {formatRupiah(totalK)}
              </span>
            </div>

            {totalK >= LOYALTY_MIN_ORDER_K && (
              <div className="rounded-xl bg-[#FEFCE8] border border-[#FDE68A] px-3 py-1.5 text-[11px] font-bold text-[#854D0E] text-center">
                Orderan ini dapat +1 stamp Loyalty Card Piwwa!
              </div>
            )}

            {isValid ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-md shadow-green-200 transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                Order via WhatsApp
              </a>
            ) : (
              <button
                type="button"
                onClick={() => setTouched(true)}
                className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-[#D63C85] hover:bg-[#B5266A] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                Order via WhatsApp
              </button>
            )}

            <button
              type="button"
              onClick={handleCopyMessage}
              className="w-full min-h-[38px] px-3 py-2 rounded-xl bg-[#F0F9FF] hover:bg-[#E0F2FE] text-[#1E40AF] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  Format order tersalin!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  Salin format pesan order
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
