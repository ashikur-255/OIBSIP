import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChefHat, Clock, Flame, MapPin, ShieldCheck, Sparkles, Truck, Zap } from 'lucide-react';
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
    <div className="space-y-16">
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

      {/* Express Delivery Animated Section (Directly above Slice Club Perks Footer) */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl dark:text-white">
              From Our Oven to Your Door in 30 Minutes!
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
              Our specialized thermal-insulated carrier boxes keep your crust crispy and cheese
              piping hot during transit.
            </p>
          </div>

          <div className="mt-12 grid items-center gap-8 lg:grid-cols-12">
            {/* Left 3 Feature Cards */}
            <div className="space-y-4 lg:col-span-4">
              <div className="flex items-start gap-3.5 rounded-2xl border border-stone-200/80 bg-white p-4 shadow-xs dark:border-stone-800 dark:bg-stone-900">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-900 text-white">
                  <Zap className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-stone-900 dark:text-white">Fast Delivery</h3>
                  <p className="mt-1 text-xs leading-relaxed text-stone-500 dark:text-stone-400">
                    Guaranteed at your doorstep in under 30 minutes, or your next pizza is on us.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-2xl border border-stone-200/80 bg-white p-4 shadow-xs dark:border-stone-800 dark:bg-stone-900">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-900 text-white">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-stone-900 dark:text-white">
                    100% Fresh Ingredients
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-stone-500 dark:text-stone-400">
                    Locally sourced garden vegetables, imported mozzarella, and non-GMO grains.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-2xl border border-stone-200/80 bg-white p-4 shadow-xs dark:border-stone-800 dark:bg-stone-900">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-900 text-white">
                  <MapPin className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-stone-900 dark:text-white">
                    Track Your Order in Real-Time
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-stone-500 dark:text-stone-400">
                    Watch our rider zoom across town straight to your door with live GPS updates.
                  </p>
                </div>
              </div>
            </div>

            {/* Center Animated Scooter Rider */}
            <div className="flex items-center justify-center lg:col-span-4">
              <div className="relative flex w-full max-w-xs flex-col items-center">
                {/* Trailing wind speed lines */}
                <div className="animate-wind-dash pointer-events-none absolute top-1/3 left-0 z-10 flex flex-col gap-2.5">
                  <span className="h-0.5 w-8 rounded-full bg-orange-500/60" />
                  <span className="h-0.5 w-11 rounded-full bg-orange-500/45" />
                  <span className="h-0.5 w-6 rounded-full bg-orange-500/55" />
                </div>

                {/* Animated Exact Rider Image */}
                <div className="animate-bike-ride relative z-10 w-64 sm:w-72">
                  <img
                    src="/images/delivery-rider.png"
                    alt="Paradise of Pizza express delivery rider"
                    className="h-auto w-full object-contain"
                  />
                </div>

                {/* Scrolling road dashes */}
                <svg
                  viewBox="0 0 260 12"
                  className="mt-1 h-3 w-64"
                  aria-hidden="true"
                >
                  <line
                    x1="10"
                    y1="6"
                    x2="250"
                    y2="6"
                    stroke="#D97706"
                    strokeOpacity="0.4"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeDasharray="12 12"
                    className="animate-road-scroll"
                  />
                </svg>
              </div>
            </div>

            {/* Right Express Delivery Card */}
            <div className="lg:col-span-4">
              <div className="rounded-3xl border border-stone-200/90 bg-white p-7 shadow-sm dark:border-stone-800 dark:bg-stone-900">
                <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-[10px] font-bold tracking-wider text-amber-900 uppercase dark:bg-amber-950/60 dark:text-amber-300">
                  Express Delivery
                </span>
                <h3 className="font-display mt-4 text-2xl leading-snug font-bold text-stone-900 dark:text-white">
                  Hot, Steamy, and Never Soggy!
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
                  Equipped with smart heating bags maintaining 165°F optimal heat so the crust stays
                  crunch-perfect.
                </p>
                <Link to="/menu" className="mt-6 block">
                  <Button
                    size="lg"
                    className="w-full rounded-full bg-red-900 hover:bg-red-800 dark:bg-orange-600 dark:hover:bg-orange-700"
                    leftIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    Order Now
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
