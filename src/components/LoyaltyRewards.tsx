import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Award, CheckCircle2, Copy, Gift, Leaf, Sparkles, ArrowRight } from 'lucide-react';
import { formatINR } from '../lib/api';
import { useStore } from '../context/StoreContext';
import type { Order, User } from '../types';

interface LoyaltyRewardsProps {
  user: User;
  orders: Order[];
}

interface LoyaltyTier {
  id: 'initiate' | 'patron' | 'collector';
  name: string;
  minPoints: number;
  maxPoints: number | null;
  tagline: string;
  multiplier: string;
  perks: string[];
  couponCode?: string;
  couponHint?: string;
}

const LOYALTY_TIERS: LoyaltyTier[] = [
  {
    id: 'initiate',
    name: 'Karewa Initiate',
    minPoints: 0,
    maxPoints: 299,
    tagline: 'Entry apothecary membership',
    multiplier: '1 pt / ₹10 spent',
    perks: [
      '100 welcome harvest points on registration',
      'Member savings with code WELCOME200 (₹200 off ₹1,500+)',
      'Seasonal Pampore crocus harvest notifications',
    ],
    couponCode: 'WELCOME200',
    couponHint: 'Flat ₹200 off orders ₹1,500+',
  },
  {
    id: 'patron',
    name: 'Saffron Patron',
    minPoints: 300,
    maxPoints: 999,
    tagline: 'Returning ritual enthusiast',
    multiplier: '1.25x harvest points',
    perks: [
      'Unlocked member privilege code PAMPORE10 (10% off ₹999+)',
      'Priority batch allocation for fresh autumn Mongra Saffron',
      'Complimentary linen gift wrapping on ceremonial orders',
    ],
    couponCode: 'PAMPORE10',
    couponHint: '10% off orders ₹999+',
  },
  {
    id: 'collector',
    name: 'Himalayan Collector',
    minPoints: 1000,
    maxPoints: null,
    tagline: 'Highest connoisseur status',
    multiplier: '1.5x harvest points',
    perks: [
      'Complimentary Raw Sulai Honey or Kahwa tasting tin on orders ₹2,500+',
      'Dedicated WhatsApp Ayurvedic concierge & custom gifting curation',
      'First reserve access to limited high-altitude Shilajit lots',
    ],
  },
];

export function LoyaltyRewards({ user, orders }: LoyaltyRewardsProps) {
  const { notify } = useStore();

  const loyaltySummary = useMemo(() => {
    const eligibleOrders = orders.filter(
      (ord) => ord.orderStatus !== 'cancelled' && ord.orderStatus !== 'refunded'
    );

    const orderLedger = eligibleOrders.map((ord) => ({
      id: ord.id,
      orderNumber: ord.orderNumber,
      createdAt: ord.createdAt,
      amount: ord.totalAmount,
      points: Math.max(0, Math.floor(ord.totalAmount / 10)),
    }));

    const purchasePoints = orderLedger.reduce((sum, item) => sum + item.points, 0);
    const totalSpent = orderLedger.reduce((sum, item) => sum + item.amount, 0);
    const welcomeBonus = 100;
    const totalPoints = welcomeBonus + purchasePoints;

    let currentTierIdx = 0;
    for (let i = 0; i < LOYALTY_TIERS.length; i++) {
      if (totalPoints >= LOYALTY_TIERS[i].minPoints) {
        currentTierIdx = i;
      }
    }

    const currentTier = LOYALTY_TIERS[currentTierIdx];
    const nextTier = LOYALTY_TIERS[currentTierIdx + 1] || null;

    const progressPercent = nextTier
      ? Math.min(
          100,
          Math.max(
            4,
            Math.round(
              ((totalPoints - currentTier.minPoints) /
                (nextTier.minPoints - currentTier.minPoints)) *
                100
            )
          )
        )
      : 100;

    const pointsToNext = nextTier ? Math.max(0, nextTier.minPoints - totalPoints) : 0;

    return {
      totalPoints,
      purchasePoints,
      welcomeBonus,
      totalSpent,
      eligibleOrderCount: eligibleOrders.length,
      currentTierIdx,
      currentTier,
      nextTier,
      progressPercent,
      pointsToNext,
      orderLedger,
    };
  }, [orders]);

  const handleCopyCode = (code: string, label: string) => {
    navigator.clipboard?.writeText(code).then(
      () => notify(`Copied ${label} (${code}) for checkout`),
      () => notify('Could not copy code to clipboard', 'error')
    );
  };

  return (
    <section
      aria-labelledby="loyalty-rewards-heading"
      className="bg-white border border-[#DCE5E8] rounded-xl overflow-hidden"
    >
      {/* Top Active Balance & Tier Progression Banner */}
      <div className="bg-[#002B36] text-[#F6F8F9] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#7DD3C0]">
            <Award className="w-4 h-4" />
            <span>Pampore Harvest Circle</span>
          </div>

          <div>
            <h2
              id="loyalty-rewards-heading"
              className="font-display text-3xl sm:text-4xl font-semibold text-white"
            >
              {loyaltySummary.currentTier.name}
            </h2>
            <p className="text-xs sm:text-sm text-[#F6F8F9]/75 mt-1">
              {loyaltySummary.currentTier.tagline} · {loyaltySummary.currentTier.multiplier}
            </p>
          </div>

          <div className="space-y-2 pt-1 max-w-xl">
            <div className="flex items-center justify-between text-xs tabular-nums">
              <span className="text-[#F6F8F9]/80 font-medium">
                {loyaltySummary.nextTier
                  ? `Progress to ${loyaltySummary.nextTier.name}`
                  : 'Highest Apothecary Tier Unlocked'}
              </span>
              <span className="font-mono text-[#7DD3C0] font-semibold">
                {loyaltySummary.nextTier
                  ? `${loyaltySummary.pointsToNext} pts remaining`
                  : `${loyaltySummary.totalPoints} pts`}
              </span>
            </div>
            <div className="h-2.5 bg-[#25312B] rounded-full overflow-hidden border border-[#36453E]">
              <div
                className="h-full bg-[#C2A073] rounded-full transition-all duration-500"
                style={{ width: `${loyaltySummary.progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 grid grid-cols-2 gap-4">
          <div className="bg-[#25312B] border border-[#36453E] rounded-xl p-4">
            <p className="text-[11px] uppercase tracking-[0.12em] text-[#F6F8F9]/65">
              Harvest Points
            </p>
            <p className="font-display text-4xl font-semibold text-white mt-1 tabular-nums">
              {loyaltySummary.totalPoints.toLocaleString('en-IN')}
            </p>
            <p className="text-[11px] text-[#7DD3C0] mt-1 tabular-nums">
              +{loyaltySummary.purchasePoints} from orders
            </p>
          </div>

          <div className="bg-[#25312B] border border-[#36453E] rounded-xl p-4 flex flex-col justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-[0.12em] text-[#F6F8F9]/65">
                Invite &amp; Earn
              </p>
              <p className="font-mono text-base font-bold text-[#7DD3C0] mt-1.5">
                {user.referralCode}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleCopyCode(user.referralCode, 'referral code')}
              className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-white hover:text-[#7DD3C0] cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" /> Copy Code
            </button>
          </div>
        </div>
      </div>

      {/* Tiered Benefits Comparison Grid */}
      <div className="p-6 sm:p-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#00796B]">
              Membership Privileges
            </p>
            <h3 className="font-display text-2xl font-semibold text-[#0F172A] mt-0.5">
              Tiered Botanical Rewards
            </h3>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F172A] hover:underline whitespace-nowrap"
          >
            Earn More Points on Formulations <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {LOYALTY_TIERS.map((tier, idx) => {
            const isUnlocked = idx <= loyaltySummary.currentTierIdx;
            const isCurrent = idx === loyaltySummary.currentTierIdx;

            return (
              <div
                key={tier.id}
                className={`rounded-xl p-5 border flex flex-col justify-between gap-5 ${
                  isCurrent
                    ? 'bg-[#F6F8F9] border-[#00796B]'
                    : isUnlocked
                    ? 'bg-white border-[#DCE5E8]'
                    : 'bg-[#F6F8F9]/60 border-[#DCE5E8] opacity-85'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-semibold text-[#00796B] tabular-nums">
                      {tier.maxPoints !== null
                        ? `${tier.minPoints}–${tier.maxPoints} pts`
                        : `${tier.minPoints}+ pts`}
                    </span>
                    <span
                      className={`font-semibold uppercase tracking-wider text-[10px] ${
                        isCurrent
                          ? 'text-[#0F172A]'
                          : isUnlocked
                          ? 'text-[#475569]'
                          : 'text-[#64748B]'
                      }`}
                    >
                      {isCurrent ? 'Current Tier' : isUnlocked ? 'Unlocked' : 'Locked'}
                    </span>
                  </div>

                  <div>
                    <h4 className="font-display text-xl font-semibold text-[#0F172A] flex items-center gap-2">
                      {idx === 2 ? (
                        <Sparkles className="w-4 h-4 text-[#00796B] shrink-0" />
                      ) : (
                        <Leaf className="w-4 h-4 text-[#0F172A] shrink-0" />
                      )}
                      {tier.name}
                    </h4>
                    <p className="text-xs text-[#64748B] mt-0.5">{tier.multiplier}</p>
                  </div>

                  <ul className="space-y-2 pt-2 border-t border-[#DCE5E8]">
                    {tier.perks.map((perk) => (
                      <li key={perk} className="flex items-start gap-2 text-xs text-[#475569] leading-relaxed">
                        <CheckCircle2
                          className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                            isUnlocked ? 'text-[#0F172A]' : 'text-[#DCE5E8]'
                          }`}
                        />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {tier.couponCode && (
                  <div className="pt-3 border-t border-[#DCE5E8] flex items-center justify-between gap-2">
                    <div className="text-xs">
                      <p className="font-mono font-semibold text-[#0F172A]">{tier.couponCode}</p>
                      <p className="text-[11px] text-[#64748B]">{tier.couponHint}</p>
                    </div>
                    {isUnlocked ? (
                      <button
                        type="button"
                        onClick={() => handleCopyCode(tier.couponCode!, 'reward code')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#00796B] text-[#F6F8F9] text-xs font-medium hover:bg-[#005B4F] cursor-pointer"
                      >
                        <Gift className="w-3.5 h-3.5 text-[#7DD3C0]" />
                        Copy
                      </button>
                    ) : (
                      <span className="text-[11px] font-medium text-[#64748B] tabular-nums">
                        At {tier.minPoints} pts
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Points Activity Summary */}
        <div className="pt-6 border-t border-[#DCE5E8]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#64748B]">
              Recent Harvest Points Activity
            </h4>
            <p className="text-xs text-[#475569] tabular-nums">
              Lifetime qualifying spend:{' '}
              <span className="font-semibold text-[#0F172A]">
                {formatINR(loyaltySummary.totalSpent)}
              </span>{' '}
              across {loyaltySummary.eligibleOrderCount}{' '}
              {loyaltySummary.eligibleOrderCount === 1 ? 'order' : 'orders'}
            </p>
          </div>

          <div className="divide-y divide-[#EEF4F3] bg-[#F6F8F9] rounded-xl border border-[#DCE5E8] px-4">
            <div className="py-2.5 flex items-center justify-between text-xs">
              <span className="text-[#475569]">Welcome Apothecary Registration Bonus</span>
              <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                +{loyaltySummary.welcomeBonus} pts
              </span>
            </div>
            {loyaltySummary.orderLedger.slice(0, 4).map((entry) => (
              <div key={entry.id} className="py-2.5 flex items-center justify-between text-xs gap-4">
                <span className="text-[#0F172A] truncate">
                  Order <span className="font-mono font-semibold">{entry.orderNumber}</span> ·{' '}
                  {new Date(entry.createdAt).toLocaleDateString('en-IN')} ({formatINR(entry.amount)})
                </span>
                <span className="font-mono font-semibold text-[#0F172A] tabular-nums shrink-0">
                  +{entry.points} pts
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
