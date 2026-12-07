import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pizza as PizzaIcon, Sparkles } from 'lucide-react';
import { Button, EmptyState, Spinner } from '@/components/common';
import { PizzaCard, PizzaFilterBar, type PizzaDietaryFilter } from '@/components/pizza';
import { fetchPizzasThunk } from '@/features/pizza/pizzaSlice';
import { useDebounce } from '@/hooks';
import { useAppDispatch, useAppSelector } from '@/store';
import type { PizzaCategory } from '@/types';

export function MenuPage() {
  const dispatch = useAppDispatch();
  const { pizzas, loading } = useAppSelector((s) => s.pizza);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<PizzaCategory | 'ALL'>('ALL');
  const [dietary, setDietary] = useState<PizzaDietaryFilter>('ALL');

  const debouncedSearch = useDebounce(search, 200);

  useEffect(() => {
    if (pizzas.length === 0) {
      dispatch(fetchPizzasThunk());
    }
  }, [pizzas.length, dispatch]);

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return pizzas.filter((pizza) => {
      if (category !== 'ALL' && pizza.category !== category) return false;
      if (dietary === 'VEG' && !pizza.isVegetarian) return false;
      if (dietary === 'SPICY' && !pizza.isSpicy) return false;
      if (q) {
        const haystack = [
          pizza.name,
          pizza.description,
          pizza.defaultIngredients.sauce,
          ...pizza.defaultIngredients.toppings,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [pizzas, category, dietary, debouncedSearch]);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold text-stone-900 sm:text-4xl dark:text-white">
            Wood-Fired Pizza Menu
          </h1>
          <p className="mt-1.5 text-sm text-stone-600 dark:text-stone-400">
            Hand-stretched to order with 72-hour fermented sourdough.
          </p>
        </div>
        <Link to="/build-pizza">
          <Button leftIcon={<Sparkles className="h-4 w-4" />}>
            Open Custom Pizza Studio
          </Button>
        </Link>
      </div>

      <PizzaFilterBar
        search={search}
        onSearchChange={setSearch}
        category={category}
        onCategoryChange={setCategory}
        dietary={dietary}
        onDietaryChange={setDietary}
      />

      {loading && pizzas.length === 0 ? (
        <Spinner label="Loading wood-fired menu..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<PizzaIcon className="h-6 w-6" />}
          title="No matching pizzas found"
          description="Try clearing your search or switching category filters."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setSearch('');
                setCategory('ALL');
                setDietary('ALL');
              }}
            >
              Reset Filters
            </Button>
          }
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((pizza) => (
            <PizzaCard key={pizza.id} pizza={pizza} />
          ))}
        </div>
      )}
    </div>
  );
}
