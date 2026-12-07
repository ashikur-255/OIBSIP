import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight } from 'lucide-react';
import type { StockAlert } from '@/types';

export function LowStockAlertBanner({
  alerts,
  showLink = true,
}: {
  alerts: StockAlert[];
  showLink?: boolean;
}) {
  if (alerts.length === 0) return null;

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-amber-900/70 dark:bg-amber-950/40">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <div>
          <h4 className="text-sm font-bold text-amber-950 dark:text-amber-200">
            {alerts.length} Ingredient{alerts.length > 1 ? 's' : ''} Below Threshold
          </h4>
          <p className="mt-0.5 text-xs text-amber-800 dark:text-amber-300">
            {alerts
              .slice(0, 4)
              .map((a) => `${a.name} (${a.currentStock}/${a.threshold})`)
              .join(' • ')}
            {alerts.length > 4 && ` • +${alerts.length - 4} more`}
          </p>
        </div>
      </div>

      {showLink && (
        <Link
          to="/admin/inventory"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-amber-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-amber-800 dark:bg-amber-500 dark:text-stone-950"
        >
          Restock Now <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      )}
    </div>
  );
}
