import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  addDoc,
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from 'firebase/firestore';
import { ExternalLink, Heart, Loader2, Send, Star } from 'lucide-react';
import { APPS, STORE_INFO } from '../data.js';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type { Testimonial } from '../types';

const COOLDOWN_KEY = 'piwwa_hyustore_last_testi_ts';
const LAST_SIGNATURE_KEY = 'piwwa_hyustore_last_testi_sig';
const COOLDOWN_MS = 30_000;
const MAX_COMMENT = 300;
const MAX_NAME = 50;

function formatRelativeDate(date: Date | null): string {
  if (!date) return 'Baru saja';
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(date);
  } catch {
    return 'Baru saja';
  }
}

interface TestimonialsSectionProps {
  availableApps?: { id: string; name: string }[];
}

export function TestimonialsSection({ availableApps }: TestimonialsSectionProps = {}) {
  const appOptions = availableApps && availableApps.length > 0 ? availableApps : APPS;
  const [reviews, setReviews] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [appName, setAppName] = useState<string>(appOptions[0].name);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  useEffect(() => {
    const path = 'testimonials';
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const next: Testimonial[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          const ts = data.createdAt;
          const dateVal =
            ts && typeof ts.toDate === 'function' ? (ts.toDate() as Date) : null;
          return {
            id: docSnap.id,
            name: String(data.name ?? ''),
            app: String(data.app ?? ''),
            rating: Number(data.rating ?? 0),
            comment: String(data.comment ?? ''),
            createdAt: dateVal,
          };
        });
        setReviews(next);
        setLoading(false);
        setLoadError(null);
      },
      (error) => {
        setLoading(false);
        setLoadError('Gagal memuat testimoni. Coba muat ulang halaman sebentar lagi.');
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch {
          // Error logged by handleFirestoreError; keep UI friendly
        }
      },
    );

    return unsubscribe;
  }, []);

  const { averageRating, totalCount } = useMemo(() => {
    if (reviews.length === 0) return { averageRating: 0, totalCount: 0 };
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return {
      averageRating: sum / reviews.length,
      totalCount: reviews.length,
    };
  }, [reviews]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setFormError(null);
    setSubmitSuccess(false);

    const cleanName = name.trim();
    const cleanComment = comment.trim();

    if (!cleanName) {
      setFormError('Nama kamu wajib diisi ya.');
      return;
    }
    if (cleanName.length > MAX_NAME) {
      setFormError(`Nama maksimal ${MAX_NAME} karakter.`);
      return;
    }
    if (!appOptions.some((a) => a.name === appName)) {
      setFormError('Pilih aplikasi yang valid dari daftar.');
      return;
    }
    if (rating < 1 || rating > 5) {
      setFormError('Klik rating bintang 1–5 terlebih dahulu.');
      return;
    }
    if (cleanComment.length < 3) {
      setFormError('Ulasan minimal 3 karakter ya.');
      return;
    }
    if (cleanComment.length > MAX_COMMENT) {
      setFormError(`Ulasan maksimal ${MAX_COMMENT} karakter.`);
      return;
    }

    // Prevent duplicate / rapid spam submits
    try {
      const lastTs = Number(localStorage.getItem(COOLDOWN_KEY) || '0');
      const lastSig = localStorage.getItem(LAST_SIGNATURE_KEY) || '';
      const currentSig = `${cleanName.toLowerCase()}|${appName}|${rating}|${cleanComment.toLowerCase()}`;

      if (currentSig === lastSig) {
        setFormError('Ulasan yang sama sudah terkirim sebelumnya. Terima kasih!');
        return;
      }
      if (Date.now() - lastTs < COOLDOWN_MS) {
        const waitSec = Math.ceil((COOLDOWN_MS - (Date.now() - lastTs)) / 1000);
        setFormError(`Tunggu ${waitSec} detik sebelum kirim testimoni lagi ya.`);
        return;
      }
    } catch {
      // Ignore storage access errors
    }

    setSubmitting(true);
    const path = 'testimonials';
    try {
      await addDoc(collection(db, path), {
        name: cleanName,
        app: appName,
        rating: Math.round(rating),
        comment: cleanComment,
        createdAt: serverTimestamp(),
      });

      try {
        localStorage.setItem(COOLDOWN_KEY, String(Date.now()));
        localStorage.setItem(
          LAST_SIGNATURE_KEY,
          `${cleanName.toLowerCase()}|${appName}|${rating}|${cleanComment.toLowerCase()}`,
        );
      } catch {
        // Ignore storage errors
      }

      setName('');
      setRating(0);
      setHoverRating(0);
      setComment('');
      setSubmitSuccess(true);
    } catch (error) {
      setFormError('Maaf, gagal mengirim testimoni. Cek koneksi lalu coba lagi.');
      try {
        handleFirestoreError(error, OperationType.CREATE, path);
      } catch {
        // Already logged
      }
    } finally {
      setSubmitting(false);
    }
  };

  const activeStar = hoverRating || rating;

  return (
    <section id="testimoni" className="scroll-mt-24 space-y-5">
      {/* Section Header + Live Rating Summary */}
      <div className="pastel-card rounded-3xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs font-bold text-[#2563EB] tracking-wide">
              Ulasan Asli Pelanggan
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2E1A35] mt-0.5">
              Testimoni Piwwa•Hyustore
            </h2>
            <p className="text-xs sm:text-sm text-[#634C6B] mt-1">
              Tersimpan permanen &amp; bisa dibaca semua pengunjung. Tanpa ulasan palsu!
            </p>
            <a
              href={STORE_INFO.padletTestiUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 min-h-[38px] px-4 py-2 rounded-full bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] text-[#1E40AF] text-xs font-bold transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Lihat Testimoni di Padlet</span>
            </a>
          </div>

          <div className="flex items-center gap-3.5 bg-[#FFF5F9] border border-[#F8CDE2] rounded-2xl px-4 py-3 shrink-0">
            <div className="font-display text-3xl font-bold text-[#B5266A] tabular-nums leading-none">
              {totalCount > 0 ? averageRating.toFixed(1) : '0.0'}
            </div>
            <div>
              <div className="flex items-center gap-0.5" aria-label={`Rata-rata ${averageRating.toFixed(1)} dari 5 bintang`}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-4 h-4 ${
                      star <= Math.round(averageRating)
                        ? 'fill-[#F59E0B] text-[#F59E0B]'
                        : 'fill-transparent text-[#D8B4C9]'
                    }`}
                  />
                ))}
              </div>
              <div className="text-[11px] font-semibold text-[#634C6B] mt-0.5 tabular-nums">
                {totalCount} ulasan{totalCount >= 100 ? '+' : ''}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Layout grid: Form + Reviews */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Form Card */}
        <form
          onSubmit={handleSubmit}
          className="pastel-card rounded-3xl p-5 sm:p-6 lg:col-span-5 space-y-4"
          noValidate
        >
          <div>
            <h3 className="font-display text-lg font-bold text-[#2E1A35]">
              Kirim Testimoni Kamu
            </h3>
            <p className="text-xs text-[#634C6B] mt-0.5">
              Sudah order di Piwwa•Hyustore? Yuk ceritakan pengalamanmu!
            </p>
          </div>

          <div>
            <label htmlFor="testi-name" className="block text-xs font-semibold text-[#4A2545] mb-1">
              Nama <span className="text-[#D63C85]">*</span>
            </label>
            <input
              id="testi-name"
              type="text"
              maxLength={MAX_NAME}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nama atau panggilan kamu"
              className="w-full min-h-[42px] px-3.5 rounded-2xl bg-white border border-[#EFC7DD] text-sm text-[#2E1A35] placeholder:text-[#9F82A8] focus:outline-none focus:ring-2 focus:ring-[#F472B6]"
            />
          </div>

          <div>
            <label htmlFor="testi-app" className="block text-xs font-semibold text-[#4A2545] mb-1">
              Aplikasi yang dibeli <span className="text-[#D63C85]">*</span>
            </label>
            <select
              id="testi-app"
              value={appName}
              onChange={(e) => setAppName(e.target.value)}
              className="w-full min-h-[42px] px-3.5 rounded-2xl bg-white border border-[#EFC7DD] text-sm text-[#2E1A35] focus:outline-none focus:ring-2 focus:ring-[#F472B6]"
            >
              {appOptions.map((app) => (
                <option key={app.id} value={app.name}>
                  {app.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#4A2545] mb-1.5">
              Rating <span className="text-[#D63C85]">*</span>
            </span>
            <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Pilih rating bintang">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  role="radio"
                  aria-checked={rating === star}
                  aria-label={`${star} bintang`}
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="min-h-[44px] min-w-[44px] rounded-2xl bg-[#FFF5F9] border border-[#FBCFE8] flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
                >
                  <Star
                    className={`w-6 h-6 transition-colors ${
                      star <= activeStar
                        ? 'fill-[#F59E0B] text-[#F59E0B]'
                        : 'fill-transparent text-[#D6AEC4]'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="testi-comment" className="text-xs font-semibold text-[#4A2545]">
                Ulasan <span className="text-[#D63C85]">*</span>
              </label>
              <span
                className={`text-[11px] font-semibold tabular-nums ${
                  comment.length >= MAX_COMMENT ? 'text-[#DC2626]' : 'text-[#634C6B]'
                }`}
              >
                {comment.length}/{MAX_COMMENT}
              </span>
            </div>
            <textarea
              id="testi-comment"
              rows={3}
              maxLength={MAX_COMMENT}
              value={comment}
              onChange={(e) => setComment(e.target.value.slice(0, MAX_COMMENT))}
              placeholder="Contoh: Admin ramah banget, proses cepat dan amanah!"
              className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#EFC7DD] text-sm text-[#2E1A35] placeholder:text-[#9F82A8] focus:outline-none focus:ring-2 focus:ring-[#F472B6] resize-none"
            />
          </div>

          {formError && (
            <div className="rounded-2xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-800">
              {formError}
            </div>
          )}

          {submitSuccess && (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-semibold text-emerald-800">
              Terima kasih! Testimoni kamu sudah tayang untuk semua pengunjung.
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#D63C85] hover:bg-[#B5266A] disabled:opacity-60 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                Mengirim...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" aria-hidden="true" />
                Kirim Testimoni
              </>
            )}
          </button>

          <p className="text-[11px] text-[#634C6B] leading-relaxed text-center">
            Ulasan yang dikirim tidak dapat diubah atau dihapus demi menjaga keaslian testi.
          </p>
        </form>

        {/* Reviews List */}
        <div className="lg:col-span-7 space-y-3">
          {loading ? (
            <div className="pastel-card rounded-3xl p-10 text-center text-sm text-[#634C6B] flex flex-col items-center gap-2">
              <Loader2 className="w-6 h-6 animate-spin text-[#D63C85]" aria-hidden="true" />
              <span>Memuat testimoni pelanggan...</span>
            </div>
          ) : loadError ? (
            <div className="pastel-card rounded-3xl p-6 text-center text-sm text-red-700">
              {loadError}
            </div>
          ) : reviews.length === 0 ? (
            <div className="pastel-card rounded-3xl p-10 text-center space-y-2.5">
              <div className="mx-auto h-14 w-14 rounded-3xl bg-[#FDF2F8] border border-[#FBCFE8] flex items-center justify-center text-[#D63C85]">
                <Heart className="w-7 h-7" aria-hidden="true" />
              </div>
              <h3 className="font-display text-xl font-bold text-[#2E1A35]">
                Jadi yang pertama kasih testi
              </h3>
              <p className="text-xs sm:text-sm text-[#634C6B] max-w-xs mx-auto leading-relaxed">
                Belum ada ulasan masuk. Setelah order, tulis ulasan kamu di formulir sebelah supaya pembeli lain makin yakin!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {reviews.map((review) => (
                <article
                  key={review.id}
                  className="pastel-card rounded-3xl p-4 flex flex-col gap-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="font-display text-base font-bold text-[#2E1A35] truncate">
                        {review.name}
                      </h4>
                      <div className="text-[11px] font-medium text-[#634C6B]">
                        {review.app} <span aria-hidden="true">·</span>{' '}
                        {formatRelativeDate(review.createdAt)}
                      </div>
                    </div>
                    <div
                      className="flex items-center gap-0.5 shrink-0 pt-0.5"
                      aria-label={`Rating ${review.rating} dari 5`}
                    >
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-3.5 h-3.5 ${
                            star <= review.rating
                              ? 'fill-[#F59E0B] text-[#F59E0B]'
                              : 'fill-transparent text-[#E5C9DA]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-[#3F2647] leading-relaxed break-words">
                    “{review.comment}”
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
