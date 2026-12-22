// File data terpisah untuk Piwwa•Hyustore
// Mudah diedit! Semua harga dalam ribuan (contoh: 45 = Rp45.000)

export const STORE_INFO = {
  name: 'Piwwa•Hyustore',
  shortTag: 'piwwa•hyustore',
  twitterUrl: 'https://x.com/hyustore_',
  twitterHandle: '@hyustore_',
  instagramUrl: 'https://instagram.com/tyunningv_',
  instagramHandle: '@tyunningv_',
  whatsappNumber: '6283111360855',
  whatsappDisplay: '0831-1136-0855',
  logoImage: '/assets/aistudio/2829e060-1097-4d8a-8dd3-49da030846b7_891bcac1.jpeg',
  bgImage: '/assets/aistudio/1105d0fc-04e4-4b09-8d4f-f1694f1645d9_5326a2a1.jpeg',
  padletTestiUrl: 'https://padlet.com/hyupiwwa/testimoni-piwwa-hyustore-s026map0hagnkorzmpnj',
  loyaltyCardStartImage: '/assets/aistudio/653ad2b2-56f8-48f3-a778-ff57d00fd0d0_e58b2bb8.jpeg',
  loyaltyCardFullImage: '/assets/aistudio/f6af5a82-436d-4219-9440-6c298cde9ff7_40de7638.jpeg',
};

export const LOYALTY_FREE_APPS = ['Viu', 'WeTV', 'Canva', 'YouTube'];

export const LOYALTY_MIN_ORDER_K = 25;

export const PAYMENT_METHODS = ['QRIS', 'DANA', 'GoPay', 'OVO', 'ShopeePay', 'Transfer Bank'];

export const STORE_RULES = [
  'Sebelum order tanyakan stok terlebih dahulu.',
  'Untuk menghindari HnR, payment di awal.',
  'Full garansi, amanah di Hyustore selama mengikuti peraturan.',
  'Payment: QRIS, DANA, GoPay, OVO, ShopeePay, Transfer Bank.',
  'Orderan diproses setelah kirim bukti transfer.',
  'Tidak ada refund, kecuali ada warning dari seller.',
  'Proses 5–30 menit, maksimal 1 jam.',
  'Claim garansi maksimal pengerjaan 3 hari.',
  'Dilarang mengotak-atik password, email, payment, dan lainnya. Melanggar denda 500k.',
];

export const CATEGORIES = [
  'Semua',
  'Streaming',
  'Anime & Asia',
  'Musik & Kreatif',
  'AI Tools',
];

const CHATGPT_NOTES = [
  'Harus login dalam 24 jam untuk memastikan akun aman; lebih dari 24 jam tidak ada garansi',
  'OTP fast',
  'Full garansi backfree dan disable',
  'Akun dari seller',
  'Private max 5 device',
  'Sharing dilarang pakai desktop app, GPT Work, dan Codex',
  'Pakai GPT Work, Codex, atau desktop app wajib beli plan private atau plan codex',
  'Setiap login harus OTP dan wajib info ke seller sebelum login',
];

const CLAUDE_NOTES = [
  'Wajib login pakai aplikasi Claude; login di web tidak dapat garansi',
  'Sharing hanya 1 device, Private max 3 device',
  'Simple tasks: OPUS 5 effort Low/Medium',
  'Complex tasks: OPUS 5 effort Medium/High',
  'Dilarang pakai effort Extra High/Max (hasilnya tidak beda jauh dari High tapi limit jauh lebih boros)',
  'Dilarang menyalakan usage credits; ketahuan wajib bayar 2x lipat',
];

/**
 * Daftar lengkap aplikasi & paket.
 * price: angka dalam ribuan (10 = Rp10.000 / 10k)
 */
export const APPS = [
  {
    id: 'netflix',
    name: 'Netflix',
    category: 'Streaming',
    subtitle: 'Nonton film & series kualitas HD/4K',
    plans: [
      {
        name: 'Sharing (1 profile 1 user)',
        durations: [
          { label: '3 hari', price: 10 },
          { label: '7 hari', price: 25 },
          { label: '14 hari', price: 30 },
          { label: '1 bln', price: 45 },
        ],
      },
      {
        name: 'Semi Private (2 user 1 device)',
        durations: [{ label: '1 bln', price: 55 }],
      },
      {
        name: 'Private',
        durations: [
          { label: '1 minggu', price: 60 },
          { label: '1 bln', price: 235 },
        ],
      },
    ],
  },
  {
    id: 'disney',
    name: 'Disney+ Hotstar',
    category: 'Streaming',
    subtitle: 'Disney, Marvel, Star Wars & drakor',
    plans: [
      {
        name: 'Anti Limit 3 User',
        durations: [
          { label: '1 hari', price: 6 },
          { label: '3 hari', price: 13 },
          { label: '5 hari', price: 18 },
          { label: '7 hari', price: 23 },
          { label: '1 bln Basic', price: 40 },
          { label: '1 bln Premium', price: 65 },
        ],
      },
      {
        name: '6 User',
        durations: [
          { label: '1 hari', price: 4 },
          { label: '3 hari', price: 10 },
          { label: '7 hari', price: 13 },
          { label: '1 bln Premium', price: 40 },
        ],
      },
      {
        name: 'Private',
        durations: [
          { label: '1 bln Basic', price: 100 },
          { label: '1 bln Premium', price: 160 },
        ],
      },
    ],
  },
  {
    id: 'loklok',
    name: 'LokLok',
    category: 'Anime & Asia',
    subtitle: 'Plan Standar bisa login di TV',
    note: 'Plan Standar bisa login di TV.',
    plans: [
      {
        name: 'Sharing 1 bln',
        durations: [
          { label: 'Basic', price: 23 },
          { label: 'Standar', price: 28 },
        ],
      },
      {
        name: 'Private 1 bln',
        durations: [
          { label: 'Basic', price: 53 },
          { label: 'Standar', price: 78 },
        ],
      },
    ],
  },
  {
    id: 'hbogo',
    name: 'HBOGO',
    category: 'Streaming',
    subtitle: 'Serial eksklusif HBO & film bioskop',
    plans: [
      {
        name: 'Sharing',
        durations: [{ label: '1 bln', price: 26 }],
      },
      {
        name: 'Private',
        durations: [{ label: '1 bln', price: 60 }],
      },
    ],
  },
  {
    id: 'wetv',
    name: 'WeTV',
    category: 'Anime & Asia',
    subtitle: 'Drama Asia & serial original WeTV',
    plans: [
      {
        name: 'Sharing',
        durations: [
          { label: '1 bln', price: 13 },
          { label: '3 bln', price: 26 },
        ],
      },
      {
        name: 'Private',
        durations: [
          { label: '1 bln', price: 38 },
          { label: '3 bln', price: 85 },
        ],
      },
      {
        name: 'Anti Limit',
        durations: [
          { label: '1 bln', price: 25 },
          { label: '3 bln', price: 48 },
        ],
      },
    ],
  },
  {
    id: 'iqiyi',
    name: 'iQIYI',
    category: 'Anime & Asia',
    subtitle: 'C-drama, anime & variety show populer',
    plans: [
      {
        name: 'Sharing',
        durations: [
          { label: '1 bln', price: 12 },
          { label: '3 bln', price: 20 },
          { label: '1 thn', price: 30 },
        ],
      },
      {
        name: 'Anti Limit',
        durations: [{ label: '1 bln', price: 22 }],
      },
      {
        name: 'Private',
        durations: [{ label: '1 bln', price: 37 }],
      },
    ],
  },
  {
    id: 'viu',
    name: 'Viu Anti Limit',
    category: 'Anime & Asia',
    subtitle: 'Drakor subtitle Indo tanpa batas',
    plans: [
      {
        name: 'Anti Limit',
        durations: [
          { label: '1 bln', price: 10 },
          { label: '2 bln', price: 15 },
          { label: '3 bln', price: 25 },
          { label: '6 bln', price: 30 },
          { label: '1 thn', price: 40 },
        ],
      },
    ],
  },
  {
    id: 'vidio',
    name: 'Vidio Platinum',
    category: 'Streaming',
    subtitle: 'Olahraga, serial lokal & hiburan lengkap',
    plans: [
      {
        name: 'All Device',
        durations: [
          { label: '1 bln Sharing 2u', price: 50 },
          { label: '1 bln Private', price: 75 },
        ],
      },
      {
        name: 'TV Only Private',
        durations: [
          { label: '1 bln', price: 25 },
          { label: '3 bln', price: 55 },
          { label: '6 bln', price: 80 },
          { label: '1 thn', price: 105 },
        ],
      },
      {
        name: 'Mobile Only',
        durations: [
          { label: '1 bln Sharing 2u', price: 25 },
          { label: '1 bln Private', price: 40 },
        ],
      },
    ],
  },
  {
    id: 'prime',
    name: 'Amazon Prime Mobile Only',
    category: 'Streaming',
    subtitle: 'Support all device, login TV order 2 slot',
    note: 'Support all device, login TV order 2 slot.',
    plans: [
      {
        name: 'Sharing',
        durations: [{ label: '1 bln', price: 18 }],
      },
      {
        name: 'Private',
        durations: [{ label: '1 bln', price: 30 }],
      },
    ],
  },
  {
    id: 'bstation',
    name: 'Bstation',
    category: 'Anime & Asia',
    subtitle: 'Streaming anime resmi subtitle Indonesia',
    plans: [
      {
        name: 'Sharing',
        durations: [
          { label: '1 bln', price: 13 },
          { label: '1 thn', price: 30 },
        ],
      },
      {
        name: 'Private',
        durations: [{ label: '1 bln', price: 45 }],
      },
    ],
  },
  {
    id: 'youku',
    name: 'Youku',
    category: 'Anime & Asia',
    subtitle: 'Koleksi drama China & film HD terbaru',
    plans: [
      {
        name: 'Sharing',
        durations: [
          { label: '1 bln', price: 15 },
          { label: '3 bln', price: 25 },
        ],
      },
      {
        name: 'Private',
        durations: [{ label: '1 bln', price: 35 }],
      },
    ],
  },
  {
    id: 'youtube',
    name: 'YouTube',
    category: 'Musik & Kreatif',
    subtitle: 'Nonton & dengar musik bebas iklan',
    plans: [
      {
        name: 'Individual Plan',
        durations: [
          { label: '1 bln', price: 25 },
          { label: '3 bln', price: 55 },
        ],
      },
      {
        name: 'Family Plan',
        durations: [
          { label: '1 bln', price: 10 },
          { label: '2 bln', price: 15 },
        ],
      },
      {
        name: 'Mix Plan',
        durations: [
          { label: '3 bln', price: 45 },
          { label: '5 bln', price: 55 },
          { label: '6 bln', price: 65 },
        ],
      },
    ],
  },
  {
    id: 'capcut',
    name: 'CapCut',
    category: 'Musik & Kreatif',
    subtitle: 'Akses template & efek pro edit video',
    plans: [
      {
        name: 'Sharing 2 user',
        durations: [
          { label: '7 hari', price: 15 },
          { label: '1 bln', price: 30 },
        ],
      },
      {
        name: 'Private',
        durations: [
          { label: '7 hari', price: 25 },
          { label: '1 bln', price: 55 },
        ],
      },
    ],
  },
  {
    id: 'canvapro',
    name: 'CanvaPro',
    category: 'Musik & Kreatif',
    subtitle: 'Member & Designer; pakai email customer, sistem invite',
    note: 'Member & Designer; pakai email customer, sistem invite. Email wajib diisi saat checkout.',
    requiresEmail: true,
    plans: [
      {
        name: 'Invite (Email Customer)',
        durations: [{ label: '1 bln', price: 15 }],
      },
    ],
  },
  {
    id: 'chatgpt-plus',
    name: 'ChatGPT Plus',
    category: 'AI Tools',
    subtitle: 'Akses GPT Plus cepat, OTP fast & bergaransi',
    specialNotesTitle: 'Catatan ChatGPT',
    specialNotes: CHATGPT_NOTES,
    plans: [
      {
        name: 'Sharing 3 User',
        durations: [
          { label: '1 hari', price: 17 },
          { label: '3 hari', price: 28 },
          { label: '7 hari', price: 30 },
          { label: '1 bln', price: 75 },
        ],
      },
      {
        name: 'Sharing 5 User',
        durations: [
          { label: '1 hari', price: 12 },
          { label: '3 hari', price: 18 },
          { label: '7 hari', price: 28 },
          { label: '1 bln', price: 55 },
        ],
      },
      {
        name: 'Private',
        durations: [
          { label: '7 hari', price: 90 },
          { label: '1 bln', price: 215 },
        ],
      },
    ],
  },
  {
    id: 'chatgpt-go',
    name: 'ChatGPT Go',
    category: 'AI Tools',
    subtitle: 'Alternatif hemat dengan OTP fast & garansi',
    specialNotesTitle: 'Catatan ChatGPT',
    specialNotes: CHATGPT_NOTES,
    plans: [
      {
        name: 'Sharing 5 User',
        durations: [
          { label: '1 hari', price: 8 },
          { label: '3 hari', price: 12 },
          { label: '7 hari', price: 18 },
          { label: '1 bln', price: 30 },
        ],
      },
      {
        name: 'Private',
        durations: [
          { label: '7 hari', price: 50 },
          { label: '1 bln', price: 75 },
        ],
      },
    ],
  },
  {
    id: 'claude-pro',
    name: 'Claude AI Pro',
    category: 'AI Tools',
    subtitle: 'Asisten AI pintar untuk tugas ringan & berat',
    specialNotesTitle: 'Catatan Claude',
    specialNotes: CLAUDE_NOTES,
    plans: [
      {
        name: 'Sharing 3 User',
        durations: [
          { label: '1 hari', price: 35 },
          { label: '3 hari', price: 55 },
          { label: '7 hari', price: 75 },
          { label: '1 bln', price: 160 },
        ],
      },
      {
        name: 'Sharing 2 User',
        durations: [
          { label: '1 hari', price: 45 },
          { label: '3 hari', price: 65 },
          { label: '7 hari', price: 95 },
          { label: '1 bln', price: 245 },
        ],
      },
      {
        name: 'Private',
        durations: [
          { label: '1 hari', price: 55 },
          { label: '3 hari', price: 95 },
          { label: '7 hari', price: 165 },
          { label: '1 bln', price: 390 },
        ],
      },
    ],
  },
];

export const formatPriceK = (priceInThousands) => `${priceInThousands}k`;

export const formatRupiah = (priceInThousands) => {
  const value = Math.round(Number(priceInThousands || 0) * 1000);
  return `Rp${value.toLocaleString('id-ID')}`;
};
