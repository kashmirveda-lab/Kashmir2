import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  MessageSquarePlus,
  Pencil,
  ShieldCheck,
  Star,
  ThumbsUp,
  Trash2,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import type { Review } from '../types';

interface ProductReviewProps {
  productId: string;
  productName: string;
  ratingAvg: number;
  reviews: Review[];
  onReviewSubmitted?: (
    review: Review,
    updatedStats?: { ratingAvg: number; reviewCount: number }
  ) => void;
  onReviewUpdated?: (review: Review) => void;
  onReviewDeleted?: (reviewId: string) => void;
}

type SortMode = 'newest' | 'highest' | 'lowest';

const RATING_LABELS: Record<'en' | 'hi', Record<number, string>> = {
  en: {
    5: 'Exceptional',
    4: 'Very Good',
    3: 'Good',
    2: 'Fair',
    1: 'Needs Improvement',
  },
  hi: {
    5: 'अति उत्तम',
    4: 'बहुत अच्छा',
    3: 'अच्छा',
    2: 'ठीक',
    1: 'सुधार की आवश्यकता',
  },
};

function StarSelector({
  value,
  hoverValue,
  onHover,
  onChange,
  lang,
  labelId,
}: {
  value: number;
  hoverValue: number | null;
  onHover: (star: number | null) => void;
  onChange: (star: number) => void;
  lang: 'en' | 'hi';
  labelId?: string;
}) {
  const activeDisplay = hoverValue ?? value;
  return (
    <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 bg-[#F6F8F9] border border-[#DCE5E8] rounded-lg">
      <div
        className="flex items-center gap-1.5"
        role="radiogroup"
        aria-labelledby={labelId}
        aria-label={labelId ? undefined : 'Star rating'}
      >
        {[1, 2, 3, 4, 5].map((starVal) => (
          <button
            key={starVal}
            type="button"
            role="radio"
            aria-checked={value === starVal}
            aria-label={`${starVal} ${starVal === 1 ? 'star' : 'stars'}`}
            onMouseEnter={() => onHover(starVal)}
            onMouseLeave={() => onHover(null)}
            onClick={() => onChange(starVal)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
                e.preventDefault();
                onChange(Math.min(5, value + 1));
              } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
                e.preventDefault();
                onChange(Math.max(1, value - 1));
              }
            }}
            className="p-0.5 cursor-pointer transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00796B] rounded"
          >
            <Star
              className={`w-5 h-5 transition-colors ${
                starVal <= activeDisplay
                  ? 'fill-[#F59E0B] text-[#F59E0B]'
                  : 'text-[#DCE5E8]'
              }`}
            />
          </button>
        ))}
      </div>
      <span className="text-xs font-medium text-[#0F172A] tabular-nums">
        {activeDisplay}/5 · {RATING_LABELS[lang][activeDisplay]}
      </span>
    </div>
  );
}

export function ProductReview({
  productId,
  productName,
  ratingAvg,
  reviews,
  onReviewSubmitted,
  onReviewUpdated,
  onReviewDeleted,
}: ProductReviewProps) {
  const {
    user,
    signInWithGoogle,
    notify,
    submitProductReview,
    updateProductReview,
    deleteProductReview,
    canManageReview,
  } = useStore();
  const { lang, ui } = useLanguage();

  const [customerName, setCustomerName] = useState(user?.name || '');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const [filterRating, setFilterRating] = useState<number | 'all'>('all');
  const [sortMode, setSortMode] = useState<SortMode>('newest');
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [helpfulVotes, setHelpfulVotes] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem('ka_helpful_reviews');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  // Inline edit / delete state for user's own reviews
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRating, setEditRating] = useState(5);
  const [editHoverRating, setEditHoverRating] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editComment, setEditComment] = useState('');
  const [editBusy, setEditBusy] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deleteBusyId, setDeleteBusyId] = useState<string | null>(null);

  const toggleHelpful = (reviewId: string) => {
    setHelpfulVotes((prev) => {
      const next = { ...prev, [reviewId]: !prev[reviewId] };
      try {
        localStorage.setItem('ka_helpful_reviews', JSON.stringify(next));
      } catch {
        // Ignore storage quota issues
      }
      return next;
    });
  };

  useEffect(() => {
    if (user?.name) {
      setCustomerName((prev) => prev || user.name);
    }
  }, [user?.name]);

  const breakdown = useMemo(() => {
    const counts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    for (const r of reviews) {
      const star = Math.min(5, Math.max(1, Math.round(r.rating)));
      counts[star] = (counts[star] || 0) + 1;
    }
    const total = reviews.length;
    return [5, 4, 3, 2, 1].map((stars) => ({
      stars,
      count: counts[stars],
      percent: total > 0 ? Math.round((counts[stars] / total) * 100) : 0,
    }));
  }, [reviews]);

  const computedAverage = useMemo(() => {
    if (reviews.length === 0) return ratingAvg;
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return Number((sum / reviews.length).toFixed(1));
  }, [reviews, ratingAvg]);

  const recommendPercent = useMemo(() => {
    if (reviews.length === 0) return null;
    const positive = reviews.filter((r) => r.rating >= 4).length;
    return Math.round((positive / reviews.length) * 100);
  }, [reviews]);

  const visibleReviews = useMemo(() => {
    const filtered =
      filterRating === 'all'
        ? [...reviews]
        : reviews.filter((r) => Math.round(r.rating) === filterRating);

    if (sortMode === 'highest') {
      return filtered.sort((a, b) => b.rating - a.rating || b.createdAt.localeCompare(a.createdAt));
    }
    if (sortMode === 'lowest') {
      return filtered.sort((a, b) => a.rating - b.rating || b.createdAt.localeCompare(a.createdAt));
    }
    return filtered.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [reviews, filterRating, sortMode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSubmittedSuccess(false);

    const cleanName = customerName.trim();
    const cleanTitle = title.trim();
    const cleanComment = comment.trim();
    const minCommentLen = user ? 10 : 5;

    if (!cleanName || cleanName.length > 120) {
      setFormError(
        lang === 'hi'
          ? 'कृपया अपना नाम दर्ज करें (1–120 अक्षर)।'
          : 'Please enter your display name (1–120 characters).'
      );
      return;
    }
    if (cleanTitle.length > 0 && (cleanTitle.length < 3 || cleanTitle.length > 160)) {
      setFormError(
        lang === 'hi'
          ? 'समीक्षा शीर्षक 3 से 160 अक्षरों के बीच होना चाहिए।'
          : 'Headline should be between 3 and 160 characters (or leave blank).'
      );
      return;
    }
    if (cleanComment.length < minCommentLen || cleanComment.length > 2000) {
      setFormError(
        lang === 'hi'
          ? `कृपया कम से कम ${minCommentLen} अक्षरों में अपना अनुभव साझा करें।`
          : `Please share at least ${minCommentLen} characters about your experience.`
      );
      return;
    }

    setSubmitting(true);
    try {
      const { review, savedTo } = await submitProductReview(productId, {
        customerName: cleanName,
        rating,
        title: cleanTitle || undefined,
        comment: cleanComment,
        lang,
      });
      const nextCount = reviews.length + 1;
      const nextSum = reviews.reduce((s, r) => s + r.rating, 0) + review.rating;
      const nextAvg = Number((nextSum / nextCount).toFixed(1));
      onReviewSubmitted?.(review, { ratingAvg: nextAvg, reviewCount: nextCount });
      setTitle('');
      setComment('');
      setRating(5);
      setSubmittedSuccess(true);
      notify(
        lang === 'hi'
          ? 'धन्यवाद! आपकी समीक्षा सहेजी गई है।'
          : savedTo === 'cloud'
          ? 'Thank you! Your review has been published.'
          : 'Thank you! Your review has been saved.'
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not publish review';
      setFormError(message);
      notify(message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (rev: Review) => {
    setEditingId(rev.id);
    setEditRating(Math.min(5, Math.max(1, Math.round(rev.rating))));
    setEditHoverRating(null);
    setEditTitle(rev.title);
    setEditComment(rev.comment);
    setConfirmDeleteId(null);
  };

  const handleSaveEdit = async (rev: Review) => {
    const cleanTitle = editTitle.trim();
    const cleanComment = editComment.trim();
    const minCommentLen = rev.id.startsWith('local_rev_') ? 5 : 10;
    if (cleanTitle.length < 3 || cleanTitle.length > 160) {
      notify('Headline must be between 3 and 160 characters.', 'error');
      return;
    }
    if (cleanComment.length < minCommentLen || cleanComment.length > 2000) {
      notify(`Review feedback must be between ${minCommentLen} and 2000 characters.`, 'error');
      return;
    }

    setEditBusy(true);
    try {
      const updated = await updateProductReview(
        rev.id,
        productId,
        {
          rating: editRating,
          title: cleanTitle,
          comment: cleanComment,
        },
        reviews
      );
      onReviewUpdated?.(updated);
      setEditingId(null);
      notify(lang === 'hi' ? 'समीक्षा अपडेट हो गई।' : 'Your review has been updated.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not update review', 'error');
    } finally {
      setEditBusy(false);
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    setDeleteBusyId(reviewId);
    try {
      await deleteProductReview(reviewId, productId, reviews);
      onReviewDeleted?.(reviewId);
      setConfirmDeleteId(null);
      notify(lang === 'hi' ? 'समीक्षा हटाई गई।' : 'Your review has been removed.', 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not delete review', 'error');
    } finally {
      setDeleteBusyId(null);
    }
  };

  return (
    <section
      id="customer-reviews"
      aria-labelledby="reviews-heading"
      className="mt-20 pt-14 border-t border-[#DCE5E8]"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#00796B]">
            {ui.reviews.kicker}
          </p>
          <h2
            id="reviews-heading"
            className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#0F172A] mt-1"
          >
            {ui.reviews.heading} ({reviews.length})
          </h2>
        </div>

        {reviews.length > 0 && (
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-white rounded-lg border border-[#DCE5E8]">
              <button
                type="button"
                onClick={() => setFilterRating('all')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  filterRating === 'all'
                    ? 'bg-[#00796B] text-[#F6F8F9]'
                    : 'text-[#475569] hover:text-[#00796B]'
                }`}
              >
                {ui.reviews.all} ({reviews.length})
              </button>
              {[5, 4, 3, 2, 1].map((stars) => {
                const count = breakdown.find((b) => b.stars === stars)?.count || 0;
                if (count === 0) return null;
                return (
                  <button
                    key={stars}
                    type="button"
                    onClick={() => setFilterRating(filterRating === stars ? 'all' : stars)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors tabular-nums cursor-pointer ${
                      filterRating === stars
                        ? 'bg-[#00796B] text-[#F6F8F9]'
                        : 'text-[#475569] hover:text-[#00796B]'
                    }`}
                  >
                    {stars} ★ ({count})
                  </button>
                );
              })}
            </div>

            <select
              aria-label="Sort customer reviews"
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              className="px-3 py-2 text-xs font-medium bg-white border border-[#DCE5E8] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#00796B] cursor-pointer"
            >
              <option value="newest">{lang === 'hi' ? 'नवीनतम' : 'Most Recent'}</option>
              <option value="highest">{lang === 'hi' ? 'उच्चतम रेटिंग' : 'Highest Rated'}</option>
              <option value="lowest">{lang === 'hi' ? 'कम रेटिंग' : 'Lowest Rated'}</option>
            </select>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Rating Summary & Customer Testimonials */}
        <div className="lg:col-span-7 space-y-6">
          {/* Overall Rating Summary Card */}
          <div className="bg-white border border-[#DCE5E8] rounded-xl p-6 sm:p-7 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
            <div className="sm:col-span-5 text-center sm:text-left sm:border-r sm:border-[#DCE5E8] sm:pr-6">
              <div className="flex items-baseline justify-center sm:justify-start gap-1.5">
                <span className="font-display text-5xl font-semibold text-[#0F172A] tabular-nums leading-none">
                  {computedAverage.toFixed(1)}
                </span>
                <span className="text-sm font-medium text-[#64748B] tabular-nums">/ 5</span>
              </div>
              <div className="flex items-center justify-center sm:justify-start gap-1 text-[#F59E0B] mt-2.5">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star
                    key={idx}
                    className={`w-4 h-4 ${
                      idx < Math.round(computedAverage)
                        ? 'fill-[#F59E0B] text-[#F59E0B]'
                        : 'text-[#DCE5E8]'
                    }`}
                  />
                ))}
              </div>
              <p className="text-xs text-[#64748B] mt-2 tabular-nums">
                {ui.reviews.basedOn} {reviews.length}{' '}
                {reviews.length === 1
                  ? ui.reviews.verifiedReviewSingle
                  : ui.reviews.verifiedReviewPlural}
              </p>
              {recommendPercent !== null && (
                <p className="text-[11px] font-medium text-[#0F172A] mt-1 tabular-nums">
                  {recommendPercent}%{' '}
                  {lang === 'hi' ? 'ग्राहक इसकी अनुशंसा करते हैं' : 'of patrons recommend this'}
                </p>
              )}
              <div className="mt-2 inline-flex items-center gap-1 text-[11px] text-[#475569]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#00796B]" />
                <span>{lang === 'hi' ? 'सत्यापित ग्राहक समीक्षाएँ' : 'Authentic Buyer Feedback'}</span>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById('write-review-form');
                    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    const firstInput = el?.querySelector<HTMLInputElement>('input');
                    firstInput?.focus({ preventScroll: true });
                  }}
                  className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#00796B] text-[#F6F8F9] text-xs font-medium hover:bg-[#005B4F] transition-colors cursor-pointer"
                >
                  <MessageSquarePlus className="w-3.5 h-3.5 text-[#7DD3C0]" />
                  {ui.reviews.writeReview}
                </button>
              </div>
            </div>

            <div className="sm:col-span-7 space-y-2.5">
              {breakdown.map((row) => (
                <button
                  key={row.stars}
                  type="button"
                  onClick={() =>
                    setFilterRating((prev) => (prev === row.stars ? 'all' : row.stars))
                  }
                  disabled={row.count === 0}
                  className={`w-full flex items-center gap-3 text-xs tabular-nums px-2 py-1 rounded-md border transition-colors ${
                    row.count > 0 ? 'cursor-pointer hover:bg-[#F6F8F9]' : 'opacity-55'
                  } ${
                    filterRating === row.stars
                      ? 'bg-[#EEF4F3] border-[#CBD5E1] font-semibold'
                      : 'border-transparent'
                  }`}
                >
                  <span className="w-8 font-medium text-[#0F172A] shrink-0 text-left">
                    {row.stars} ★
                  </span>
                  <div className="flex-1 h-2 bg-[#EEF4F3] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        filterRating === row.stars ? 'bg-[#00796B]' : 'bg-[#00796B]'
                      }`}
                      style={{ width: `${row.percent}%` }}
                    />
                  </div>
                  <span className="w-9 text-right text-[#475569]">{row.percent}%</span>
                  <span className="w-7 text-right text-[#64748B]">({row.count})</span>
                </button>
              ))}
            </div>
          </div>

          {/* Testimonials Feed */}
          {visibleReviews.length === 0 ? (
            <div className="bg-white border border-[#DCE5E8] rounded-xl p-8 text-center">
              <p className="font-display text-2xl font-semibold text-[#0F172A]">
                {reviews.length === 0
                  ? `${ui.reviews.beFirst} ${productName}`
                  : ui.reviews.noMatchFilter}
              </p>
              <p className="text-sm text-[#475569] mt-1">
                {reviews.length === 0 ? ui.reviews.signInHint : ui.reviews.selectAllHint}
              </p>
              {reviews.length > 0 && filterRating !== 'all' && (
                <button
                  type="button"
                  onClick={() => setFilterRating('all')}
                  className="mt-4 px-4 py-2 text-xs font-medium border border-[#00796B] text-[#0F172A] rounded-lg hover:bg-[#F6F8F9] cursor-pointer"
                >
                  {ui.reviews.all} ({reviews.length})
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {(showAllReviews ? visibleReviews : visibleReviews.slice(0, 4)).map((rev) => {
                const isOwnReview = canManageReview(rev);
                const isEditing = editingId === rev.id;
                const votedHelpful = Boolean(helpfulVotes[rev.id]);

                return (
                  <article
                    key={rev.id}
                    className="bg-white p-6 rounded-xl border border-[#DCE5E8] space-y-3"
                  >
                    {isEditing ? (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-[#0F172A]">
                            {lang === 'hi' ? 'अपनी समीक्षा संपादित करें' : 'Edit Your Review'}
                          </span>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="text-xs text-[#64748B] hover:text-[#00796B] cursor-pointer"
                          >
                            {lang === 'hi' ? 'रद्द करें' : 'Cancel'}
                          </button>
                        </div>
                        <StarSelector
                          value={editRating}
                          hoverValue={editHoverRating}
                          onHover={setEditHoverRating}
                          onChange={setEditRating}
                          lang={lang}
                        />
                        <input
                          type="text"
                          value={editTitle}
                          maxLength={160}
                          onChange={(e) => setEditTitle(e.target.value)}
                          placeholder="Headline"
                          className="w-full px-3.5 py-2 text-sm bg-[#F6F8F9] border border-[#DCE5E8] rounded-lg focus:outline-none focus:border-[#00796B]"
                        />
                        <textarea
                          rows={3}
                          value={editComment}
                          maxLength={2000}
                          onChange={(e) => setEditComment(e.target.value)}
                          placeholder="Your experience..."
                          className="w-full px-3.5 py-2 text-sm bg-[#F6F8F9] border border-[#DCE5E8] rounded-lg focus:outline-none focus:border-[#00796B]"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="px-3.5 py-2 text-xs font-medium border border-[#DCE5E8] text-[#475569] rounded-lg hover:bg-[#F6F8F9] cursor-pointer"
                          >
                            {lang === 'hi' ? 'रद्द करें' : 'Cancel'}
                          </button>
                          <button
                            type="button"
                            disabled={editBusy}
                            onClick={() => handleSaveEdit(rev)}
                            className="px-4 py-2 text-xs font-medium bg-[#00796B] text-[#F6F8F9] rounded-lg hover:bg-[#005B4F] disabled:opacity-60 cursor-pointer"
                          >
                            {editBusy
                              ? lang === 'hi'
                                ? 'सहेजा जा रहा है...'
                                : 'Saving...'
                              : lang === 'hi'
                              ? 'बदलाव सहेजें'
                              : 'Save Changes'}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center justify-between gap-4">
                          <div
                            className="flex items-center gap-1.5 text-[#F59E0B]"
                            aria-label={`${rev.rating} out of 5 stars`}
                          >
                            <span className="inline-flex items-center gap-0.5">
                              {Array.from({ length: 5 }).map((_, idx) => (
                                <Star
                                  key={idx}
                                  className={`w-3.5 h-3.5 ${
                                    idx < rev.rating
                                      ? 'fill-[#F59E0B] text-[#F59E0B]'
                                      : 'text-[#DCE5E8]'
                                  }`}
                                />
                              ))}
                            </span>
                            <span className="text-[11px] font-medium text-[#64748B] tabular-nums ml-1">
                              {rev.rating.toFixed(1)}
                            </span>
                          </div>
                          <time
                            dateTime={rev.createdAt}
                            className="text-xs text-[#64748B] tabular-nums"
                          >
                            {new Date(rev.createdAt).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </time>
                        </div>

                        <div>
                          <h3 className="font-display text-lg font-medium text-[#0F172A] leading-snug">
                            {rev.title}
                          </h3>
                          <p className="text-sm text-[#475569] mt-1.5 leading-relaxed whitespace-pre-line">
                            {rev.comment}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-[#EEF4F3] flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-medium text-[#0F172A]">{rev.customerName}</span>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 text-[#475569] font-medium">
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#0F172A]" />
                              {rev.userId ? ui.reviews.verifiedPatron : lang === 'hi' ? 'प्रमाणित ग्राहक' : 'Verified Buyer'}
                            </span>
                          </div>

                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => toggleHelpful(rev.id)}
                              aria-pressed={votedHelpful}
                              className={`inline-flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer ${
                                votedHelpful
                                  ? 'text-[#00796B]'
                                  : 'text-[#64748B] hover:text-[#00796B]'
                              }`}
                            >
                              <ThumbsUp className={`w-3.5 h-3.5 ${votedHelpful ? 'fill-[#00796B]' : ''}`} />
                              <span className="tabular-nums">
                                {lang === 'hi' ? 'उपयोगी' : 'Helpful'}
                                {votedHelpful ? ' (1)' : ''}
                              </span>
                            </button>

                            {isOwnReview &&
                              (rev.id.startsWith('rev_') || rev.id.startsWith('local_rev_')) && (
                                <div className="flex items-center gap-2 pl-2 border-l border-[#DCE5E8]">
                                  {confirmDeleteId === rev.id ? (
                                    <>
                                      <button
                                        type="button"
                                        disabled={deleteBusyId === rev.id}
                                        onClick={() => handleDeleteReview(rev.id)}
                                        className="px-2.5 py-1 rounded bg-red-600 text-white font-medium hover:bg-red-700 cursor-pointer"
                                      >
                                        {deleteBusyId === rev.id
                                          ? '...'
                                          : lang === 'hi'
                                          ? 'हटाने की पुष्टि करें'
                                          : 'Confirm Delete'}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteId(null)}
                                        className="px-2 py-1 rounded border border-[#DCE5E8] text-[#475569] cursor-pointer"
                                      >
                                        {lang === 'hi' ? 'रद्द' : 'Cancel'}
                                      </button>
                                    </>
                                  ) : (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => startEdit(rev)}
                                        className="inline-flex items-center gap-1 text-[#0F172A] hover:underline font-medium cursor-pointer"
                                      >
                                        <Pencil className="w-3 h-3" />
                                        {lang === 'hi' ? 'संपादित' : 'Edit'}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteId(rev.id)}
                                        className="inline-flex items-center gap-1 text-red-700 hover:underline font-medium cursor-pointer"
                                      >
                                        <Trash2 className="w-3 h-3" />
                                        {lang === 'hi' ? 'हटाएं' : 'Delete'}
                                      </button>
                                    </>
                                  )}
                                </div>
                              )}
                          </div>
                        </div>
                      </>
                    )}
                  </article>
                );
              })}

              {visibleReviews.length > 4 && (
                <div className="pt-2 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setShowAllReviews((prev) => !prev)}
                    className="px-5 py-2.5 rounded-lg border border-[#DCE5E8] bg-white text-xs font-semibold text-[#0F172A] hover:border-[#00796B] transition-colors cursor-pointer"
                  >
                    {showAllReviews
                      ? lang === 'hi'
                        ? 'कम समीक्षाएँ दिखाएँ'
                        : 'Show Fewer Reviews'
                      : lang === 'hi'
                      ? `सभी ${visibleReviews.length} समीक्षाएँ देखें`
                      : `Show All ${visibleReviews.length} Reviews`}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Review Submission Form */}
        <div
          id="write-review-form"
          className="lg:col-span-5 lg:sticky lg:top-24 bg-white p-6 sm:p-7 rounded-xl border border-[#DCE5E8] scroll-mt-24"
        >
          <div className="flex items-center gap-2 mb-1">
            <MessageSquarePlus className="w-4 h-4 text-[#00796B]" />
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#00796B]">
              {ui.reviews.shareExperience}
            </p>
          </div>
          <h3 className="font-display text-2xl font-semibold text-[#0F172A] mb-2">
            {ui.reviews.writeReview}
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4 mt-4" noValidate>
            {user ? (
              <p className="text-xs text-[#475569]">
                {lang === 'hi' ? 'लॉगिन खाता:' : 'Signed in as'}{' '}
                <span className="font-semibold text-[#0F172A]">{user.email}</span>
              </p>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#475569] bg-[#F6F8F9] border border-[#DCE5E8] rounded-lg px-3 py-2">
                <span>
                  {lang === 'hi'
                    ? 'त्वरित समीक्षा (ऐप में सहेजी जाएगी)'
                    : 'Share directly · Saved in your app session'}
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const signed = await signInWithGoogle();
                      notify(`Signed in as ${signed.name}`);
                    } catch (err) {
                      notify(err instanceof Error ? err.message : 'Google sign-in failed', 'error');
                    }
                  }}
                  className="font-semibold text-[#0F172A] hover:underline cursor-pointer"
                >
                  {lang === 'hi' ? 'Google से जुड़ें' : 'Verify with Google'}
                </button>
              </div>
            )}

            <div>
              <label
                htmlFor="review-author-name"
                className="block text-xs font-medium text-[#475569] mb-1.5"
              >
                {ui.reviews.displayName} *
              </label>
              <input
                id="review-author-name"
                type="text"
                required
                maxLength={120}
                value={customerName}
                onChange={(e) => {
                  setCustomerName(e.target.value);
                  if (formError) setFormError('');
                }}
                placeholder="e.g. Meera Kapoor"
                className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8F9] border border-[#DCE5E8] rounded-lg focus:outline-none focus:border-[#00796B]"
              />
            </div>

            <div>
              <span
                id="review-rating-label"
                className="block text-xs font-medium text-[#475569] mb-1.5"
              >
                {ui.reviews.yourRating} *
              </span>
              <StarSelector
                value={rating}
                hoverValue={hoverRating}
                onHover={setHoverRating}
                onChange={setRating}
                lang={lang}
                labelId="review-rating-label"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="review-title"
                  className="block text-xs font-medium text-[#475569]"
                >
                  {ui.reviews.headline}{' '}
                  <span className="font-normal text-[#64748B]">
                    ({lang === 'hi' ? 'वैकल्पिक' : 'optional'})
                  </span>
                </label>
                <span className="text-[11px] text-[#64748B] tabular-nums">
                  {title.trim().length}/160
                </span>
              </div>
              <input
                id="review-title"
                type="text"
                maxLength={160}
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (formError) setFormError('');
                }}
                placeholder={
                  lang === 'hi' ? 'अपना अनुभव संक्षेप में लिखें' : 'Summarize your experience'
                }
                className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8F9] border border-[#DCE5E8] rounded-lg focus:outline-none focus:border-[#00796B]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="review-comment"
                  className="block text-xs font-medium text-[#475569]"
                >
                  {ui.reviews.experience} *
                </label>
                <span className="text-[11px] text-[#64748B] tabular-nums">
                  {comment.trim().length}/2000
                </span>
              </div>
              <textarea
                id="review-comment"
                rows={4}
                required
                minLength={user ? 10 : 5}
                maxLength={2000}
                value={comment}
                onChange={(e) => {
                  setComment(e.target.value);
                  if (formError) setFormError('');
                }}
                placeholder={
                  lang === 'hi'
                    ? `आपके दैनिक उपयोग में ${productName} कैसा रहा?`
                    : `How did ${productName} work in your daily routine?`
                }
                className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8F9] border border-[#DCE5E8] rounded-lg focus:outline-none focus:border-[#00796B]"
              />
            </div>

            {formError && (
              <p role="alert" className="text-xs text-red-700 font-medium">
                {formError}
              </p>
            )}

            {submittedSuccess && (
              <p className="text-xs text-[#0F172A] bg-[#F6F8F9] border border-[#DCE5E8] px-3 py-2 rounded-lg font-medium flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-[#0F172A]" />
                {lang === 'hi'
                  ? 'धन्यवाद — आपकी समीक्षा अब लाइव है!'
                  : 'Thank you — your review is now live!'}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-[#00796B] text-[#F6F8F9] text-sm font-medium rounded-lg hover:bg-[#005B4F] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting ? ui.reviews.publishingBtn : ui.reviews.publishBtn}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
