import { useState } from 'react';
import { Clock, Flame, Leaf, Plus, Star } from 'lucide-react';
import { PizzaArtwork } from '@/assets/pizzaArtwork';
import { Badge, Button, Card } from '@/components/common';
import { useCart } from '@/hooks';
import { useToast } from '@/context';
import { formatCurrency, getPriceForSize } from '@/utils/currency';
import { SIZE_LABELS } from '@/utils/constants';
import { cn } from '@/utils/cn';
import type { Pizza, PizzaSize } from '@/types';

const SIZES: PizzaSize[] = ['SMALL', 'MEDIUM', 'LARGE'];

export function PizzaCard({ pizza }: { pizza: Pizza }) {
  const [size, setSize] = useState<PizzaSize>('MEDIUM');
  const { addItem, openCart } = useCart();
  const { showToast } = useToast();

  const unitPrice = getPriceForSize(pizza.basePrice, size);

  const handleAdd = () => {
    addItem({
      id: `${pizza.id}-${size}`,
      type: 'SIGNATURE',
      pizzaId: pizza.id,
      pizza,
      name: pizza.name,
      size,
      unitPrice,
      quantity: 1,
      artworkKey: pizza.artworkKey,
      imageUrl: pizza.imageUrl,
    });
    showToast({
      title: `Added ${pizza.name}`,
      description: `${SIZE_LABELS[size].label} (${SIZE_LABELS[size].inches}) added to your cart.`,
      variant: 'success',
    });
    openCart();
  };

  return (
    <Card className="group flex flex-col overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative flex items-center justify-center bg-gradient-to-br from-orange-50 via-amber-50/60 to-stone-100 p-6 dark:from-stone-900 dark:via-stone-900 dark:to-stone-800">
        <div className="h-44 w-44 transition-transform duration-300 group-hover:scale-105">
          <PizzaArtwork artworkKey={pizza.artworkKey} imageUrl={pizza.imageUrl} />
        </div>

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {pizza.isVegetarian && (
            <Badge variant="green">
              <Leaf className="h-3 w-3" /> Veg
            </Badge>
          )}
          {pizza.isSpicy && (
            <Badge variant="red">
              <Flame className="h-3 w-3" /> Spicy
            </Badge>
          )}
        </div>

        <div className="absolute top-3 right-3 flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-xs font-bold text-stone-800 shadow-2xs dark:bg-stone-900/90 dark:text-stone-100">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          {pizza.rating.toFixed(1)}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-lg font-bold text-stone-900 dark:text-white">
            {pizza.name}
          </h3>
          <span className="shrink-0 text-base font-extrabold text-orange-600 dark:text-orange-400">
            {formatCurrency(unitPrice)}
          </span>
        </div>

        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-stone-600 dark:text-stone-400">
          {pizza.description}
        </p>

        <div className="mt-3 flex items-center gap-3 text-[11px] font-medium text-stone-500 dark:text-stone-400">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" /> {pizza.prepTimeMinutes}m bake
          </span>
          <span>•</span>
          <span>{pizza.calories} kcal</span>
        </div>

        {/* Size selector */}
        <div className="mt-4 grid grid-cols-3 gap-1.5 rounded-xl bg-stone-100 p-1 dark:bg-stone-800/80">
          {SIZES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSize(s)}
              className={cn(
                'cursor-pointer rounded-lg py-1.5 text-xs font-semibold transition-all',
                size === s
                  ? 'bg-white text-stone-900 shadow-2xs dark:bg-stone-900 dark:text-white'
                  : 'text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200'
              )}
            >
              {SIZE_LABELS[s].label} {SIZE_LABELS[s].inches}
            </button>
          ))}
        </div>

        <div className="mt-4 pt-1">
          <Button
            onClick={handleAdd}
            disabled={!pizza.isAvailable}
            className="w-full"
            leftIcon={<Plus className="h-4 w-4" />}
          >
            {pizza.isAvailable ? 'Add to Cart' : 'Currently Unavailable'}
          </Button>
        </div>
      </div>
    </Card>
  );
}
