'use client';

import { Star } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { BlurFade } from '@/components/ui/blur-fade';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Marquee } from '@/components/ui/marquee';
import { Textarea } from '@/components/ui/textarea';
import { fetchReviews, submitReview, type ReviewItem } from '@/lib/api';

export function ReviewsSection() {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [average, setAverage] = useState<number>(0);
  const [count, setCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string>('');

  const [name, setName] = useState('');
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [website, setWebsite] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formStatus, setFormStatus] = useState(
    'Reviews are public once submitted. Do not include confidential personal or financial data.'
  );

  const load = async () => {
    try {
      setLoadError('');
      const data = await fetchReviews();
      setReviews(data.reviews);
      setAverage(data.average);
      setCount(data.count);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Reviews unavailable right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (website) return;
    if (!rating) {
      setFormStatus('Please select a star rating between 1 and 5.');
      return;
    }
    if (!name.trim() || !reviewText.trim()) {
      setFormStatus('Please enter your name and review.');
      return;
    }
    setSubmitting(true);
    setFormStatus('Submitting your review…');
    try {
      const res = await submitReview({
        name: name.trim(),
        rating,
        review: reviewText.trim(),
        website,
      });
      setName('');
      setRating(0);
      setReviewText('');
      setFormStatus(res.message);
      await load();
    } catch (err) {
      setFormStatus(err instanceof Error ? err.message : 'Unable to submit review.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="reviews" className="py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <BlurFade inView>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold tracking-wide text-accent">Client Feedback</p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                Customer Reviews
              </h2>
              <p className="mt-2 text-base text-muted-foreground">
                Verified submissions stored via our backend service—no synthetic testimonials.
              </p>
            </div>
            <div className="rounded-xl border border-border bg-surface px-5 py-3.5 text-sm">
              <span className="font-mono text-2xl font-semibold tabular-nums text-foreground">
                {count > 0 ? `${average.toFixed(1)} / 5` : '— / 5'}
              </span>
              <span className="ml-3 text-xs text-muted-foreground">
                {loading
                  ? 'Loading reviews…'
                  : loadError
                    ? loadError
                    : `${count} ${count === 1 ? 'review' : 'reviews'}`}
              </span>
            </div>
          </div>
        </BlurFade>

        {reviews.length > 0 && (
          <div className="relative mt-10 overflow-hidden">
            <Marquee pauseOnHover className="[--duration:45s]">
              {reviews.slice(0, 12).map((item, idx) => (
                <article
                  key={item.id ?? `${item.name}-${idx}`}
                  className="w-80 shrink-0 rounded-xl border border-border bg-surface p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-sans text-sm font-semibold text-foreground">{item.name}</h3>
                    <div
                      className="flex items-center gap-0.5 text-brand-gold"
                      aria-label={`${item.rating} out of 5 stars`}
                    >
                      {Array.from({ length: 5 }).map((_, s) => (
                        <Star
                          key={s}
                          className={`h-3.5 w-3.5 ${
                            s < item.rating ? 'fill-brand-gold text-brand-gold' : 'text-border'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="mt-3 line-clamp-4 text-xs leading-relaxed text-muted-foreground">
                    {item.review}
                  </p>
                </article>
              ))}
            </Marquee>
          </div>
        )}

        {reviews.length === 0 && !loading && (
          <div className="mt-8 rounded-xl border border-dashed border-border bg-surface/60 p-6 text-center text-sm text-muted-foreground">
            {loadError
              ? 'Live reviews could not be reached right now.'
              : 'No public reviews submitted yet. Be the first to share your experience below.'}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="mt-10 rounded-2xl border border-border bg-surface p-6 sm:p-8"
        >
          <h3 className="text-lg font-semibold text-foreground">Share Your Experience</h3>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="review-name-input" className="block text-xs font-medium text-muted-foreground">
                Your name
              </label>
              <Input
                id="review-name-input"
                maxLength={80}
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="mt-1.5"
              />
            </div>

            <div>
              <span className="block text-xs font-medium text-muted-foreground">Your rating</span>
              <div className="mt-1.5 flex items-center gap-1.5" role="radiogroup" aria-label="Rating">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    aria-label={`${star} star${star > 1 ? 's' : ''}`}
                    aria-pressed={rating === star}
                    className="rounded-lg border border-border p-2 transition-colors hover:border-accent"
                  >
                    <Star
                      className={`h-4 w-4 ${
                        star <= rating ? 'fill-accent text-accent' : 'text-muted-foreground'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4">
            <label htmlFor="review-msg-input" className="block text-xs font-medium text-muted-foreground">
              Your review
            </label>
            <Textarea
              id="review-msg-input"
              maxLength={1000}
              required
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="Write about your experience with MCS..."
              className="mt-1.5 min-h-[100px]"
            />
          </div>

          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            className="hidden"
          />

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-muted-foreground" role="status" aria-live="polite">
              {formStatus}
            </p>
            <Button type="submit" disabled={submitting} className="rounded-full px-6">
              {submitting ? 'Submitting…' : 'Submit Review'}
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}
