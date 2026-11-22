import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import indiaMap from '@svg-maps/india';
import {
  ArrowRight,
  MapPin,
  PackageCheck,
  Pause,
  Play,
  RotateCcw,
  Truck,
} from 'lucide-react';
import { ChinarGlyph } from './KashmirMotifs';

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

interface RouteStop {
  id: string;
  stepNumber: string;
  title: string;
  cityHub: string;
  stateIds: string[];
  x: number;
  y: number;
  labelAlign?: 'left' | 'right';
  progressAt: number;
  courier: string;
  serviceMode: string;
  transitEta: string;
  highlights: string;
}

interface CourierPartner {
  id: string;
  name: string;
  code: string;
  coverage: string;
  specialty: string;
}

interface StateInfo {
  eta: string;
  couriers: string;
  zone: string;
}

const COURIER_PARTNERS: CourierPartner[] = [
  {
    id: 'delhivery',
    name: 'Delhivery',
    code: 'DLV',
    coverage: '18,600+ Pin Codes · Pan-India',
    specialty: 'Express Air & Surface Parcel Network',
  },
  {
    id: 'dtdc',
    name: 'DTDC',
    code: 'DTDC',
    coverage: '14,000+ Pin Codes · Metro & Tier-2',
    specialty: 'Priority Express & Cash-on-Delivery',
  },
  {
    id: 'vrl',
    name: 'VRL Logistics',
    code: 'VRL',
    coverage: 'West, Central & South Freight Hubs',
    specialty: 'Protected Bulk & Wholesale Cartons',
  },
  {
    id: 'indiapost',
    name: 'India Post · Speed Post',
    code: 'POST',
    coverage: '1,55,000+ Post Offices Nationwide',
    specialty: 'Every Village, Hill & Island Pin Code',
  },
  {
    id: 'bluedart',
    name: 'Blue Dart',
    code: 'BDX',
    coverage: '55,000+ Metro & City Locations',
    specialty: 'Next-Day Temperature-Safe Air Dispatch',
  },
  {
    id: 'xpressbees',
    name: 'Xpressbees',
    code: 'XPB',
    coverage: '19,000+ Pin Codes · Rapid Last-Mile',
    specialty: 'Fast Automated Sorting & COD',
  },
];

// Coordinates aligned directly to @svg-maps/india (viewBox 0 0 612 696)
const ROUTE_STOPS: RouteStop[] = [
  {
    id: 'kashmir',
    stepNumber: '01',
    title: 'Jammu, Kashmir & Ladakh',
    cityHub: 'Pampore · Origin Dispatch',
    stateIds: ['jk'],
    x: 158,
    y: 74,
    labelAlign: 'right',
    progressAt: 0,
    courier: 'Kashmir Ayurveda Vault',
    serviceMode: 'Sealed Glass Packing · Tamper-Evident',
    transitEta: 'Day 0 Dispatch',
    highlights: 'Fresh Saffron, Shilajit, Raw Sulai Honey & Ladakh Sea Buckthorn packed at Gundbal, Pampore.',
  },
  {
    id: 'north-foothills',
    stepNumber: '02',
    title: 'Punjab, Himachal & Chandigarh',
    cityHub: 'Chandigarh Gateway',
    stateIds: ['pb', 'hp', 'ch', 'ut'],
    x: 162,
    y: 154,
    labelAlign: 'left',
    progressAt: 0.08,
    courier: 'Delhivery Express',
    serviceMode: 'Northern Foothill Line-Haul',
    transitEta: '1–2 Business Days',
    highlights: 'Direct overnight highway corridor across Jammu into Punjab, Himachal, Chandigarh & Uttarakhand.',
  },
  {
    id: 'delhi-up',
    stepNumber: '03',
    title: 'Delhi NCR, Haryana & Uttar Pradesh',
    cityHub: 'New Delhi Air Hub',
    stateIds: ['dl', 'hr', 'up'],
    x: 190,
    y: 212,
    labelAlign: 'right',
    progressAt: 0.16,
    courier: 'DTDC Priority · Blue Dart',
    serviceMode: 'National Air & Metro Sorting',
    transitEta: '2–3 Business Days',
    highlights: 'Central North India distribution serving Delhi NCR, Haryana, Agra, Kanpur, Lucknow & Varanasi.',
  },
  {
    id: 'west-india',
    stepNumber: '04',
    title: 'Rajasthan & Gujarat',
    cityHub: 'Jaipur → Ahmedabad',
    stateIds: ['rj', 'gj', 'dd', 'dn'],
    x: 92,
    y: 334,
    labelAlign: 'right',
    progressAt: 0.30,
    courier: 'Delhivery · Xpressbees',
    serviceMode: 'Western Express Corridor',
    transitEta: '3–4 Business Days',
    highlights: 'Express surface & air delivery across Rajasthan, Ahmedabad, Surat, Vadodara, and Daman & Diu.',
  },
  {
    id: 'maharashtra-central',
    stepNumber: '05',
    title: 'Maharashtra, MP & Goa',
    cityHub: 'Mumbai · Pune · Bhopal',
    stateIds: ['mh', 'mp', 'ga'],
    x: 172,
    y: 428,
    labelAlign: 'left',
    progressAt: 0.43,
    courier: 'VRL Logistics · Blue Dart',
    serviceMode: 'Metro Air & Bulk Freight',
    transitEta: '3–4 Business Days',
    highlights: 'Cushioned wholesale cartons via VRL Logistics and next-day air parcels across Maharashtra, MP & Goa.',
  },
  {
    id: 'south-india',
    stepNumber: '06',
    title: 'Karnataka, Kerala & Tamil Nadu',
    cityHub: 'Bengaluru · Kochi · Chennai',
    stateIds: ['ka', 'kl', 'tn', 'py', 'ld'],
    x: 198,
    y: 586,
    labelAlign: 'left',
    progressAt: 0.62,
    courier: 'DTDC · VRL Logistics · India Post',
    serviceMode: 'Southern Express Spine + Lakshadweep',
    transitEta: '4–5 Business Days',
    highlights: 'Daily trunk deliveries into Bengaluru, Mysuru, Kochi, Chennai, Puducherry & Lakshadweep.',
  },
  {
    id: 'east-coastal',
    stepNumber: '07',
    title: 'Telangana, Andhra, Odisha & Bengal',
    cityHub: 'Hyderabad → Bhubaneswar → Kolkata',
    stateIds: ['tg', 'ap', 'ct', 'or', 'jh', 'br', 'wb', 'an'],
    x: 378,
    y: 348,
    labelAlign: 'left',
    progressAt: 0.85,
    courier: 'India Post Speed Post · Delhivery',
    serviceMode: 'East Coast, Central & Andaman Mail',
    transitEta: '4–5 Business Days',
    highlights: 'Covers Hyderabad, Vijayawada, Raipur, Odisha, Bihar, Jharkhand, Kolkata & Andaman Islands.',
  },
  {
    id: 'northeast',
    stepNumber: '08',
    title: 'Sikkim, Assam & Seven Sisters',
    cityHub: 'Guwahati & Pin-Code Reach',
    stateIds: ['sk', 'as', 'ar', 'ml', 'nl', 'mn', 'mz', 'tr'],
    x: 508,
    y: 268,
    labelAlign: 'left',
    progressAt: 1,
    courier: 'Speed Post · Post Office · Air Cargo',
    serviceMode: 'Guaranteed Pan-India Postal Reach',
    transitEta: '5–6 Business Days',
    highlights: 'Unbroken coverage via India Post Speed Post to Sikkim, Assam, Arunachal, Meghalaya, Manipur, Mizoram, Nagaland & Tripura.',
  },
];

// Continuous multi-state highway curve through real @svg-maps/india state coordinates
const HIGHWAY_PATH_D =
  'M 158 74 C 156 112, 160 134, 162 154 C 166 178, 184 194, 190 212 C 158 242, 118 272, 92 334 C 84 378, 140 398, 172 428 C 176 488, 176 534, 198 586 C 248 524, 304 440, 378 348 C 430 296, 474 282, 508 268';

// Secondary national feeder routes from central hubs to MP/UP/Bihar and Speed Post island sea/air corridors
const FEEDER_PATHS = [
  'M 190 212 Q 252 246 356 286', // Delhi -> UP -> Bihar
  'M 190 212 Q 214 276 226 328', // Delhi -> Madhya Pradesh
  'M 172 428 Q 258 408 328 398', // Mumbai -> Chhattisgarh -> Odisha
  'M 198 586 Q 140 604 102 624', // South India -> Lakshadweep Speed Post
  'M 232 586 Q 380 578 518 602', // Chennai/East -> Andaman & Nicobar Speed Post
];

const STATE_LOOKUP: Record<string, StateInfo> = {
  jk: { eta: '1–2 Days', couriers: 'Kashmir Vault · Speed Post · Delhivery', zone: 'Origin Hub' },
  hp: { eta: '1–2 Days', couriers: 'Delhivery · India Post Speed Post', zone: 'North Corridor' },
  pb: { eta: '1–2 Days', couriers: 'Delhivery · DTDC · Xpressbees', zone: 'North Corridor' },
  ch: { eta: '1–2 Days', couriers: 'Blue Dart · Delhivery · DTDC', zone: 'North Gateway' },
  ut: { eta: '2–3 Days', couriers: 'Delhivery · Speed Post · DTDC', zone: 'Himalayan Belt' },
  hr: { eta: '2–3 Days', couriers: 'Delhivery · DTDC · Xpressbees', zone: 'NCR Belt' },
  dl: { eta: '2 Days', couriers: 'Blue Dart · DTDC · Delhivery', zone: 'National Air Hub' },
  up: { eta: '2–3 Days', couriers: 'Delhivery · DTDC · Speed Post', zone: 'North Plains' },
  rj: { eta: '3–4 Days', couriers: 'Delhivery · Xpressbees · Speed Post', zone: 'West Corridor' },
  gj: { eta: '3–4 Days', couriers: 'Blue Dart · Delhivery · VRL Logistics', zone: 'West Corridor' },
  dd: { eta: '3–4 Days', couriers: 'Delhivery · India Post Speed Post', zone: 'West Coast UT' },
  dn: { eta: '3–4 Days', couriers: 'Delhivery · India Post Speed Post', zone: 'West UT' },
  mp: { eta: '3–4 Days', couriers: 'Delhivery · DTDC · VRL Logistics', zone: 'Central India' },
  ct: { eta: '4 Days', couriers: 'DTDC · Delhivery · Speed Post', zone: 'Central East' },
  mh: { eta: '3–4 Days', couriers: 'VRL Logistics · Blue Dart · Delhivery', zone: 'West Metro Hub' },
  ga: { eta: '4 Days', couriers: 'VRL Logistics · Blue Dart · DTDC', zone: 'Konkan Coast' },
  ka: { eta: '4–5 Days', couriers: 'VRL Logistics · DTDC · Blue Dart', zone: 'South Express' },
  tg: { eta: '3–4 Days', couriers: 'Blue Dart · Delhivery · DTDC', zone: 'Deccan Hub' },
  ap: { eta: '4–5 Days', couriers: 'Delhivery · VRL Logistics · Speed Post', zone: 'East Peninsula' },
  kl: { eta: '4–5 Days', couriers: 'DTDC · Delhivery · Speed Post', zone: 'Malabar Coast' },
  tn: { eta: '4–5 Days', couriers: 'DTDC · VRL Logistics · Blue Dart', zone: 'Southern Spine' },
  py: { eta: '4–5 Days', couriers: 'DTDC · India Post Speed Post', zone: 'Coromandel UT' },
  ld: { eta: '5–6 Days', couriers: 'India Post Speed Post · Air Mail', zone: 'Island Territory' },
  or: { eta: '4–5 Days', couriers: 'Delhivery · Speed Post · Xpressbees', zone: 'East Coast' },
  br: { eta: '3–4 Days', couriers: 'Delhivery · DTDC · Speed Post', zone: 'Eastern Plains' },
  jh: { eta: '4 Days', couriers: 'Delhivery · DTDC · Speed Post', zone: 'Chota Nagpur' },
  wb: { eta: '4–5 Days', couriers: 'Blue Dart · Delhivery · Speed Post', zone: 'Kolkata Air Hub' },
  sk: { eta: '5 Days', couriers: 'India Post Speed Post · DTDC', zone: 'Eastern Himalayas' },
  as: { eta: '5–6 Days', couriers: 'Speed Post · Delhivery · Blue Dart', zone: 'Northeast Hub' },
  ar: { eta: '6 Days', couriers: 'India Post · Speed Post Air Parcel', zone: 'Northeast Frontier' },
  ml: { eta: '5–6 Days', couriers: 'India Post · Speed Post · DTDC', zone: 'Northeast Hills' },
  nl: { eta: '6 Days', couriers: 'India Post · Speed Post', zone: 'Northeast Corridor' },
  mn: { eta: '6 Days', couriers: 'India Post · Speed Post', zone: 'Northeast Corridor' },
  mz: { eta: '6 Days', couriers: 'India Post · Speed Post', zone: 'Northeast Corridor' },
  tr: { eta: '5–6 Days', couriers: 'India Post · Speed Post · Delhivery', zone: 'Northeast Corridor' },
  an: { eta: '6–7 Days', couriers: 'India Post · Speed Post Air/Sea', zone: 'Bay of Bengal Islands' },
};

const JOURNEY_DURATION_SECONDS = 26;

function formatReelTime(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function IndiaDeliveryMap() {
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
  const [speedMultiplier, setSpeedMultiplier] = useState<1 | 2>(1);
  const [hoveredStateId, setHoveredStateId] = useState<string | null>(null);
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
      x: ROUTE_STOPS[0].x,
      y: ROUTE_STOPS[0].y,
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
          const next = prev + (dtSeconds * speedMultiplier) / JOURNEY_DURATION_SECONDS;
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
  }, [isPlaying, speedMultiplier]);

  const activeStopIndex = useMemo(() => {
    let idx = 0;
    for (let i = 0; i < ROUTE_STOPS.length; i++) {
      if (progress + 0.015 >= ROUTE_STOPS[i].progressAt) {
        idx = i;
      }
    }
    return idx;
  }, [progress]);

  const activeStop = ROUTE_STOPS[activeStopIndex];

  const reachedStateIds = useMemo(() => {
    const set = new Set<string>();
    for (let i = 0; i <= activeStopIndex; i++) {
      for (const sid of ROUTE_STOPS[i].stateIds) set.add(sid);
    }
    return set;
  }, [activeStopIndex]);

  const activeStateSet = useMemo(() => new Set(activeStop.stateIds), [activeStop]);

  const hoveredLocation = useMemo(
    () => (hoveredStateId ? indiaData.locations.find((l) => l.id === hoveredStateId) || null : null),
    [hoveredStateId]
  );

  const handleStateClick = (stateId: string) => {
    const stop = ROUTE_STOPS.find((s) => s.stateIds.includes(stateId));
    if (stop) {
      setProgress(stop.progressAt);
    }
    setHoveredStateId(stateId);
  };

  const handleReplay = () => {
    setProgress(0);
    setIsPlaying(true);
  };

  return (
    <section aria-labelledby="pan-india-delivery-heading" className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A8253A] flex items-center gap-1.5">
            <ChinarGlyph className="w-3.5 h-3.5 text-[#A8253A]" />
            <span>All-India Delivery Network · 28 States &amp; 8 Union Territories</span>
          </p>
          <h2
            id="pan-india-delivery-heading"
            className="font-display text-3xl sm:text-4xl font-semibold text-[#0F1F28] mt-1"
          >
            From Kashmir Across Every State &amp; Territory of India
          </h2>
          <p className="text-sm sm:text-base text-[#3E5360] mt-2 leading-relaxed">
            Watch our delivery truck depart from Pampore, Kashmir and cover all of India—partnering with{' '}
            <strong className="font-semibold text-[#0F1F28]">Delhivery</strong>,{' '}
            <strong className="font-semibold text-[#0F1F28]">DTDC</strong>,{' '}
            <strong className="font-semibold text-[#0F1F28]">VRL Logistics</strong>,{' '}
            <strong className="font-semibold text-[#0F1F28]">India Post Speed Post</strong>,{' '}
            <strong className="font-semibold text-[#0F1F28]">Blue Dart</strong>, and{' '}
            <strong className="font-semibold text-[#0F1F28]">Xpressbees</strong>. Hover or click any state on the map to inspect delivery details.
          </p>
        </div>

        <Link
          to="/track-order"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D3B49] hover:underline whitespace-nowrap shrink-0"
        >
          Track Live Order <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
        {/* Left: Full Accurate 36-Region SVG Map of India with Animated Vehicle */}
        <div className="lg:col-span-7 bg-[#07242C] text-[#F6F9FB] border border-[#155464] rounded-2xl overflow-hidden flex flex-col justify-between">
          {/* Top Bar Readout */}
          <div className="px-5 py-3.5 border-b border-[#155464] flex flex-wrap items-center justify-between gap-3 bg-[#07242C]">
            <div className="flex items-center gap-2.5 min-w-0">
              <Truck className="w-4 h-4 text-[#E6AA3A] shrink-0" />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E6AA3A] truncate">
                  {hoveredLocation
                    ? `Selected State · ${STATE_LOOKUP[hoveredLocation.id]?.zone || 'Pan-India'}`
                    : `Dispatch Route · Stop ${activeStop.stepNumber} of ${ROUTE_STOPS.length}`}
                </p>
                <p className="text-sm font-semibold text-[#F6F9FB] truncate">
                  {hoveredLocation
                    ? `${hoveredLocation.name} — ETA ${STATE_LOOKUP[hoveredLocation.id]?.eta || '3–5 Days'}`
                    : `${activeStop.title} — ${activeStop.cityHub}`}
                </p>
              </div>
            </div>

            <div className="text-right shrink-0">
              <p className="text-[10px] uppercase tracking-wider text-[#F6F9FB]/60">
                Courier Coverage
              </p>
              <p className="text-xs font-semibold text-[#F6F9FB]">
                {hoveredLocation
                  ? STATE_LOOKUP[hoveredLocation.id]?.couriers || 'Delhivery · DTDC · Speed Post'
                  : activeStop.courier}
              </p>
            </div>
          </div>

          {/* Complete 36-State Map Canvas */}
          <div className="relative flex-1 px-3 py-4 sm:px-6 sm:py-5 flex items-center justify-center bg-[radial-gradient(circle_at_45%_40%,rgba(36,77,56,0.34),rgba(11,25,17,0.98))]">
            <svg
              viewBox={indiaData.viewBox}
              role="img"
              aria-label="Complete map of all Indian states and union territories showing Kashmir Ayurveda Pan-India delivery route"
              className="w-full max-w-[540px] h-auto max-h-[540px] select-none"
            >
              <defs>
                <linearGradient id="routeGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#E6AA3A" />
                  <stop offset="50%" stopColor="#E6AA3A" />
                  <stop offset="100%" stopColor="#E6AA3A" />
                </linearGradient>
                <filter id="routeGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Subtle Cartography Grid */}
              <g stroke="#155464" strokeWidth="0.7" strokeDasharray="3 5" opacity="0.5">
                <line x1="20" y1="140" x2="592" y2="140" />
                <line x1="20" y1="280" x2="592" y2="280" />
                <line x1="20" y1="420" x2="592" y2="420" />
                <line x1="20" y1="560" x2="592" y2="560" />
                <line x1="150" y1="20" x2="150" y2="676" />
                <line x1="306" y1="20" x2="306" y2="676" />
                <line x1="462" y1="20" x2="462" y2="676" />
              </g>

              {/* Compass Rose */}
              <g transform="translate(530, 74)" opacity="0.78">
                <circle cx="0" cy="0" r="20" fill="none" stroke="#155464" strokeWidth="1" />
                <path d="M 0 -16 L 3.5 -3.5 L 0 -7 L -3.5 -3.5 Z" fill="#E6AA3A" />
                <path d="M 0 16 L 3.5 3.5 L 0 7 L -3.5 3.5 Z" fill="#6AA6B8" />
                <text
                  x="0"
                  y="-24"
                  textAnchor="middle"
                  fill="#E6AA3A"
                  fontSize="9.5"
                  fontWeight="700"
                  letterSpacing="1.5"
                >
                  N
                </text>
              </g>

              {/* All 36 Indian States & Union Territories */}
              <g>
                {indiaData.locations.map((loc) => {
                  const isActiveRegion = activeStateSet.has(loc.id);
                  const isReached = reachedStateIds.has(loc.id);
                  const isHovered = hoveredStateId === loc.id;

                  let fill = '#0D3B49';
                  let stroke = '#155464';
                  let strokeWidth = 1.05;

                  if (isReached) {
                    fill = '#155464';
                    stroke = '#4D8E9E';
                  }
                  if (isActiveRegion) {
                    fill = '#155464';
                    stroke = '#E6AA3A';
                    strokeWidth = 1.45;
                  }
                  if (isHovered) {
                    fill = '#155464';
                    stroke = '#E6AA3A';
                    strokeWidth = 1.8;
                  }

                  return (
                    <path
                      key={loc.id}
                      id={`india-state-${loc.id}`}
                      d={loc.path}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={strokeWidth}
                      strokeLinejoin="round"
                      onMouseEnter={() => setHoveredStateId(loc.id)}
                      onMouseLeave={() => setHoveredStateId(null)}
                      onClick={() => handleStateClick(loc.id)}
                      className="cursor-pointer transition-colors duration-200"
                    >
                      <title>
                        {loc.name} — {STATE_LOOKUP[loc.id]?.eta || '3–5 Days'} (
                        {STATE_LOOKUP[loc.id]?.couriers || 'Pan-India Couriers'})
                      </title>
                    </path>
                  );
                })}
              </g>

              {/* Island & Regional Labels */}
              <text x="99" y="680" textAnchor="middle" fill="#8EC0CE" fontSize="9.5" fontWeight="600">
                Lakshadweep
              </text>
              <text x="515" y="512" textAnchor="middle" fill="#8EC0CE" fontSize="9.5" fontWeight="600">
                Andaman &amp; Nicobar Islands
              </text>

              {/* Secondary National Feeder & Island Postal Corridors */}
              <g fill="none" stroke="#8EC0CE" strokeWidth="1.5" strokeDasharray="3 4" opacity="0.55">
                {FEEDER_PATHS.map((d, i) => (
                  <path key={i} d={d} />
                ))}
              </g>

              {/* Kashmir Origin Highlight */}
              <circle cx="158" cy="74" r="24" fill="#E6AA3A" opacity="0.16" pointerEvents="none" />

              {/* Full Planned Trunk Highway Line */}
              <path
                ref={pathRef}
                d={HIGHWAY_PATH_D}
                fill="none"
                stroke="#4D8E9E"
                strokeWidth="2.8"
                strokeDasharray="5 5"
                strokeLinecap="round"
                pointerEvents="none"
              />

              {/* Animated Gold Progress Trail Behind the Moving Vehicle */}
              {pathTotalLen > 0 && (
                <path
                  d={HIGHWAY_PATH_D}
                  fill="none"
                  stroke="url(#routeGoldGrad)"
                  strokeWidth="3.8"
                  strokeLinecap="round"
                  strokeDasharray={pathTotalLen}
                  strokeDashoffset={pathTotalLen * (1 - progress)}
                  filter="url(#routeGlow)"
                  pointerEvents="none"
                />
              )}

              {/* Regional Highway Checkpoints */}
              {ROUTE_STOPS.map((stop, idx) => {
                const reached = progress + 0.015 >= stop.progressAt;
                const isCurrent = idx === activeStopIndex;
                const offsetX = stop.labelAlign === 'left' ? -12 : 12;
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
                        r="14"
                        fill="none"
                        stroke="#E6AA3A"
                        strokeWidth="1.5"
                        opacity="0.75"
                      />
                    )}
                    <circle
                      cx={stop.x}
                      cy={stop.y}
                      r={isCurrent ? 6.5 : reached ? 5 : 4.2}
                      fill={isCurrent ? '#E6AA3A' : reached ? '#E6AA3A' : '#0D3B49'}
                      stroke={reached ? '#07242C' : '#6AA6B8'}
                      strokeWidth="1.8"
                    />
                    <text
                      x={stop.x + offsetX}
                      y={stop.y - 2}
                      textAnchor={textAnchor}
                      fill={isCurrent ? '#E6AA3A' : reached ? '#F6F9FB' : '#8EC0CE'}
                      fontSize={isCurrent ? '11.5' : '10'}
                      fontWeight={isCurrent ? '700' : '600'}
                    >
                      {stop.cityHub.split(' · ')[0]}
                    </text>
                  </g>
                );
              })}

              {/* Animated Kashmir Ayurveda Delivery Truck Moving State-to-State Across India */}
              <g
                transform={`translate(${truckPose.x}, ${truckPose.y}) rotate(${truckPose.angle}) scale(${truckPose.movingLeft ? -1 : 1}, 1)`}
                pointerEvents="none"
              >
                <ellipse cx="0" cy="14" rx="28" ry="5.5" fill="#051A20" opacity="0.65" />
                <g transform="translate(-28, -14)">
                  {/* Cargo Container Box */}
                  <rect
                    x="0"
                    y="0"
                    width="42"
                    height="20"
                    rx="3"
                    fill="#F6F9FB"
                    stroke="#E6AA3A"
                    strokeWidth="1.6"
                  />
                  {/* Saffron Gold Bottom Trim Stripe */}
                  <rect x="0.8" y="15.2" width="40.4" height="3.8" rx="1" fill="#C97A16" />
                  {/* Brand Text Painted on Truck Body (Counter-flipped when moving left so always legible) */}
                  <g transform={truckPose.movingLeft ? 'translate(42, 0) scale(-1, 1)' : undefined}>
                    <text
                      x="21"
                      y="7.4"
                      textAnchor="middle"
                      fill="#0D3B49"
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
                      fill="#C97A16"
                      fontSize="5.4"
                      fontWeight="800"
                      letterSpacing="0.3"
                    >
                      AYURVEDA
                    </text>
                  </g>
                  {/* Truck Cab */}
                  <path
                    d="M 42 5 L 51 5 L 55 11.5 L 55 20 L 42 20 Z"
                    fill="#E6AA3A"
                    stroke="#07242C"
                    strokeWidth="1"
                  />
                  {/* Windshield */}
                  <path d="M 44 7 L 50 7 L 52.8 11.5 L 44 11.5 Z" fill="#0D3B49" />
                  {/* Headlight Beam */}
                  <polygon points="55,13.5 70,9 70,21 55,17.5" fill="#E6AA3A" opacity="0.28" />
                  {/* Wheels */}
                  <circle cx="10" cy="21" r="4.2" fill="#0F1F28" stroke="#F6F9FB" strokeWidth="1.4" />
                  <circle cx="31" cy="21" r="4.2" fill="#0F1F28" stroke="#F6F9FB" strokeWidth="1.4" />
                  <circle cx="48" cy="21" r="4.2" fill="#0F1F28" stroke="#F6F9FB" strokeWidth="1.4" />
                </g>
              </g>
            </svg>
          </div>

          {/* Video Timeline & Playback Controls */}
          <div className="px-5 py-4 bg-[#07242C] border-t border-[#155464] space-y-3">
            <div className="flex items-center gap-3">
              <span className="font-mono text-[11px] text-[#F6F9FB]/75 tabular-nums shrink-0">
                {formatReelTime(progress * JOURNEY_DURATION_SECONDS)}
              </span>
              <input
                type="range"
                min={0}
                max={1000}
                value={Math.round(progress * 1000)}
                onChange={(e) => setProgress(Number(e.target.value) / 1000)}
                aria-label="Scrub delivery journey timeline across India"
                className="flex-1 accent-[#E6AA3A] h-1.5 cursor-pointer"
              />
              <span className="font-mono text-[11px] text-[#F6F9FB]/60 tabular-nums shrink-0">
                {formatReelTime(JOURNEY_DURATION_SECONDS)}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPlaying((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E6AA3A] text-[#07242C] text-xs font-semibold hover:bg-[#E6AA3A] transition-colors cursor-pointer"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span>Play Route</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleReplay}
                  aria-label="Replay journey from Kashmir"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#155464] text-[#F6F9FB] text-xs font-medium hover:bg-[#0D3B49] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Replay</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSpeedMultiplier((prev) => (prev === 1 ? 2 : 1))}
                  className="px-2.5 py-2 rounded-lg border border-[#155464] font-mono text-xs font-semibold text-[#E6AA3A] hover:bg-[#0D3B49] transition-colors cursor-pointer"
                  title="Toggle animation speed"
                >
                  {speedMultiplier}x
                </button>
              </div>

              <p className="text-xs text-[#F6F9FB]/80 truncate">
                Passing <span className="font-semibold text-[#E6AA3A]">{activeStop.title}</span> ·{' '}
                <span className="font-mono">{activeStop.transitEta}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Right: Active State Details + Region Jump Chapters + All Courier Partners */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-5">
          {/* Active State / Hovered State Info */}
          <div className="bg-[#FFFFFF] border border-[#D2DEE6] rounded-2xl p-6 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#A8253A]">
                <MapPin className="w-3.5 h-3.5" />
                <span>
                  {hoveredLocation
                    ? STATE_LOOKUP[hoveredLocation.id]?.zone || 'All-India Reach'
                    : `Chapter ${activeStop.stepNumber} · En Route`}
                </span>
              </div>
              <span className="font-mono text-xs font-semibold text-[#0D3B49] tabular-nums">
                {hoveredLocation
                  ? STATE_LOOKUP[hoveredLocation.id]?.eta || '3–5 Days'
                  : activeStop.transitEta}
              </span>
            </div>

            <div>
              <h3 className="font-display text-2xl font-semibold text-[#0F1F28]">
                {hoveredLocation ? hoveredLocation.name : activeStop.title}
              </h3>
              <p className="text-xs font-medium text-[#1E5263] mt-0.5">
                {hoveredLocation
                  ? `Couriers: ${STATE_LOOKUP[hoveredLocation.id]?.couriers || 'Delhivery · DTDC · India Post'}`
                  : `${activeStop.cityHub} · ${activeStop.courier} (${activeStop.serviceMode})`}
              </p>
            </div>

            <p className="text-sm text-[#3E5360] leading-relaxed">
              {hoveredLocation
                ? `Every pin code in ${hoveredLocation.name} is serviceable with cushioned, tamper-evident glass packaging dispatched straight from Pampore, Kashmir.`
                : activeStop.highlights}
            </p>
          </div>

          {/* Clickable State Chapters */}
          <div className="bg-[#FFFFFF] border border-[#D2DEE6] rounded-2xl p-5 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1E5263]">
              Select a Region to Jump Route ({indiaData.locations.length} States &amp; UTs Live)
            </p>
            <div className="grid grid-cols-2 gap-2">
              {ROUTE_STOPS.map((stop, idx) => {
                const isSelected = idx === activeStopIndex;
                return (
                  <button
                    key={stop.id}
                    type="button"
                    onClick={() => {
                      setHoveredStateId(null);
                      setProgress(stop.progressAt);
                    }}
                    className={`text-left px-3 py-2.5 rounded-lg border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#0D3B49] text-[#F6F9FB] border-[#C97A16]'
                        : 'bg-[#F6F9FB] text-[#0F1F28] border-[#D2DEE6] hover:border-[#C97A16]'
                    }`}
                  >
                    <p
                      className={`font-mono text-[10px] font-semibold ${
                        isSelected ? 'text-[#E6AA3A]' : 'text-[#A8253A]'
                      }`}
                    >
                      {stop.stepNumber} · {stop.courier.split(' · ')[0]}
                    </p>
                    <p className="text-xs font-semibold truncate mt-0.5">{stop.title}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pan-India Courier Directory */}
          <div className="bg-[#FFFFFF] border border-[#D2DEE6] rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A8253A]">
                All Courier Partners Delivering Across India
              </p>
              <PackageCheck className="w-4 h-4 text-[#0D3B49] shrink-0" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {COURIER_PARTNERS.map((partner) => (
                <div
                  key={partner.id}
                  className="p-3 rounded-xl bg-[#F6F9FB] border border-[#D2DEE6] space-y-0.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#0F1F28]">{partner.name}</span>
                    <span className="font-mono text-[10px] font-semibold text-[#0D3B49] tracking-wider">
                      {partner.code}
                    </span>
                  </div>
                  <p className="text-[11px] font-medium text-[#1E5263]">{partner.coverage}</p>
                  <p className="text-[11px] text-[#3E5360]">{partner.specialty}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
