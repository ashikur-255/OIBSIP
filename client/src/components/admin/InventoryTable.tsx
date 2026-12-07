import { Minus, Plus, RefreshCw } from 'lucide-react';
import { Badge, Button } from '@/components/common';
import { cn } from '@/utils/cn';
import type { InventoryItem } from '@/types';

interface InventoryTableProps {
  items: InventoryItem[];
  onAdjustStock: (id: string, delta: number) => Promise<void>;
}

export function InventoryTable({ items, onAdjustStock }: InventoryTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-stone-200 bg-stone-50 text-xs font-bold tracking-wide text-stone-500 uppercase dark:border-stone-800 dark:bg-stone-950/60 dark:text-stone-400">
            <tr>
              <th className="px-5 py-3.5">Ingredient</th>
              <th className="px-5 py-3.5">Category</th>
              <th className="px-5 py-3.5">Stock Level</th>
              <th className="px-5 py-3.5">Threshold</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Quick Adjust</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
            {items.map((item) => {
              const isLow = item.stock < item.threshold;
              const isCritical = item.stock <= Math.floor(item.threshold / 2);
              const pct = Math.min(100, Math.round((item.stock / (item.threshold * 2.5)) * 100));

              return (
                <tr key={item.id} className="hover:bg-stone-50/70 dark:hover:bg-stone-800/40">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
                        style={{ backgroundColor: item.colorHex }}
                      />
                      <div>
                        <p className="font-semibold text-stone-900 dark:text-white">{item.name}</p>
                        <p className="text-[11px] text-stone-400">{item.sku}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge variant="neutral">{item.category}</Badge>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="w-36 space-y-1">
                      <div className="flex justify-between text-xs font-bold">
                        <span>
                          {item.stock} {item.unit}
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800">
                        <div
                          className={cn(
                            'h-full rounded-full transition-all',
                            isCritical
                              ? 'bg-red-500'
                              : isLow
                                ? 'bg-amber-500'
                                : 'bg-emerald-500'
                          )}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-xs font-medium text-stone-600 dark:text-stone-400">
                    Min {item.threshold}
                  </td>
                  <td className="px-5 py-3.5">
                    {isCritical ? (
                      <Badge variant="red">Critical</Badge>
                    ) : isLow ? (
                      <Badge variant="amber">Low Stock</Badge>
                    ) : (
                      <Badge variant="green">Healthy</Badge>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onAdjustStock(item.id, -5)}
                        aria-label={`Decrease ${item.name}`}
                      >
                        <Minus className="h-3.5 w-3.5" /> 5
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onAdjustStock(item.id, 10)}
                        aria-label={`Add 10 ${item.name}`}
                      >
                        <Plus className="h-3.5 w-3.5" /> 10
                      </Button>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => onAdjustStock(item.id, 25)}
                        leftIcon={<RefreshCw className="h-3 w-3" />}
                      >
                        Restock +25
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
