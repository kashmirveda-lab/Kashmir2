import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  MessageSquarePlus,
  Pencil,
  Star,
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
    <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 bg-[#F7F9F7] border border-[#E1E8E3] rounded-lg">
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
            className="p-0.5 cursor-pointer transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#174136] rounded"
          >
            <Star
              className={`w-5 h-5 transition-colors ${
                starVal <= activeDisplay
                  ? 'fill-[#EFA124] text-[#EFA124]'
                  : 'text-[#E2E7E3]'
              }`}
            />
          </button>
        ))}
      </div>
      <span className="text-xs font-medium text-[#14221D] tabular-nums">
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

  // Inline edit / delete state for user's own reviews
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRating, setEditRating] = useState(5);
  const [editHoverRating, setEditHoverRating] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editComment, setEditComment] = useState('');
  const [editBusy, setEditBusy] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deleteBusyId, setDeleteBusyId] = useState<string | null>(null);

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
      className="mt-20 pt-12 border-t border-[#E1E8E3]"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D9531E]">
            {ui.reviews.kicker}
          </p>
          <h2
            id="reviews-heading"
            className="font-display text-3xl sm:text-4xl font-semibold text-[#1C2420] mt-1"
          >
            {ui.reviews.heading} ({reviews.length})
          </h2>
        </div>

        {reviews.length > 0 && (
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-white rounded-lg border border-[#E2E7E3]">
              <button
                type="button"
                onClick={() => setFilterRating('all')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  filterRating === 'all'
                    ? 'bg-[#164A36] text-[#FFFFFF]'
                    : 'text-[#4F5E56] hover:text-[#1C2420]'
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
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors tabular-nums cursor-pointer ${
                      filterRating === stars
                        ? 'bg-[#164A36] text-[#FFFFFF]'
                        : 'text-[#4F5E56] hover:text-[#1C2420]'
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
              className="px-3 py-2 text-xs font-semibold bg-white border border-[#E2E7E3] rounded-lg text-[#1C2420] focus:outline-none focus:border-[#164A36] cursor-pointer"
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
          <div className="bg-white border border-[#E2E7E3] rounded-xl p-6 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
            <div className="sm:col-span-5 text-center sm:text-left sm:border-r sm:border-[#E2E7E3] sm:pr-6">
              <div className="font-display text-5xl font-semibold text-[#1C2420] tabular-nums leading-none">
                {computedAverage.toFixed(1)}
              </div>
              <div className="flex items-center justify-center sm:justify-start gap-1 text-[#EFA124] mt-2.5">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star
                    key={idx}
                    className={`w-4 h-4 ${
                      idx < Math.round(computedAverage)
                        ? 'fill-[#EFA124] text-[#EFA124]'
                        : 'text-[#E2E7E3]'
                    }`}
                  />
                ))}
              </div>
              <p className="text-xs text-[#6E8078] mt-2 tabular-nums">
                {ui.reviews.basedOn} {reviews.length}{' '}
                {reviews.length === 1
                  ? ui.reviews.verifiedReviewSingle
                  : ui.reviews.verifiedReviewPlural}
              </p>
              {recommendPercent !== null && (
                <p className="text-[11px] font-semibold text-[#164A36] mt-1 tabular-nums">
                  {recommendPercent}%{' '}
                  {lang === 'hi' ? 'ग्राहक इसकी अनुशंसा करते हैं' : 'of patrons recommend this'}
                </p>
              )}
              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById('write-review-form');
                  el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  const firstInput = el?.querySelector<HTMLInputElement>('input');
                  firstInput?.focus({ preventScroll: true });
                }}
                className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#164A36] text-[#FFFFFF] text-xs font-semibold hover:bg-[#113829] transition-colors cursor-pointer"
              >
                <MessageSquarePlus className="w-3.5 h-3.5 text-[#EFA124]" />
                {ui.reviews.writeReview}
              </button>
            </div>

            <div className="sm:col-span-7 space-y-1.5">
              {breakdown.map((row) => (
                <button
                  key={row.stars}
                  type="button"
                  onClick={() =>
                    setFilterRating((prev) => (prev === row.stars ? 'all' : row.stars))
                  }
                  disabled={row.count === 0}
                  className={`w-full flex items-center gap-3 text-xs tabular-nums py-0.5 rounded transition-colors ${
                    row.count > 0 ? 'cursor-pointer hover:bg-[#F7F8F5]' : 'opacity-60'
                  } ${filterRating === row.stars ? 'bg-[#F7F8F5] font-semibold' : ''}`}
                >
                  <span className="w-8 font-medium text-[#4F5E56] shrink-0 text-left">
                    {row.stars} ★
                  </span>
                  <div className="flex-1 h-2 bg-[#E2E7E3] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#EFA124] rounded-full transition-all duration-300"
                      style={{ width: `${row.percent}%` }}
                    />
                  </div>
                  <span className="w-9 text-right text-[#6E8078]">{row.count}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Testimonials Feed */}
          {visibleReviews.length === 0 ? (
            <div className="bg-white border border-[#E1E8E3] rounded-xl p-8 text-center">
              <p className="font-display text-2xl font-semibold text-[#14221D]">
                {reviews.length === 0
                  ? `${ui.reviews.beFirst} ${productName}`
                  : ui.reviews.noMatchFilter}
              </p>
              <p className="text-sm text-[#4B5D56] mt-1">
                {reviews.length === 0 ? ui.reviews.signInHint : ui.reviews.selectAllHint}
              </p>
              {reviews.length > 0 && filterRating !== 'all' && (
                <button
                  type="button"
                  onClick={() => setFilterRating('all')}
                  className="mt-4 px-4 py-2 text-xs font-semibold border border-[#174136] text-[#174136] rounded-lg hover:bg-[#F7F9F7] cursor-pointer"
                >
                  {ui.reviews.all} ({reviews.length})
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {visibleReviews.map((rev) => {
                const isOwnReview = canManageReview(rev);
                const isEditing = editingId === rev.id;

                return (
                  <article
                    key={rev.id}
                    className="bg-white p-6 rounded-xl border border-[#E1E8E3] space-y-3"
                  >
                    {isEditing ? (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-[#174136]">
                            {lang === 'hi' ? 'अपनी समीक्षा संपादित करें' : 'Edit Your Review'}
                          </span>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="text-xs text-[#6E8078] hover:text-[#14221D] cursor-pointer"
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
                          className="w-full px-3.5 py-2 text-sm bg-[#F7F9F7] border border-[#E1E8E3] rounded-lg focus:outline-none focus:border-[#174136]"
                        />
                        <textarea
                          rows={3}
                          value={editComment}
                          maxLength={2000}
                          onChange={(e) => setEditComment(e.target.value)}
                          placeholder="Your experience..."
                          className="w-full px-3.5 py-2 text-sm bg-[#F7F9F7] border border-[#E1E8E3] rounded-lg focus:outline-none focus:border-[#174136]"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="px-3.5 py-2 text-xs font-semibold border border-[#E1E8E3] text-[#4B5D56] rounded-lg hover:bg-[#F7F9F7] cursor-pointer"
                          >
                            {lang === 'hi' ? 'रद्द करें' : 'Cancel'}
                          </button>
                          <button
                            type="button"
                            disabled={editBusy}
                            onClick={() => handleSaveEdit(rev)}
                            className="px-4 py-2 text-xs font-semibold bg-[#174136] text-white rounded-lg hover:bg-[#215749] disabled:opacity-60 cursor-pointer"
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
                            className="flex items-center gap-1 text-[#C97A16]"
                            aria-label={`${rev.rating} out of 5 stars`}
                          >
                            {Array.from({ length: 5 }).map((_, idx) => (
                              <Star
                                key={idx}
                                className={`w-3.5 h-3.5 ${
                                  idx < rev.rating
                                    ? 'fill-[#C97A16] text-[#C97A16]'
                                    : 'text-[#E1E8E3]'
                                }`}
                              />
                            ))}
                          </div>
                          <time
                            dateTime={rev.createdAt}
                            className="text-xs text-[#6E8078] tabular-nums"
                          >
                            {new Date(rev.createdAt).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </time>
                        </div>

                        <div>
                          <h3 className="font-display text-xl font-semibold text-[#14221D] leading-snug">
                            {rev.title}
                          </h3>
                          <p className="text-sm text-[#4B5D56] mt-1.5 leading-relaxed whitespace-pre-line">
                            {rev.comment}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-[#EBF1F5] flex flex-wrap items-center justify-between gap-2 text-xs text-[#6E8078]">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-[#14221D]">{rev.customerName}</span>
                            {rev.userId && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1 text-[#174136] font-medium">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  {ui.reviews.verifiedPatron}
                                </span>
                              </>
                            )}
                          </div>

                          {isOwnReview &&
                            (rev.id.startsWith('rev_') || rev.id.startsWith('local_rev_')) && (
                            <div className="flex items-center gap-2">
                              {confirmDeleteId === rev.id ? (
                                <>
                                  <button
                                    type="button"
                                    disabled={deleteBusyId === rev.id}
                                    onClick={() => handleDeleteReview(rev.id)}
                                    className="px-2.5 py-1 rounded bg-red-600 text-white font-semibold hover:bg-red-700 cursor-pointer"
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
                                    className="px-2 py-1 rounded border border-[#E1E8E3] text-[#4B5D56] cursor-pointer"
                                  >
                                    {lang === 'hi' ? 'रद्द' : 'Cancel'}
                                  </button>
                                </>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => startEdit(rev)}
                                    className="inline-flex items-center gap-1 text-[#174136] hover:underline font-medium cursor-pointer"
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
                      </>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Review Submission Form */}
        <div
          id="write-review-form"
          className="lg:col-span-5 lg:sticky lg:top-24 bg-white p-6 sm:p-7 rounded-xl border border-[#E1E8E3] scroll-mt-24"
        >
          <div className="flex items-center gap-2 mb-1">
            <MessageSquarePlus className="w-4 h-4 text-[#C97A16]" />
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C97A16]">
              {ui.reviews.shareExperience}
            </p>
          </div>
          <h3 className="font-display text-2xl font-semibold text-[#14221D] mb-2">
            {ui.reviews.writeReview}
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4 mt-4" noValidate>
            {user ? (
              <p className="text-xs text-[#4B5D56]">
                {lang === 'hi' ? 'लॉगिन खाता:' : 'Signed in as'}{' '}
                <span className="font-semibold text-[#14221D]">{user.email}</span>
              </p>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4B5D56] bg-[#F7F9F7] border border-[#E1E8E3] rounded-lg px-3 py-2">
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
                  className="font-semibold text-[#174136] hover:underline cursor-pointer"
                >
                  {lang === 'hi' ? 'Google से जुड़ें' : 'Verify with Google'}
                </button>
              </div>
            )}

            <div>
              <label
                htmlFor="review-author-name"
                className="block text-xs font-semibold text-[#4B5D56] mb-1.5"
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
                className="w-full px-3.5 py-2.5 text-sm bg-[#F7F9F7] border border-[#E1E8E3] rounded-lg focus:outline-none focus:border-[#174136]"
              />
            </div>

            <div>
              <span
                id="review-rating-label"
                className="block text-xs font-semibold text-[#4B5D56] mb-1.5"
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
                  className="block text-xs font-semibold text-[#4B5D56]"
                >
                  {ui.reviews.headline}{' '}
                  <span className="font-normal text-[#6E8078]">
                    ({lang === 'hi' ? 'वैकल्पिक' : 'optional'})
                  </span>
                </label>
                <span className="text-[11px] text-[#6E8078] tabular-nums">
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
                className="w-full px-3.5 py-2.5 text-sm bg-[#F7F9F7] border border-[#E1E8E3] rounded-lg focus:outline-none focus:border-[#174136]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="review-comment"
                  className="block text-xs font-semibold text-[#4B5D56]"
                >
                  {ui.reviews.experience} *
                </label>
                <span className="text-[11px] text-[#6E8078] tabular-nums">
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
                className="w-full px-3.5 py-2.5 text-sm bg-[#F7F9F7] border border-[#E1E8E3] rounded-lg focus:outline-none focus:border-[#174136]"
              />
            </div>

            {formError && (
              <p role="alert" className="text-xs text-red-700 font-medium">
                {formError}
              </p>
            )}

            {submittedSuccess && (
              <p className="text-xs text-[#174136] bg-[#F4F7F5] border border-[#E1E8E3] px-3 py-2 rounded-lg font-medium flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-[#174136]" />
                {lang === 'hi'
                  ? 'धन्यवाद — आपकी समीक्षा अब लाइव है!'
                  : 'Thank you — your review is now live!'}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-[#D9531E] text-[#FFFFFF] text-sm font-semibold rounded-lg hover:bg-[#C04415] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting ? ui.reviews.publishingBtn : ui.reviews.publishBtn}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
