export type ReviewRating = 1 | 2 | 3 | 4; // 1=Again, 2=Hard, 3=Good, 4=Easy

export interface SrsState {
  ease_factor: number;
  interval_days: number;
  repetitions: number;
}

export interface SrsUpdateResult extends SrsState {
  next_review_at: string;
}

/**
 * SM-2 spaced repetition calculation tailored for daily TOEIC vocabulary review.
 */
export function calculateNextSrs(
  current: SrsState,
  rating: ReviewRating,
  now: Date = new Date()
): SrsUpdateResult {
  // Map 1..4 to SM-2 quality 0..5
  const qualityMap: Record<ReviewRating, number> = {
    1: 1, // Again (lapse)
    2: 3, // Hard
    3: 4, // Good
    4: 5, // Easy
  };
  const quality = qualityMap[rating];

  let ease = current.ease_factor || 2.5;
  let reps = current.repetitions || 0;
  let interval = current.interval_days || 0;

  if (rating === 1) {
    // Reset streak on lapse; review again soon (next day or same session)
    reps = 0;
    interval = 1;
    ease = Math.max(1.3, Number((ease - 0.2).toFixed(2)));
  } else {
    if (reps === 0) {
      interval = rating === 4 ? 4 : rating === 3 ? 1 : 1;
    } else if (reps === 1) {
      interval = rating === 4 ? 8 : rating === 3 ? 6 : 3;
    } else {
      const multiplier = rating === 2 ? 1.2 : rating === 4 ? ease * 1.3 : ease;
      interval = Math.max(1, Math.round(interval * multiplier));
    }
    reps += 1;

    const delta = 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02);
    ease = Math.max(1.3, Number((ease + delta).toFixed(2)));
  }

  const nextDate = new Date(now.getTime());
  if (rating === 1) {
    // Schedule 10 minutes later so learner sees forgotten words again quickly
    nextDate.setMinutes(nextDate.getMinutes() + 10);
  } else {
    nextDate.setDate(nextDate.getDate() + interval);
  }

  return {
    ease_factor: ease,
    interval_days: interval,
    repetitions: reps,
    next_review_at: nextDate.toISOString(),
  };
}

export function getMasteryStatus(item: {
  repetitions: number;
  interval_days: number;
}): "new" | "learning" | "mastered" {
  if (item.repetitions === 0) return "new";
  if (item.interval_days >= 14 && item.repetitions >= 3) return "mastered";
  return "learning";
}

