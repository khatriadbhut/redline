/** One bar: black is needed, orange is extra. `most` is the largest bill in the list, so every bar shares one scale. */
export function Split({ was, now, most }: { was: number; now: number; most: number }) {
  return (
    <span className="split" aria-hidden="true" style={{ width: `${Math.max(1, (was / most) * 100)}%` }}>
      <i style={{ width: `max(3px, ${(now / was) * 100}%)` }} />
    </span>
  );
}
