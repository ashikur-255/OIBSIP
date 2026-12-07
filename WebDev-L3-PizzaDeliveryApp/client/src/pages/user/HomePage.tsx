import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChefHat, Clock, Flame, Sparkles, Truck } from 'lucide-react';
import { PizzaArtwork } from '@/assets/pizzaArtwork';
import { Button, Card, Spinner } from '@/components/common';
import { PizzaCard } from '@/components/pizza';
import { fetchPizzasThunk } from '@/features/pizza/pizzaSlice';
import { useAppDispatch, useAppSelector } from '@/store';

export function HomePage() {
  const dispatch = useAppDispatch();
  const { pizzas, loading } = useAppSelector((s) => s.pizza);

  useEffect(() => {
    if (pizzas.length === 0) {
      dispatch(fetchPizzasThunk());
    }
  }, [pizzas.length, dispatch]);

  const featured = pizzas.slice(0, 3);

  return (
    <div className="space-y-16 pb-16">
      {/* Hero */}
      <section className="relative overflow-hidden bg-stone-900 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(234,88,12,0.28),transparent_55%)]" />
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-22">
          <div className="relative z-10 space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-orange-500/20 px-3.5 py-1 text-xs font-bold text-orange-300">
              <Flame className="h-3.5 w-3.5" /> 850°F Wood-Fired Stone Ovens
            </span>
            <h1 className="font-display text-4xl leading-[1.1] font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Crafted by hand.{' '}
              <span className="text-orange-400">Delivered piping hot.</span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-stone-300">
              Order our chef-curated sourdough pies or step into the Custom Pizza Studio to pair 5
              artisan crusts, 5 slow-simmered sauces, 4 cheeses, and market-fresh toppings—with
              live kitchen-to-door tracking.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link to="/build-pizza">
                <Button size="lg" leftIcon={<Sparkles className="h-4 w-4" />}>
                  Build Custom Pizza
                </Button>
              </Link>
              <Link to="/menu">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-stone-700 bg-stone-800/70 text-white hover:bg-stone-800"
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                >
                  Explore Menu
                </Button>
              </Link>
            </div>
            <div className="grid grid-cols-3 gap-4 border-t border-stone-800 pt-6 text-xs text-stone-300">
              <div>
                <p className="font-display text-xl font-bold text-white">72 hrs</p>
                <p>Cold-fermented dough</p>
              </div>
              <div>
                <p className="font-display text-xl font-bold text-white">~24 min</p>
                <p>Avg doorstep delivery</p>
              </div>
              <div>
                <p className="font-display text-xl font-bold text-white">SLICE20</p>
                <p>20% off promo code</p>
              </div>
            </div>
          </div>

          <div className="relative flex items-center justify-center">
            <div className="relative h-72 w-72 sm:h-96 sm:w-96">
              <div className="absolute inset-0 rounded-full bg-orange-500/20 blur-3xl" />
              <PizzaArtwork artworkKey="pepperoni" className="relative z-10 h-full w-full drop-shadow-2xl" />
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          <Card className="p-6">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-100 text-orange-600 dark:bg-orange-950/60 dark:text-orange-400">
              <ChefHat className="h-5 w-5" />
            </div>
            <h3 className="font-display text-lg font-bold">1. Pick or Customize</h3>
            <p className="mt-1.5 text-sm text-stone-600 dark:text-stone-400">
              Choose a signature chef pie or layer your own base, sauce, cheese, and toppings with
              real-time visual preview.
            </p>
          </Card>

          <Card className="p-6">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
              <Clock className="h-5 w-5" />
            </div>
            <h3 className="font-display text-lg font-bold">2. Live Stone-Oven Sync</h3>
            <p className="mt-1.5 text-sm text-stone-600 dark:text-stone-400">
              Watch your order progress in real time from Order Received to In the Kitchen to Sent
              to Delivery.
            </p>
          </Card>

          <Card className="p-6">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <Truck className="h-5 w-5" />
            </div>
            <h3 className="font-display text-lg font-bold">3. Free Delivery Over $30</h3>
            <p className="mt-1.5 text-sm text-stone-600 dark:text-stone-400">
              Insulated thermal boxes keep your crust blistered and crisp right to your front door.
            </p>
          </Card>
        </div>
      </section>

      {/* Featured Pizzas */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-wider text-orange-600 uppercase">
              Fresh From The Peel
            </p>
            <h2 className="font-display mt-1 text-3xl font-bold text-stone-900 dark:text-white">
              Signature Pizzas
            </h2>
          </div>
          <Link
            to="/menu"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-orange-600 hover:text-orange-700"
          >
            View full menu <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading && featured.length === 0 ? (
          <Spinner label="Firing up the menu..." />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((pizza) => (
              <PizzaCard key={pizza.id} pizza={pizza} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
