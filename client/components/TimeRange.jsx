import { formatTime } from "@/lib/format";

/**
 * يعرض مدى زمني (من – إلى) بحيث يفضل ترتيب كل وقت سليم مهما كان اتجاه العنصر الأب.
 * كل وقت معزول في bdi بـ direction: ltr، والحاوية rtl عشان الوقت الأول يبقى على اليمين.
 */
export function TimeRange({ open, close, className = "" }) {
  return (<span dir="rtl" className={className}>
      <bdi dir="ltr">{formatTime(open)}</bdi> – <bdi dir="ltr">{formatTime(close)}</bdi>
    </span>);
}
