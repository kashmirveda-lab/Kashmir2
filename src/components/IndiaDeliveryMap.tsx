import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import indiaMap from '@svg-maps/india';
import { ArrowRight, MapPin, Pause, Play, RotateCcw, Truck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useStore } from '../context/StoreContext';

interface IndiaMapLocation {
  id: string;
  name: string;
  path: string;
}

interface IndiaMapData {
  label: string;
  viewBox: string;
  locations: IndiaMapLocation[];
}

const indiaData = indiaMap as unknown as IndiaMapData;

interface RouteWaypoint {
  id: string;
  stepNumber: string;
  city: string;
  cityHi: string;
  corridorEn: string;
  corridorHi: string;
  etaEn: string;
  etaHi: string;
  stateIds: string[];
  x: number;
  y: number;
  labelAlign?: 'left' | 'right';
  progressAt: number;
}

// Clean city waypoints aligned to @svg-maps/india (viewBox 0 0 612 696)
const ROUTE_WAYPOINTS: RouteWaypoint[] = [
  {
    id: 'pampore',
    stepNumber: '01',
    city: 'Pampore, Kashmir',
    cityHi: 'पाम्पोर, कश्मीर',
    corridorEn: 'Origin Dispatch Vault',
    corridorHi: 'मूल डिस्पैच केंद्र',
    etaEn: 'Day 0 Dispatch',
    etaHi: 'रवानगी (दिन 0)',
    stateIds: ['jk'],
    x: 158,
    y: 74,
    labelAlign: 'right',
    progressAt: 0,
  },
  {
    id: 'chandigarh',
    stepNumber: '02',
    city: 'Chandigarh',
    cityHi: 'चंडीगढ़',
    corridorEn: 'Northern Gateway',
    corridorHi: 'उत्तरी कॉरिडोर',
    etaEn: '1–2 Days',
    etaHi: '1–2 दिन',
    stateIds: ['pb', 'hp', 'ch', 'ut'],
    x: 162,
    y: 154,
    labelAlign: 'left',
    progressAt: 0.1,
  },
  {
    id: 'delhi',
    stepNumber: '03',
    city: 'New Delhi',
    cityHi: 'नई दिल्ली',
    corridorEn: 'Central Air & Line-Haul Hub',
    corridorHi: 'मुख्य एयर हब',
    etaEn: '2–3 Days',
    etaHi: '2–3 दिन',
    stateIds: ['dl', 'hr', 'up'],
    x: 190,
    y: 212,
    labelAlign: 'right',
    progressAt: 0.2,
  },
  {
    id: 'jaipur',
    stepNumber: '04',
    city: 'Jaipur Hub',
    cityHi: 'जयपुर हब',
    corridorEn: 'Western Highway Corridor',
    corridorHi: 'पश्चिमी हाईवे मार्ग',
    etaEn: '3–4 Days',
    etaHi: '3–4 दिन',
    stateIds: ['rj', 'gj', 'dd', 'dn'],
    x: 92,
    y: 334,
    labelAlign: 'right',
    progressAt: 0.34,
  },
  {
    id: 'mumbai',
    stepNumber: '05',
    city: 'Mumbai · Pune',
    cityHi: 'मुंबई · पुणे',
    corridorEn: 'West Metro & Bulk Cargo',
    corridorHi: 'पश्चिम एक्सप्रेस हब',
    etaEn: '3–4 Days',
    etaHi: '3–4 दिन',
    stateIds: ['mh', 'mp', 'ga'],
    x: 172,
    y: 428,
    labelAlign: 'left',
    progressAt: 0.48,
  },
  {
    id: 'bengaluru',
    stepNumber: '06',
    city: 'Bengaluru · Chennai',
    cityHi: 'बेंगलुरु · चेन्नई',
    corridorEn: 'Southern Express Route',
    corridorHi: 'दक्षिण एक्सप्रेस मार्ग',
    etaEn: '4–5 Days',
    etaHi: '4–5 दिन',
    stateIds: ['ka', 'kl', 'tn', 'py', 'ld'],
    x: 198,
    y: 586,
    labelAlign: 'left',
    progressAt: 0.66,
  },
  {
    id: 'kolkata',
    stepNumber: '07',
    city: 'Hyderabad · Kolkata',
    cityHi: 'हैदराबाद · कोलकाता',
    corridorEn: 'Eastern Coastal Line',
    corridorHi: 'पूर्वी तटीय मार्ग',
    etaEn: '4–5 Days',
    etaHi: '4–5 दिन',
    stateIds: ['tg', 'ap', 'ct', 'or', 'jh', 'br', 'wb', 'an'],
    x: 378,
    y: 348,
    labelAlign: 'left',
    progressAt: 0.85,
  },
  {
    id: 'guwahati',
    stepNumber: '08',
    city: 'Guwahati',
    cityHi: 'गुवाहाटी',
    corridorEn: 'North-East Pan-India Reach',
    corridorHi: 'पूर्वोत्तर पिनकोड नेटवर्क',
    etaEn: '5–6 Days',
    etaHi: '5–6 दिन',
    stateIds: ['sk', 'as', 'ar', 'ml', 'nl', 'mn', 'mz', 'tr'],
    x: 508,
    y: 268,
    labelAlign: 'left',
    progressAt: 1,
  },
];

const HIGHWAY_PATH_D =
  'M 158 74 C 156 112, 160 134, 162 154 C 166 178, 184 194, 190 212 C 158 242, 118 272, 92 334 C 84 378, 140 398, 172 428 C 176 488, 176 534, 198 586 C 248 524, 304 440, 378 348 C 430 296, 474 282, 508 268';

const FEEDER_PATHS = [
  'M 190 212 Q 252 246 356 286',
  'M 190 212 Q 214 276 226 328',
  'M 172 428 Q 258 408 328 398',
  'M 198 586 Q 140 604 102 624',
  'M 232 586 Q 380 578 518 602',
];

const JOURNEY_DURATION_SECONDS = 24;

function CourierLogoMark({ id, name }: { id: string; name: string }) {
  const key = `${id} ${name}`.toLowerCase();

  if (key.includes('delhivery')) {
    return (
      <svg viewBox="0 0 138 30" className="h-5 w-auto" aria-label="Delhivery">
        <rect x="2" y="6" width="14" height="18" rx="2.5" fill="#111827" />
        <polygon points="10,6 16,6 16,12" fill="#DC2626" />
        <text
          x="23"
          y="20.5"
          fill="#0F172A"
          fontSize="13.5"
          fontWeight="800"
          letterSpacing="0.8"
          fontFamily="sans-serif"
        >
          DELHIVERY
        </text>
      </svg>
    );
  }

  if (key.includes('bluedart') || key.includes('blue dart')) {
    return (
      <svg viewBox="0 0 144 30" className="h-5 w-auto" aria-label="Blue Dart">
        <path d="M2 19 L14 8 L22 8 L13 19 Z" fill="#00796B" />
        <path d="M9 22 L19 12 L25 12 L16 22 Z" fill="#0D3B49" />
        <text
          x="30"
          y="20"
          fill="#0D3B49"
          fontSize="13.5"
          fontWeight="800"
          fontStyle="italic"
          letterSpacing="0.5"
          fontFamily="sans-serif"
        >
          BLUE DART
        </text>
      </svg>
    );
  }

  if (key.includes('dtdc')) {
    return (
      <svg viewBox="0 0 108 30" className="h-5 w-auto" aria-label="DTDC">
        <circle cx="13" cy="15" r="10" fill="#1E3A8A" />
        <path d="M9 11 L17 15 L9 19 L11.5 15 Z" fill="#EF4444" />
        <text
          x="29"
          y="20.5"
          fill="#1E3A8A"
          fontSize="15"
          fontWeight="900"
          letterSpacing="1.2"
          fontFamily="sans-serif"
        >
          DTDC
        </text>
      </svg>
    );
  }

  if (key.includes('indiapost') || key.includes('india post') || key.includes('speed post')) {
    return (
      <svg viewBox="0 0 148 30" className="h-5 w-auto" aria-label="India Post Speed Post">
        <path d="M2 11 L20 11 L16 15 L2 15 Z" fill="#B91C1C" />
        <path d="M5 17 L23 17 L19 21 L5 21 Z" fill="#F59E0B" />
        <text
          x="29"
          y="19.5"
          fill="#B91C1C"
          fontSize="13"
          fontWeight="800"
          letterSpacing="0.4"
          fontFamily="sans-serif"
        >
          India Post
        </text>
      </svg>
    );
  }

  if (key.includes('vrl')) {
    return (
      <svg viewBox="0 0 116 30" className="h-5 w-auto" aria-label="VRL Logistics">
        <rect x="2" y="5" width="38" height="20" rx="4" fill="#F59E0B" />
        <text
          x="21"
          y="19.5"
          textAnchor="middle"
          fill="#0F172A"
          fontSize="12"
          fontWeight="900"
          fontFamily="sans-serif"
        >
          VRL
        </text>
        <text
          x="46"
          y="19"
          fill="#334155"
          fontSize="10.5"
          fontWeight="700"
          letterSpacing="0.6"
          fontFamily="sans-serif"
        >
          LOGISTICS
        </text>
      </svg>
    );
  }

  if (key.includes('xpressbees')) {
    return (
      <svg viewBox="0 0 146 30" className="h-5 w-auto" aria-label="Xpressbees">
        <polygon points="12,5 20,9.5 20,19.5 12,24 4,19.5 4,9.5" fill="#F59E0B" />
        <path d="M8.5 11.5 L15.5 18.5 M15.5 11.5 L8.5 18.5" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
        <text
          x="26"
          y="19.5"
          fill="#0F172A"
          fontSize="13.5"
          fontWeight="800"
          fontFamily="sans-serif"
        >
          xpressbees
        </text>
      </svg>
    );
  }

  if (key.includes('shiprocket')) {
    return (
      <svg viewBox="0 0 140 30" className="h-5 w-auto" aria-label="Shiprocket">
        <path d="M12 4 L20 22 L12 18 L4 22 Z" fill="#6D28D9" />
        <text
          x="26"
          y="19.5"
          fill="#1E1B4B"
          fontSize="13.5"
          fontWeight="800"
          fontFamily="sans-serif"
        >
          Shiprocket
        </text>
      </svg>
    );
  }

  // Fallback clean courier vector badge for any custom courier added via Admin
  const cleanAbbr = name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 3)
    .toUpperCase();

  return (
    <div className="inline-flex items-center gap-2">
      <span className="w-6 h-6 rounded bg-[#00796B] text-white text-[10px] font-bold flex items-center justify-center tracking-tight shrink-0">
        {cleanAbbr || 'CR'}
      </span>
      <span className="text-xs font-bold text-[#0F172A] tracking-tight whitespace-nowrap">
        {name}
      </span>
    </div>
  );
}

export function IndiaDeliveryMap() {
  const { lang } = useLanguage();
  const { settings } = useStore();

  const pathRef = useRef<SVGPathElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number | null>(null);

  const [progress, setProgress] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return true;
  });
  const [pathTotalLen, setPathTotalLen] = useState<number>(0);

  useEffect(() => {
    if (!pathRef.current) return;
    const measured = pathRef.current.getTotalLength();
    if (measured > 0) {
      setPathTotalLen((prev) => (prev === measured ? prev : measured));
    }
  }, []);

  const truckPose = useMemo(() => {
    const pathEl = pathRef.current;
    if (pathEl && pathTotalLen > 0) {
      const currentDist = Math.min(pathTotalLen, Math.max(0, progress * pathTotalLen));
      const pt = pathEl.getPointAtLength(currentDist);
      const aheadDist = Math.min(pathTotalLen, currentDist + 4);
      const behindDist = Math.max(0, currentDist - 4);
      const p1 = pathEl.getPointAtLength(behindDist);
      const p2 = pathEl.getPointAtLength(aheadDist);

      const movingLeft = p2.x < p1.x - 0.5;
      let deg = (Math.atan2(p2.y - p1.y, p2.x - p1.x) * 180) / Math.PI;
      if (deg > 90 || deg < -90) {
        deg = deg > 0 ? deg - 180 : deg + 180;
      }
      return { x: pt.x, y: pt.y, angle: deg, movingLeft };
    }
    return {
      x: ROUTE_WAYPOINTS[0].x,
      y: ROUTE_WAYPOINTS[0].y,
      angle: 0,
      movingLeft: false,
    };
  }, [progress, pathTotalLen]);

  useEffect(() => {
    if (!isPlaying) {
      lastFrameTimeRef.current = null;
      return;
    }

    const tick = (now: number) => {
      if (typeof document !== 'undefined' && document.hidden) {
        lastFrameTimeRef.current = now;
        rafRef.current = requestAnimationFrame(tick);
        return;
      }

      if (lastFrameTimeRef.current === null) {
        lastFrameTimeRef.current = now;
        rafRef.current = requestAnimationFrame(tick);
        return;
      }

      const elapsedMs = now - lastFrameTimeRef.current;
      if (elapsedMs >= 42) {
        const dtSeconds = Math.min(0.15, elapsedMs / 1000);
        lastFrameTimeRef.current = now;
        setProgress((prev) => {
          const next = prev + dtSeconds / JOURNEY_DURATION_SECONDS;
          return next >= 1 ? 0 : next;
        });
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      lastFrameTimeRef.current = null;
    };
  }, [isPlaying]);

  const activeIndex = useMemo(() => {
    let idx = 0;
    for (let i = 0; i < ROUTE_WAYPOINTS.length; i++) {
      if (progress + 0.015 >= ROUTE_WAYPOINTS[i].progressAt) {
        idx = i;
      }
    }
    return idx;
  }, [progress]);

  const activeWaypoint = ROUTE_WAYPOINTS[activeIndex];

  const reachedStateIds = useMemo(() => {
    const set = new Set<string>();
    for (let i = 0; i <= activeIndex; i++) {
      for (const sid of ROUTE_WAYPOINTS[i].stateIds) set.add(sid);
    }
    return set;
  }, [activeIndex]);

  const activeStateSet = useMemo(() => new Set(activeWaypoint.stateIds), [activeWaypoint]);

  // Combine flagship courier marks + any active custom couriers configured in Admin
  const logoPartners = useMemo(() => {
    const base = [
      { id: 'delhivery', name: 'Delhivery' },
      { id: 'bluedart', name: 'Blue Dart Express' },
      { id: 'dtdc', name: 'DTDC Courier' },
      { id: 'indiapost', name: 'India Post Speed Post' },
      { id: 'vrl', name: 'VRL Logistics' },
      { id: 'xpressbees', name: 'Xpressbees' },
      { id: 'shiprocket', name: 'Shiprocket' },
    ];
    const seen = new Set(base.map((b) => b.name.toLowerCase()));
    const dynamicNames = [
      ...(settings.activeShippingPartners || []),
      ...(settings.activeCourierDetails?.map((c) => c.name) || []),
    ];
    for (const rawName of dynamicNames) {
      const clean = String(rawName || '').trim();
      if (!clean) continue;
      const lower = clean.toLowerCase();
      const alreadyMatched = Array.from(seen).some(
        (existing) => existing.includes(lower) || lower.includes(existing)
      );
      if (!alreadyMatched) {
        seen.add(lower);
        base.push({ id: `custom_${lower.replace(/[^a-z0-9]/g, '_')}`, name: clean });
      }
    }
    return base;
  }, [settings.activeShippingPartners, settings.activeCourierDetails]);

  const handleReplay = () => {
    setProgress(0);
    setIsPlaying(true);
  };

  const pct = Math.round(progress * 100);

  return (
    <section aria-labelledby="pan-india-delivery-heading" className="space-y-7">
      {/* Compact Split: Text & Live Vehicle Position (Left) + Clean Animated India Map (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
        {/* Left: Clean Editorial Copy + Live Vehicle Progress */}
        <div className="lg:col-span-5 space-y-5">
          <div className="space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#00796B]">
              {lang === 'hi' ? 'पैन-इंडिया एक्सप्रेस डिस्पैच' : 'Pan-India Express Dispatch'}
            </p>
            <h2
              id="pan-india-delivery-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] leading-tight text-balance"
            >
              {lang === 'hi'
                ? 'पाम्पोर, कश्मीर से पूरे भारत में सुरक्षित और तेज़ डिलीवरी'
                : 'Dispatched Daily From Pampore, Kashmir Across India'}
            </h2>
            <p className="text-sm text-[#475569] leading-relaxed">
              {lang === 'hi'
                ? 'हमारी सील-पैक आयुर्वेदिक खेप हर दिन कश्मीर से रवाना होकर देश के हर पिन कोड तक सुरक्षित पहुंचती है।'
                : 'Every sealed bottle and saffron box leaves our Pampore facility daily, travelling across every pin code with verified courier tracking.'}
            </p>
          </div>

          {/* Live Vehicle Location Readout (Compact, No State Clutter) */}
          <div className="bg-[#F6F8F9] border border-[#DCE5E8] rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#00796B]">
                <MapPin className="w-3.5 h-3.5" />
                {lang === 'hi' ? 'गाड़ी अभी यहाँ पहुंची है' : 'Current Vehicle Location'}
              </span>
              <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                {lang === 'hi' ? activeWaypoint.etaHi : activeWaypoint.etaEn}
              </span>
            </div>

            <div className="flex items-baseline justify-between gap-2">
              <p className="font-display text-xl font-bold text-[#0F172A]">
                {lang === 'hi' ? activeWaypoint.cityHi : activeWaypoint.city}
              </p>
              <span className="text-xs text-[#475569]">
                {lang === 'hi' ? activeWaypoint.corridorHi : activeWaypoint.corridorEn}
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="h-1.5 w-full rounded-full bg-[#DCE5E8] overflow-hidden">
                <div
                  className="h-full bg-[#00796B] transition-[width] duration-150"
                  style={{ width: `${Math.max(4, pct)}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#64748B] tabular-nums">
                <span>{lang === 'hi' ? 'पाम्पोर (कश्मीर)' : 'Pampore (Kashmir)'}</span>
                <span>{pct}%</span>
              </div>
            </div>
          </div>

          {/* Playback & Track Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setIsPlaying((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#00796B] hover:bg-[#005B4F] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? (lang === 'hi' ? 'रोकें' : 'Pause') : lang === 'hi' ? 'चलाएं' : 'Play'}</span>
            </button>

            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#DCE5E8] bg-white hover:border-[#00796B] text-[#0F172A] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{lang === 'hi' ? 'फिर से चलाएं' : 'Replay'}</span>
            </button>

            <Link
              to="/track-order"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00796B] hover:text-[#005B4F] ml-auto whitespace-nowrap shrink-0"
            >
              <span>{lang === 'hi' ? 'ऑर्डर ट्रैक करें' : 'Track Live Order'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Right: Clean Interactive India Map Showing Live Moving Truck */}
        <div className="lg:col-span-7 bg-[#002B36] text-[#F6F8F9] border border-[#0F4C5C] rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-[#0F4C5C] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <Truck className="w-4 h-4 text-[#7DD3C0] shrink-0" />
              <p className="text-xs font-medium text-[#F6F8F9] truncate">
                {lang === 'hi' ? 'प्रस्थान बिंदु: ' : 'Now Passing: '}
                <strong className="text-[#7DD3C0]">
                  {lang === 'hi' ? activeWaypoint.cityHi : activeWaypoint.city}
                </strong>
              </p>
            </div>
            <span className="text-[11px] font-mono text-[#F6F8F9]/70 tabular-nums shrink-0">
              {activeWaypoint.stepNumber} / 0{ROUTE_WAYPOINTS.length}
            </span>
          </div>

          <div className="px-3 py-3 sm:px-5 sm:py-4 flex items-center justify-center">
            <svg
              viewBox={indiaData.viewBox}
              role="img"
              aria-label="Live delivery route across India starting from Pampore, Kashmir"
              className="w-full max-w-[410px] h-auto max-h-[390px] select-none"
            >
              <defs>
                <linearGradient id="kaRouteGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#7DD3C0" />
                  <stop offset="50%" stopColor="#5EEAD4" />
                  <stop offset="100%" stopColor="#F59E0B" />
                </linearGradient>
                <filter id="kaRouteGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="2.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* All 36 Indian Regions */}
              <g>
                {indiaData.locations.map((loc) => {
                  const isActiveRegion = activeStateSet.has(loc.id);
                  const isReached = reachedStateIds.has(loc.id);
                  let fill = '#003542';
                  let stroke = '#0F4C5C';
                  let strokeWidth = 1.0;
                  if (isReached) {
                    fill = '#084754';
                    stroke = '#1B6573';
                  }
                  if (isActiveRegion) {
                    fill = '#0D5C6B';
                    stroke = '#5EEAD4';
                    strokeWidth = 1.4;
                  }
                  return (
                    <path
                      key={loc.id}
                      d={loc.path}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={strokeWidth}
                      strokeLinejoin="round"
                      className="transition-colors duration-200"
                    />
                  );
                })}
              </g>

              {/* Feeder Routes */}
              <g fill="none" stroke="#64748B" strokeWidth="1.3" strokeDasharray="3 4" opacity="0.45">
                {FEEDER_PATHS.map((d, i) => (
                  <path key={i} d={d} />
                ))}
              </g>

              {/* Planned Route Line */}
              <path
                ref={pathRef}
                d={HIGHWAY_PATH_D}
                fill="none"
                stroke="#475569"
                strokeWidth="2.6"
                strokeDasharray="5 5"
                strokeLinecap="round"
                pointerEvents="none"
              />

              {/* Glowing Active Route Trail */}
              {pathTotalLen > 0 && (
                <path
                  d={HIGHWAY_PATH_D}
                  fill="none"
                  stroke="url(#kaRouteGrad)"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                  strokeDasharray={pathTotalLen}
                  strokeDashoffset={pathTotalLen * (1 - progress)}
                  filter="url(#kaRouteGlow)"
                  pointerEvents="none"
                />
              )}

              {/* City Hub Checkpoints Along the Route */}
              {ROUTE_WAYPOINTS.map((stop, idx) => {
                const reached = progress + 0.015 >= stop.progressAt;
                const isCurrent = idx === activeIndex;
                const offsetX = stop.labelAlign === 'left' ? -11 : 11;
                const textAnchor = stop.labelAlign === 'left' ? 'end' : 'start';

                return (
                  <g
                    key={stop.id}
                    onClick={() => setProgress(stop.progressAt)}
                    className="cursor-pointer"
                  >
                    {isCurrent && (
                      <circle
                        cx={stop.x}
                        cy={stop.y}
                        r="12.5"
                        fill="none"
                        stroke="#F59E0B"
                        strokeWidth="1.5"
                        opacity="0.8"
                      />
                    )}
                    <circle
                      cx={stop.x}
                      cy={stop.y}
                      r={isCurrent ? 6 : reached ? 4.8 : 4}
                      fill={isCurrent ? '#F59E0B' : reached ? '#7DD3C0' : '#1E293B'}
                      stroke="#002B36"
                      strokeWidth="1.6"
                    />
                    <text
                      x={stop.x + offsetX}
                      y={stop.y + 3}
                      textAnchor={textAnchor}
                      fill={isCurrent ? '#F59E0B' : reached ? '#F6F8F9' : '#94A3B8'}
                      fontSize={isCurrent ? '11.5' : '9.5'}
                      fontWeight={isCurrent ? '700' : '600'}
                    >
                      {stop.city.split(' · ')[0]}
                    </text>
                  </g>
                );
              })}

              {/* Animated Kashmir Ayurveda Delivery Truck */}
              <g
                transform={`translate(${truckPose.x}, ${truckPose.y}) rotate(${truckPose.angle}) scale(${truckPose.movingLeft ? -1 : 1}, 1)`}
                pointerEvents="none"
              >
                <ellipse cx="0" cy="14" rx="28" ry="5.5" fill="#001E26" opacity="0.65" />
                <g transform="translate(-28, -14)">
                  <rect
                    x="0"
                    y="0"
                    width="42"
                    height="20"
                    rx="3"
                    fill="#F6F8F9"
                    stroke="#F59E0B"
                    strokeWidth="1.6"
                  />
                  <rect x="0.8" y="15.2" width="40.4" height="3.8" rx="1" fill="#00796B" />
                  <g transform={truckPose.movingLeft ? 'translate(42, 0) scale(-1, 1)' : undefined}>
                    <text
                      x="21"
                      y="7.4"
                      textAnchor="middle"
                      fill="#0F172A"
                      fontSize="6.4"
                      fontWeight="800"
                      letterSpacing="0.4"
                    >
                      KASHMIR
                    </text>
                    <text
                      x="21"
                      y="13.5"
                      textAnchor="middle"
                      fill="#00796B"
                      fontSize="5.4"
                      fontWeight="800"
                      letterSpacing="0.3"
                    >
                      AYURVEDA
                    </text>
                  </g>
                  <path
                    d="M 42 5 L 51 5 L 55 11.5 L 55 20 L 42 20 Z"
                    fill="#F59E0B"
                    stroke="#002B36"
                    strokeWidth="1"
                  />
                  <path d="M 44 7 L 50 7 L 52.8 11.5 L 44 11.5 Z" fill="#0F172A" />
                  <polygon points="55,13.5 70,9 70,21 55,17.5" fill="#F59E0B" opacity="0.28" />
                  <circle cx="10" cy="21" r="4.2" fill="#002B36" stroke="#F6F8F9" strokeWidth="1.4" />
                  <circle cx="31" cy="21" r="4.2" fill="#002B36" stroke="#F6F8F9" strokeWidth="1.4" />
                  <circle cx="48" cy="21" r="4.2" fill="#002B36" stroke="#F6F8F9" strokeWidth="1.4" />
                </g>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Bottom Row: Courier Partner Logos Only (Minimal, Zero Clutter) */}
      <div className="pt-6 border-t border-[#DCE5E8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#64748B] shrink-0">
          {lang === 'hi' ? 'हमारे कूरियर पार्टनर्स' : 'Courier Partners'}
        </p>

        <div className="flex flex-wrap items-center gap-3">
          {logoPartners.map((partner) => (
            <div
              key={partner.id}
              title={partner.name}
              className="h-11 px-4 rounded-lg bg-[#F6F8F9] border border-[#DCE5E8] flex items-center justify-center hover:border-[#00796B]/45 transition-colors"
            >
              <CourierLogoMark id={partner.id} name={partner.name} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
