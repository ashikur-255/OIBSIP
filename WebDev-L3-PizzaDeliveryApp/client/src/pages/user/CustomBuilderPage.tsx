import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Flame, RotateCcw, ShoppingBag } from 'lucide-react';
import { Button, Card, Spinner } from '@/components/common';
import { BuilderStepSelector, CustomPizzaPreview } from '@/components/pizza';
import {
  fetchBuilderIngredientsThunk,
  resetBuilder,
  setBuilderBase,
  setBuilderCheese,
  setBuilderNotes,
  setBuilderSauce,
  setBuilderSize,
  toggleBuilderMeat,
  toggleBuilderVeggie,
} from '@/features/pizza/pizzaSlice';
import { useCart } from '@/hooks';
import { useToast } from '@/context';
import { useAppDispatch, useAppSelector } from '@/store';
import { formatCurrency, getPriceForSize } from '@/utils/currency';
import { SIZE_LABELS } from '@/utils/constants';
import { cn } from '@/utils/cn';
import type { PizzaSize } from '@/types';

const STEPS = [
  { id: 1, label: 'Crust & Base' },
  { id: 2, label: 'Sauce' },
  { id: 3, label: 'Cheese' },
  { id: 4, label: 'Veggies' },
  { id: 5, label: 'Meats & Size' },
];

const SIZES: PizzaSize[] = ['SMALL', 'MEDIUM', 'LARGE'];

export function CustomBuilderPage() {
  const dispatch = useAppDispatch();
  const { ingredients, builder } = useAppSelector((s) => s.pizza);
  const { addItem, openCart } = useCart();
  const { showToast } = useToast();
  const [step, setStep] = useState(1);

  useEffect(() => {
    if (ingredients.length === 0) {
      dispatch(fetchBuilderIngredientsThunk());
    }
  }, [ingredients.length, dispatch]);

  const bases = useMemo(() => ingredients.filter((i) => i.category === 'BASE'), [ingredients]);
  const sauces = useMemo(() => ingredients.filter((i) => i.category === 'SAUCE'), [ingredients]);
  const cheeses = useMemo(() => ingredients.filter((i) => i.category === 'CHEESE'), [ingredients]);
  const veggies = useMemo(() => ingredients.filter((i) => i.category === 'VEGGIE'), [ingredients]);
  const meats = useMemo(() => ingredients.filter((i) => i.category === 'MEAT'), [ingredients]);

  const selectedBase = bases.find((b) => b.id === builder.baseId) ?? bases[0];
  const selectedSauce = sauces.find((s) => s.id === builder.sauceId) ?? sauces[0];
  const selectedCheese = cheeses.find((c) => c.id === builder.cheeseId) ?? cheeses[0];
  const selectedToppings = ingredients.filter(
    (i) => builder.veggieIds.includes(i.id) || builder.meatIds.includes(i.id)
  );

  const baseTotal = useMemo(() => {
    const sum =
      (selectedBase?.price ?? 0) +
      (selectedSauce?.price ?? 0) +
      (selectedCheese?.price ?? 0) +
      selectedToppings.reduce((acc, t) => acc + t.price, 0);
    return Number((sum + 3.5).toFixed(2));
  }, [selectedBase, selectedSauce, selectedCheese, selectedToppings]);

  const finalPrice = getPriceForSize(baseTotal, builder.size);

  const totalCalories =
    (selectedBase?.calories ?? 0) +
    (selectedSauce?.calories ?? 0) +
    (selectedCheese?.calories ?? 0) +
    selectedToppings.reduce((acc, t) => acc + t.calories, 0);

  const stepSummary = (stepId: number): string => {
    if (stepId === 1) return selectedBase?.name ?? 'Choose base';
    if (stepId === 2) return selectedSauce?.name ?? 'Choose sauce';
    if (stepId === 3) return selectedCheese?.name ?? 'Choose cheese';
    if (stepId === 4) {
      return builder.veggieIds.length > 0
        ? `${builder.veggieIds.length} veggie${builder.veggieIds.length > 1 ? 's' : ''}`
        : 'Optional';
    }
    return `${SIZE_LABELS[builder.size].label} • ${builder.meatIds.length} meat${builder.meatIds.length === 1 ? '' : 's'}`;
  };

  const handleAddCustomPizza = () => {
    if (!selectedBase || !selectedSauce || !selectedCheese) return;

    addItem({
      id: `custom-${Date.now()}`,
      type: 'CUSTOM',
      name: 'Custom Artisan Pizza',
      size: builder.size,
      unitPrice: finalPrice,
      quantity: 1,
      customConfig: {
        ...builder,
        baseId: selectedBase.id,
        sauceId: selectedSauce.id,
        cheeseId: selectedCheese.id,
        veggieIds: selectedToppings.filter((t) => t.category === 'VEGGIE').map((t) => t.id),
        meatIds: selectedToppings.filter((t) => t.category === 'MEAT').map((t) => t.id),
      },
      customSummary: {
        baseName: selectedBase.name,
        sauceName: selectedSauce.name,
        cheeseName: selectedCheese.name,
        toppingNames: selectedToppings.map((t) => t.name),
      },
      artworkKey: 'margherita',
    });

    showToast({
      title: 'Custom Pizza Added!',
      description: `${SIZE_LABELS[builder.size].label} custom pie added to your pizza box.`,
      variant: 'success',
    });
    openCart();
  };

  if (ingredients.length === 0) {
    return <Spinner label="Stocking the pizza prep table..." />;
  }

  return (
    <div className="mx-auto max-w-7xl space-y-7 px-4 py-8 sm:px-6 lg:px-8">
      {/* Studio Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stone-200/80 bg-white px-6 py-5 shadow-2xs dark:border-stone-800 dark:bg-stone-900">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-orange-600 uppercase">
            <Flame className="h-3.5 w-3.5" /> 5-Step Artisan Studio
          </span>
          <h1 className="font-display mt-1 text-2xl font-bold text-stone-900 sm:text-3xl dark:text-white">
            Build Your Own Wood-Fired Pizza
          </h1>
          <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
            Hand-stretched 72-hour dough • Live kitchen inventory • Baked at 850°F
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            dispatch(resetBuilder());
            setStep(1);
          }}
          leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
        >
          Start Fresh
        </Button>
      </div>

      {/* Connected 5-Step Progress Bar */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
        {STEPS.map((s) => {
          const isCurrent = step === s.id;
          const isDone = step > s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setStep(s.id)}
              className={cn(
                'flex cursor-pointer flex-col justify-between rounded-2xl border px-3.5 py-3 text-left transition-all',
                isCurrent
                  ? 'border-orange-600 bg-orange-600 text-white shadow-sm'
                  : isDone
                    ? 'border-emerald-200 bg-emerald-50/60 text-stone-800 hover:border-emerald-300 dark:border-emerald-900/50 dark:bg-emerald-950/20 dark:text-stone-200'
                    : 'border-stone-200 bg-white text-stone-700 hover:border-stone-300 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300'
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={cn(
                    'text-[10px] font-bold tracking-wider uppercase',
                    isCurrent ? 'text-orange-100' : 'text-stone-400'
                  )}
                >
                  Step {s.id}
                </span>
                {isDone && (
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-600 text-white">
                    <Check className="h-2.5 w-2.5" />
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs font-bold">{s.label}</p>
              <p
                className={cn(
                  'mt-1 truncate text-[11px]',
                  isCurrent ? 'text-orange-100' : 'text-stone-500 dark:text-stone-400'
                )}
              >
                {stepSummary(s.id)}
              </p>
            </button>
          );
        })}
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left Step Controls */}
        <div className="space-y-6 lg:col-span-7">
          <Card className="p-6">
            {step === 1 && (
              <BuilderStepSelector
                title="1. Choose Your Crust Base"
                subtitle="Hand-stretched 72-hour dough or crisp gluten-free alternative"
                items={bases}
                selectedIds={[selectedBase?.id ?? '']}
                onSelect={(id) => dispatch(setBuilderBase(id))}
              />
            )}

            {step === 2 && (
              <BuilderStepSelector
                title="2. Ladle Your Sauce"
                subtitle="Slow-simmered tomatoes, basil pesto, or rich roasted garlic cream"
                items={sauces}
                selectedIds={[selectedSauce?.id ?? '']}
                onSelect={(id) => dispatch(setBuilderSauce(id))}
              />
            )}

            {step === 3 && (
              <BuilderStepSelector
                title="3. Select Your Cheese"
                subtitle="Fresh fior di latte, aged provolone, burrata, or plant-based cashew"
                items={cheeses}
                selectedIds={[selectedCheese?.id ?? '']}
                onSelect={(id) => dispatch(setBuilderCheese(id))}
              />
            )}

            {step === 4 && (
              <BuilderStepSelector
                title="4. Add Fresh Veggies"
                subtitle="Farm-fresh vegetables roasted or torn to order"
                items={veggies}
                selectedIds={builder.veggieIds}
                multiSelect
                onSelect={(id) => dispatch(toggleBuilderVeggie(id))}
              />
            )}

            {step === 5 && (
              <div className="space-y-8">
                <BuilderStepSelector
                  title="5. Artisan Meats (Optional)"
                  subtitle="Finish with cupped pepperoni, herb chicken, or fennel sausage"
                  items={meats}
                  selectedIds={builder.meatIds}
                  multiSelect
                  onSelect={(id) => dispatch(toggleBuilderMeat(id))}
                />

                <div className="border-t border-stone-200 pt-6 dark:border-stone-800">
                  <h4 className="font-display text-lg font-bold">Select Size</h4>
                  <div className="mt-3 grid grid-cols-3 gap-3">
                    {SIZES.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => dispatch(setBuilderSize(sz))}
                        className={cn(
                          'cursor-pointer rounded-2xl border p-3.5 text-left transition',
                          builder.size === sz
                            ? 'border-orange-600 bg-orange-50/80 ring-2 ring-orange-500/20 dark:bg-orange-950/30'
                            : 'border-stone-200 hover:border-stone-300 dark:border-stone-800'
                        )}
                      >
                        <p className="text-sm font-bold">{SIZE_LABELS[sz].label}</p>
                        <p className="text-xs text-stone-500">
                          {SIZE_LABELS[sz].inches} • Serves {SIZE_LABELS[sz].serves}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold tracking-wide text-stone-600 uppercase">
                    Kitchen Notes (Optional)
                  </label>
                  <input
                    type="text"
                    value={builder.notes ?? ''}
                    onChange={(e) => dispatch(setBuilderNotes(e.target.value))}
                    placeholder="e.g. Extra crispy bake, cut into squares..."
                    className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm dark:border-stone-700 dark:bg-stone-950"
                  />
                </div>
              </div>
            )}

            {/* Stepper navigation */}
            <div className="mt-8 flex items-center justify-between border-t border-stone-200 pt-5 dark:border-stone-800">
              <Button
                variant="outline"
                disabled={step === 1}
                onClick={() => setStep((s) => Math.max(1, s - 1))}
                leftIcon={<ArrowLeft className="h-4 w-4" />}
              >
                Previous
              </Button>
              {step < 5 ? (
                <Button
                  onClick={() => setStep((s) => Math.min(5, s + 1))}
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                >
                  Next Step
                </Button>
              ) : (
                <Button
                  onClick={handleAddCustomPizza}
                  leftIcon={<ShoppingBag className="h-4 w-4" />}
                >
                  Add to Box — {formatCurrency(finalPrice)}
                </Button>
              )}
            </div>
          </Card>
        </div>

        {/* Right Live Visualizer */}
        <div className="lg:col-span-5">
          <div className="sticky top-22 space-y-4">
            <Card className="p-5">
              <CustomPizzaPreview
                size={builder.size}
                base={selectedBase}
                sauce={selectedSauce}
                cheese={selectedCheese}
                toppings={selectedToppings}
              />

              <div className="mt-5 space-y-2.5 border-t border-stone-200 pt-4 text-sm dark:border-stone-800">
                <div className="flex items-center justify-between">
                  <span className="text-stone-500">Size</span>
                  <span className="font-semibold">
                    {SIZE_LABELS[builder.size].label} ({SIZE_LABELS[builder.size].inches})
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-stone-500">Toppings</span>
                  <span className="font-semibold">
                    {selectedToppings.length === 0
                      ? 'Cheese only'
                      : `${selectedToppings.length} selected`}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-stone-500">Estimated Calories</span>
                  <span className="font-semibold">{totalCalories} kcal</span>
                </div>
                <div className="flex items-center justify-between border-t border-stone-200 pt-3 text-lg font-extrabold dark:border-stone-800">
                  <span>Custom Pie Price</span>
                  <span className="text-orange-600 dark:text-orange-400">
                    {formatCurrency(finalPrice)}
                  </span>
                </div>
              </div>

              <Button
                onClick={handleAddCustomPizza}
                size="lg"
                className="mt-5 w-full"
                leftIcon={<ShoppingBag className="h-4 w-4" />}
              >
                Add Custom Pizza to Cart
              </Button>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
