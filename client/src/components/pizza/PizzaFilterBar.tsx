import { Leaf, Search, Flame } from 'lucide-react';
import { CATEGORY_LABELS } from '@/utils/constants';
import { cn } from '@/utils/cn';
import type { PizzaCategory } from '@/types';

export type PizzaDietaryFilter = 'ALL' | 'VEG' | 'SPICY';

interface PizzaFilterBarProps {
  search: string;
  onSearchChange: (val: string) => void;
  category: PizzaCategory | 'ALL';
  onCategoryChange: (cat: PizzaCategory | 'ALL') => void;
  dietary: PizzaDietaryFilter;
  onDietaryChange: (diet: PizzaDietaryFilter) => void;
}

const CATEGORIES: (PizzaCategory | 'ALL')[] = [
  'ALL',
  'CLASSIC',
  'GOURMET',
  'SPICY',
  'VEGGIE',
  'MEAT_LOVERS',
];

export function PizzaFilterBar({
  search,
  onSearchChange,
  category,
  onCategoryChange,
  dietary,
  onDietaryChange,
}: PizzaFilterBarProps) {
  return (
    <div className="space-y-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-2xs dark:border-stone-800 dark:bg-stone-900">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by pizza name, topping, or sauce..."
            className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2.5 pr-4 pl-10 text-sm text-stone-900 placeholder-stone-400 focus:border-orange-500 focus:bg-white focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onDietaryChange(dietary === 'VEG' ? 'ALL' : 'VEG')}
            className={cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition',
              dietary === 'VEG'
                ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                : 'border-stone-200 text-stone-600 hover:bg-stone-50 dark:border-stone-700 dark:text-stone-300'
            )}
          >
            <Leaf className="h-3.5 w-3.5" /> Vegetarian
          </button>

          <button
            type="button"
            onClick={() => onDietaryChange(dietary === 'SPICY' ? 'ALL' : 'SPICY')}
            className={cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition',
              dietary === 'SPICY'
                ? 'border-red-500 bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                : 'border-stone-200 text-stone-600 hover:bg-stone-50 dark:border-stone-700 dark:text-stone-300'
            )}
          >
            <Flame className="h-3.5 w-3.5" /> Spicy
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => onCategoryChange(cat)}
            className={cn(
              'cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition',
              category === cat
                ? 'bg-stone-900 text-white dark:bg-orange-600'
                : 'bg-stone-100 text-stone-600 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700'
            )}
          >
            {cat === 'ALL' ? 'All Pizzas' : CATEGORY_LABELS[cat]}
          </button>
        ))}
      </div>
    </div>
  );
}
