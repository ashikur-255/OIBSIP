import { Check, Flame, Leaf } from 'lucide-react';
import { formatCurrency } from '@/utils/currency';
import { cn } from '@/utils/cn';
import type { BuilderIngredient } from '@/types';

interface BuilderStepSelectorProps {
  title: string;
  subtitle: string;
  items: BuilderIngredient[];
  selectedIds: string[];
  multiSelect?: boolean;
  onSelect: (id: string) => void;
}

function IngredientThumbnail({ item }: { item: BuilderIngredient }) {
  const isMeat = item.category === 'MEAT';
  const isBase = item.category === 'BASE';
  const isSauce = item.category === 'SAUCE';
  const isCheese = item.category === 'CHEESE';

  return (
    <div
      className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-stone-200/80 bg-stone-100 shadow-2xs dark:border-stone-700 dark:bg-stone-800"
      aria-hidden="true"
    >
      {isBase && (
        <svg viewBox="0 0 48 48" className="h-full w-full">
          <rect width="48" height="48" fill="#FEF3C7" />
          <circle cx="24" cy="24" r="18" fill={item.colorHex} />
          <circle cx="24" cy="24" r="13" fill="#FDE68A" />
          <circle cx="14" cy="14" r="2" fill="#78350F" fillOpacity="0.45" />
          <circle cx="33" cy="16" r="1.8" fill="#78350F" fillOpacity="0.4" />
          <circle cx="17" cy="34" r="1.6" fill="#78350F" fillOpacity="0.4" />
        </svg>
      )}
      {isSauce && (
        <svg viewBox="0 0 48 48" className="h-full w-full">
          <rect width="48" height="48" fill="#FFFBEB" />
          <circle cx="24" cy="24" r="17" fill={item.colorHex} />
          <path
            d="M15 22c3-5 12-7 17-2"
            stroke="#FFFFFF"
            strokeOpacity="0.35"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      )}
      {isCheese && (
        <svg viewBox="0 0 48 48" className="h-full w-full">
          <rect width="48" height="48" fill="#F5F5F4" />
          <circle cx="24" cy="24" r="16" fill={item.colorHex} stroke="#E7E5E4" strokeWidth="1.5" />
          <circle cx="19" cy="20" r="4" fill="#FFFFFF" fillOpacity="0.7" />
          <circle cx="29" cy="27" r="3.5" fill="#FFFFFF" fillOpacity="0.6" />
        </svg>
      )}
      {!isBase && !isSauce && !isCheese && (
        <svg viewBox="0 0 48 48" className="h-full w-full">
          <rect width="48" height="48" fill="#FAF7F2" />
          {isMeat ? (
            <>
              <circle cx="19" cy="21" r="9" fill={item.colorHex} />
              <circle cx="29" cy="28" r="9" fill={item.colorHex} stroke="#FFFFFF" strokeWidth="1.5" />
              <circle cx="27" cy="26" r="2" fill="#FEF3C7" fillOpacity="0.45" />
            </>
          ) : (
            <>
              <ellipse cx="20" cy="21" rx="9" ry="5.5" transform="rotate(-25 20 21)" fill={item.colorHex} />
              <ellipse cx="28" cy="28" rx="9" ry="5.5" transform="rotate(20 28 28)" fill={item.colorHex} fillOpacity="0.88" />
            </>
          )}
        </svg>
      )}
    </div>
  );
}

export function BuilderStepSelector({
  title,
  subtitle,
  items,
  selectedIds,
  multiSelect = false,
  onSelect,
}: BuilderStepSelectorProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h3 className="font-display text-xl font-bold text-stone-900 dark:text-white">{title}</h3>
          <p className="text-sm text-stone-500 dark:text-stone-400">{subtitle}</p>
        </div>
        <span className="rounded-full bg-stone-100 px-3 py-1 text-[11px] font-semibold text-stone-600 dark:bg-stone-800 dark:text-stone-300">
          {multiSelect ? 'Multi-select' : 'Pick 1'}
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {items.map((item) => {
          const isSelected = selectedIds.includes(item.id);
          const outOfStock = item.stock <= 0;
          const isSpicy =
            item.name.toLowerCase().includes('chili') ||
            item.name.toLowerCase().includes('jalape') ||
            item.name.toLowerCase().includes('arrabbiata');

          return (
            <button
              key={item.id}
              type="button"
              disabled={outOfStock}
              onClick={() => onSelect(item.id)}
              className={cn(
                'group relative flex cursor-pointer items-start gap-3.5 rounded-2xl border p-3.5 text-left transition-all duration-150',
                isSelected
                  ? 'border-orange-600 bg-orange-50/75 shadow-xs ring-2 ring-orange-500/20 dark:border-orange-500 dark:bg-orange-950/30'
                  : 'border-stone-200 bg-white hover:border-orange-300 hover:shadow-2xs dark:border-stone-800 dark:bg-stone-900 dark:hover:border-stone-700',
                outOfStock && 'cursor-not-allowed opacity-50'
              )}
            >
              <IngredientThumbnail item={item} />

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-bold text-stone-900 dark:text-stone-100">
                    {item.name}
                  </p>
                  <span className="shrink-0 text-xs font-extrabold text-orange-600 dark:text-orange-400">
                    +{formatCurrency(item.price)}
                  </span>
                </div>
                <p className="mt-0.5 line-clamp-2 text-xs text-stone-500 dark:text-stone-400">
                  {item.description}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] font-medium text-stone-400">
                  <span>{item.calories} kcal</span>
                  <span>•</span>
                  <span
                    className={cn(
                      item.stock < 20
                        ? 'font-semibold text-amber-600 dark:text-amber-400'
                        : 'text-emerald-600 dark:text-emerald-400'
                    )}
                  >
                    {outOfStock ? 'Out of stock' : `${item.stock} left`}
                  </span>
                  {item.isVegetarian && (
                    <span className="inline-flex items-center gap-0.5 text-emerald-600 dark:text-emerald-400">
                      <Leaf className="h-3 w-3" /> Veg
                    </span>
                  )}
                  {isSpicy && (
                    <span className="inline-flex items-center gap-0.5 text-red-600 dark:text-red-400">
                      <Flame className="h-3 w-3" /> Spicy
                    </span>
                  )}
                </div>
              </div>

              {isSelected && (
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-orange-600 text-white shadow-2xs">
                  <Check className="h-3 w-3" />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
