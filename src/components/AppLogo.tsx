/**
 * Logo SVG aplikasi premium yang terinspirasi gaya ikon asli
 * sesuai sheet referensi (Netflix, Disney+, LokLok, HBO, WeTV, iQIYI, Viu, Vidio, Prime Video, Bstation, Youku, YouTube, CapCut, Canva, ChatGPT, Claude).
 */
export function AppLogo({ appId, size = 'md' }: { appId: string; size?: 'sm' | 'md' | 'lg' }) {
  const dims =
    size === 'sm' ? 'h-9 w-9 rounded-xl' : size === 'lg' ? 'h-14 w-14 rounded-2xl' : 'h-12 w-12 rounded-[14px]';

  const base = `${dims} shrink-0 overflow-hidden shadow-sm flex items-center justify-center select-none`;

  switch (appId) {
    case 'netflix':
      return (
        <div className={`${base} bg-[#111111]`} aria-hidden="true">
          <svg viewBox="0 0 64 64" className="h-full w-full p-2.5">
            <path d="M18 8h10v48l-10 1V8z" fill="#B20710" />
            <path d="M36 8h10v49l-10-1V8z" fill="#B20710" />
            <path d="M18 8h10l18 48.5-10-.5L18 8z" fill="#E50914" />
          </svg>
        </div>
      );

    case 'disney':
      return (
        <div
          className={`${base}`}
          style={{ background: 'linear-gradient(150deg, #062849 0%, #0D6E7A 58%, #109394 100%)' }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 64 64" className="h-full w-full">
            <path
              d="M12 31C20 14 44 12 52 29"
              fill="none"
              stroke="#7CE7E5"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <text
              x="32"
              y="33"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="11.5"
              fontWeight="700"
              fontFamily="Georgia, serif"
            >
              Disney+
            </text>
            <text
              x="32"
              y="46"
              textAnchor="middle"
              fill="#D4F9F7"
              fontSize="9.5"
              fontWeight="700"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              hotstar
            </text>
          </svg>
        </div>
      );

    case 'loklok':
      return (
        <div
          className={`${base}`}
          style={{ background: 'linear-gradient(135deg, #D91AF2 0%, #6D28D9 65%, #3B82F6 100%)' }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 64 64" className="h-full w-full">
            <text
              x="32"
              y="36"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="12.5"
              fontWeight="800"
              letterSpacing="0.5"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              LOKLOK
            </text>
            <rect x="18" y="42" width="28" height="3" rx="1.5" fill="#FDE68A" />
          </svg>
        </div>
      );

    case 'hbogo':
      return (
        <div className={`${base} bg-white border border-slate-200`} aria-hidden="true">
          <svg viewBox="0 0 64 64" className="h-full w-full">
            <text
              x="32"
              y="30"
              textAnchor="middle"
              fill="#111111"
              fontSize="19"
              fontWeight="900"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              HBO
            </text>
            <circle cx="43" cy="23.5" r="3" fill="#FFFFFF" />
            <text
              x="32"
              y="47"
              textAnchor="middle"
              fill="#111111"
              fontSize="14.5"
              fontWeight="800"
              letterSpacing="1.2"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              GO
            </text>
          </svg>
        </div>
      );

    case 'wetv':
      return (
        <div className={`${base} bg-white border border-slate-200`} aria-hidden="true">
          <svg viewBox="0 0 64 64" className="h-full w-full">
            <path d="M18 14L48 29L18 44V14Z" fill="#22C55E" opacity="0.92" />
            <path d="M18 14L38 24L18 35V14Z" fill="#F59E0B" />
            <path d="M18 24L44 29L18 44V24Z" fill="#3B82F6" opacity="0.88" />
            <circle cx="26" cy="29" r="3.2" fill="#FFFFFF" />
            <text
              x="32"
              y="55"
              textAnchor="middle"
              fill="#1F2937"
              fontSize="10.5"
              fontWeight="800"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              WeTV
            </text>
          </svg>
        </div>
      );

    case 'iqiyi':
      return (
        <div className={`${base} bg-[#00BE06]`} aria-hidden="true">
          <svg viewBox="0 0 64 64" className="h-full w-full">
            <text
              x="32"
              y="38"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="16.5"
              fontWeight="900"
              letterSpacing="0.3"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              iQIYI
            </text>
          </svg>
        </div>
      );

    case 'viu':
      return (
        <div className={`${base} bg-[#FF005C]`} aria-hidden="true">
          <svg viewBox="0 0 64 64" className="h-full w-full p-2.5">
            <path
              d="M15 19c4 0 7 4 10 12 2.5 7 4.5 13 7 13 4 0 11-16 14-24 1.5-4 4.5-3 3.5 1.5C46 34 39 50 32 50c-6 0-10-8-14-18-2-5-4-8-6-9-2-1-1-4 3-4z"
              fill="#FFFFFF"
            />
            <circle cx="48" cy="18" r="4.5" fill="#FDE047" />
          </svg>
        </div>
      );

    case 'vidio':
      return (
        <div className={`${base} bg-[#ED1C24]`} aria-hidden="true">
          <svg viewBox="0 0 64 64" className="h-full w-full">
            <circle cx="32" cy="32" r="21" fill="none" stroke="#FFFFFF" strokeWidth="3.2" />
            <text
              x="32"
              y="38"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="17"
              fontWeight="900"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              V
            </text>
            <circle cx="44" cy="21" r="3" fill="#FFFFFF" />
          </svg>
        </div>
      );

    case 'prime':
      return (
        <div className={`${base} bg-[#00A8E1]`} aria-hidden="true">
          <svg viewBox="0 0 64 64" className="h-full w-full">
            <text
              x="32"
              y="27"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="12.5"
              fontWeight="800"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              prime
            </text>
            <text
              x="32"
              y="39"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="11.5"
              fontWeight="700"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              video
            </text>
            <path
              d="M17 45c9 6.5 21 6.5 30 0"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <path d="M44 43l4 2-2 4" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        </div>
      );

    case 'bstation':
      return (
        <div className={`${base} bg-[#00AEEC]`} aria-hidden="true">
          <svg viewBox="0 0 64 64" className="h-full w-full p-2">
            <line x1="22" y1="12" x2="29" y2="21" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" />
            <line x1="42" y1="12" x2="35" y2="21" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" />
            <rect x="11" y="21" width="42" height="31" rx="8" fill="#FFFFFF" />
            <circle cx="24" cy="34" r="3" fill="#00AEEC" />
            <circle cx="40" cy="34" r="3" fill="#00AEEC" />
            <path d="M27 42c2.5 2.5 7.5 2.5 10 0" fill="none" stroke="#00AEEC" strokeWidth="2.6" strokeLinecap="round" />
          </svg>
        </div>
      );

    case 'youku':
      return (
        <div className={`${base} bg-white border border-slate-200`} aria-hidden="true">
          <svg viewBox="0 0 64 64" className="h-full w-full">
            <path d="M21 15l24 14-24 14V15z" fill="#00A8FF" opacity="0.92" />
            <path d="M21 15l13 7.6L21 31V15z" fill="#FF2B67" />
            <path d="M21 31l24-2-24 14V31z" fill="#FFD100" opacity="0.88" />
            <text
              x="32"
              y="55"
              textAnchor="middle"
              fill="#1E293B"
              fontSize="10"
              fontWeight="800"
              letterSpacing="0.5"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              YOUKU
            </text>
          </svg>
        </div>
      );

    case 'youtube':
      return (
        <div className={`${base} bg-white border border-slate-200`} aria-hidden="true">
          <svg viewBox="0 0 64 64" className="h-full w-full p-2">
            <rect x="6" y="16" width="52" height="32" rx="9" fill="#FF0000" />
            <path d="M27 24l14 8-14 8V24z" fill="#FFFFFF" />
          </svg>
        </div>
      );

    case 'capcut':
      return (
        <div className={`${base} bg-white border border-slate-200`} aria-hidden="true">
          <svg viewBox="0 0 64 64" className="h-full w-full p-2.5">
            <path d="M10 18l44 26v-7L10 11v7z" fill="#111111" />
            <path d="M10 46l44-26v7L10 53v-7z" fill="#111111" />
            <rect x="10" y="18" width="28" height="28" rx="4" fill="none" stroke="#111111" strokeWidth="4.2" />
          </svg>
        </div>
      );

    case 'canvapro':
      return (
        <div
          className={`${base}`}
          style={{ background: 'linear-gradient(135deg, #00C4CC 0%, #3B82F6 50%, #7D2AE8 100%)' }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 64 64" className="h-full w-full">
            <text
              x="32"
              y="38"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="16"
              fontWeight="700"
              fontStyle="italic"
              fontFamily="Georgia, serif"
            >
              Canva
            </text>
          </svg>
        </div>
      );

    case 'chatgpt-plus':
    case 'chatgpt-go':
      return (
        <div
          className={`${base} ${
            appId === 'chatgpt-go'
              ? 'bg-[#F0F9FF] border border-sky-200'
              : 'bg-white border border-slate-200'
          }`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 64 64" className="h-full w-full p-2.5">
            <g
              fill="none"
              stroke={appId === 'chatgpt-go' ? '#0284C7' : '#111111'}
              strokeWidth="3.2"
              strokeLinejoin="round"
            >
              <circle cx="32" cy="21" r="10" />
              <circle cx="42" cy="27" r="10" />
              <circle cx="42" cy="38" r="10" />
              <circle cx="32" cy="43" r="10" />
              <circle cx="22" cy="38" r="10" />
              <circle cx="22" cy="27" r="10" />
            </g>
            <circle
              cx="32"
              cy="32"
              r="7.5"
              fill={appId === 'chatgpt-go' ? '#F0F9FF' : '#FFFFFF'}
            />
          </svg>
        </div>
      );

    case 'claude-pro':
      return (
        <div className={`${base} bg-[#FAF6F0] border border-orange-100`} aria-hidden="true">
          <svg viewBox="0 0 64 64" className="h-full w-full p-2.5">
            <g stroke="#D97757" strokeWidth="4.2" strokeLinecap="round">
              <line x1="32" y1="9" x2="32" y2="55" />
              <line x1="9" y1="32" x2="55" y2="32" />
              <line x1="15.5" y1="15.5" x2="48.5" y2="48.5" />
              <line x1="48.5" y1="15.5" x2="15.5" y2="48.5" />
              <line x1="23" y1="11" x2="41" y2="53" />
              <line x1="41" y1="11" x2="23" y2="53" />
              <line x1="11" y1="23" x2="53" y2="41" />
              <line x1="11" y1="41" x2="53" y2="23" />
            </g>
            <circle cx="32" cy="32" r="4.5" fill="#D97757" />
          </svg>
        </div>
      );

    default: {
      const initials = appId
        .replace(/[^a-zA-Z0-9]/g, '')
        .slice(0, 2)
        .toUpperCase() || 'AP';
      return (
        <div
          className={`${base} text-white font-display font-bold text-lg tracking-wide`}
          style={{ background: 'linear-gradient(135deg, #F472B6 0%, #818CF8 55%, #38BDF8 100%)' }}
          aria-hidden="true"
        >
          {initials}
        </div>
      );
    }
  }
}
