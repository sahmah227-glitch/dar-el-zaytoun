import { formatTime } from "@/lib/format";

/**
 * Renders a time range (from - to) so each time keeps its order in any parent direction.
 * Each time sits in a bdi with direction: ltr; the wrapper is rtl so the first time stays on the right.
 */
export function TimeRange({ open, close, className = "" }) {
  return (<span dir="rtl" className={className}>
      <bdi dir="ltr">{formatTime(open)}</bdi> – <bdi dir="ltr">{formatTime(close)}</bdi>
    </span>);
}
