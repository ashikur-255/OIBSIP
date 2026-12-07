import { useState } from 'react';
import { Flame } from 'lucide-react';
import { SIZE_LABELS } from '@/utils/constants';
import { cn } from '@/utils/cn';
import type { BuilderIngredient, PizzaSize } from '@/types';

interface CustomPizzaPreviewProps {
  size: PizzaSize;
  base?: BuilderIngredient;
  sauce?: BuilderIngredient;
  cheese?: BuilderIngredient;
  toppings: BuilderIngredient[];
}

const TOPPING_COORDS = [
  { x: 96, y: 74, r: -18 },
  { x: 146, y: 78, r: 22 },
  { x: 168, y: 120, r: 10 },
  { x: 144, y: 164, r: -28 },
  { x: 94, y: 162, r: 15 },
  { x: 74, y: 118, r: -12 },
  { x: 120, y: 116, r: 8 },
  { x: 120, y: 66, r: 35 },
  { x: 158, y: 100, r: -40 },
  { x: 118, y: 174, r: 18 },
  { x: 82, y: 92, r: -24 },
  { x: 154, y: 144, r: 28 },
];

function getBasePhotoSrc(sauce?: BuilderIngredient): string {
  const name = sauce?.name.toLowerCase() ?? '';
  if (name.includes('pesto')) return '/images/builder/base-pesto.jpg';
  if (name.includes('garlic') || name.includes('cream')) return '/images/builder/base-white.jpg';
  return '/images/builder/base-red.jpg';
}

function renderToppingGraphic(topping: BuilderIngredient, x: number, y: number, rot: number, key: string) {
  const name = topping.name.toLowerCase();

  if (name.includes('pepperoni')) {
    return (
      <g key={key} transform={`translate(${x}, ${y})`}>
        <circle r="10.5" fill="#7F1D1D" stroke="#450A0A" strokeWidth="1.5" />
        <circle r="8" fill="#B91C1C" />
        <circle cx="-2.5" cy="-2" r="1.4" fill="#FCA5A5" fillOpacity="0.65" />
        <circle cx="3" cy="2" r="1.2" fill="#FEF3C7" fillOpacity="0.55" />
      </g>
    );
  }

  if (name.includes('mushroom')) {
    return (
      <g key={key} transform={`translate(${x}, ${y}) rotate(${rot})`}>
        <path
          d="M-8 0 C-8 -8, 8 -8, 8 0 L3 0 L3 7 L-3 7 L-3 0 Z"
          fill="#78716C"
          stroke="#44403C"
          strokeWidth="1.2"
        />
        <path d="M-5 -2 C-3 -5, 3 -5, 5 -2" stroke="#D6D3D1" strokeWidth="1.2" fill="none" />
      </g>
    );
  }

  if (name.includes('olive')) {
    return (
      <g key={key} transform={`translate(${x}, ${y})`}>
        <circle r="6" fill="#1C1917" />
        <circle r="2.2" fill="#FEF3C7" fillOpacity="0.7" />
      </g>
    );
  }

  if (name.includes('jalape')) {
    return (
      <g key={key} transform={`translate(${x}, ${y})`}>
        <circle r="6.5" fill="#15803D" stroke="#14532D" strokeWidth="1.2" />
        <circle r="2.6" fill="#DCFCE7" fillOpacity="0.85" />
      </g>
    );
  }

  if (name.includes('onion')) {
    return (
      <g key={key} transform={`translate(${x}, ${y}) rotate(${rot})`}>
        <path
          d="M-8 2 A 9 9 0 0 1 8 2"
          fill="none"
          stroke="#9333EA"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M-6 2 A 7 7 0 0 1 6 2"
          fill="none"
          stroke="#F3E8FF"
          strokeWidth="1"
          strokeLinecap="round"
        />
      </g>
    );
  }

  if (name.includes('basil')) {
    return (
      <g key={key} transform={`translate(${x}, ${y}) rotate(${rot})`}>
        <ellipse rx="8.5" ry="4.8" fill="#15803D" stroke="#14532D" strokeWidth="0.9" />
        <line x1="-6" y1="0" x2="6" y2="0" stroke="#86EFAC" strokeOpacity="0.6" strokeWidth="0.8" />
      </g>
    );
  }

  if (name.includes('pepper')) {
    return (
      <g key={key} transform={`translate(${x}, ${y}) rotate(${rot})`}>
        <rect x="-8" y="-3" width="16" height="6" rx="3" fill="#EF4444" stroke="#991B1B" strokeWidth="0.8" />
      </g>
    );
  }

  if (topping.category === 'MEAT') {
    return (
      <g key={key} transform={`translate(${x}, ${y}) rotate(${rot})`}>
        <rect x="-7" y="-5" width="14" height="10" rx="4" fill={topping.colorHex} stroke="#451A03" strokeWidth="1" />
      </g>
    );
  }

  return (
    <g key={key} transform={`translate(${x}, ${y}) rotate(${rot})`}>
      <ellipse rx="7" ry="4.5" fill={topping.colorHex} />
    </g>
  );
}

export function CustomPizzaPreview({
  size,
  base,
  sauce,
  cheese,
  toppings,
}: CustomPizzaPreviewProps) {
  const [imgFallback, setImgFallback] = useState(false);
  const photoSrc = imgFallback ? '/images/pizzas/margherita.jpg' : getBasePhotoSrc(sauce);

  const scaleClass =
    size === 'SMALL' ? 'scale-90' : size === 'LARGE' ? 'scale-105' : 'scale-100';

  return (
    <div className="relative overflow-hidden rounded-2xl border border-stone-200 bg-gradient-to-b from-stone-900 via-stone-800 to-stone-900 p-5 text-white shadow-inner dark:border-stone-800">
      {/* Top Status Badges */}
      <div className="relative z-10 flex items-center justify-between text-[11px] font-semibold">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-600/90 px-2.5 py-1 text-white shadow-xs">
          <Flame className="h-3 w-3" /> 850°F Wood-Fired
        </span>
        <span className="rounded-full bg-white/15 px-2.5 py-1 text-stone-100 backdrop-blur-xs">
          {SIZE_LABELS[size].label} • {SIZE_LABELS[size].inches}
        </span>
      </div>

      {/* Real Pizza Photo + Dynamic Topping Layers */}
      <div className="relative mx-auto my-4 flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72">
        <div
          className={cn(
            'relative h-full w-full transition-transform duration-300 ease-out',
            scaleClass
          )}
        >
          <img
            src={photoSrc}
            alt="Live custom wood-fired pizza preview"
            onError={() => setImgFallback(true)}
            className="h-full w-full rounded-full object-cover shadow-[0_18px_40px_rgba(0,0,0,0.55)] ring-4 ring-amber-900/30"
          />

          {/* Subtle sauce tint for BBQ / Arrabbiata */}
          {sauce?.name.toLowerCase().includes('bbq') && (
            <div className="pointer-events-none absolute inset-5 rounded-full bg-amber-900/20 mix-blend-multiply" />
          )}

          {/* Live Topping Layer */}
          <svg
            viewBox="0 0 240 240"
            className="pointer-events-none absolute inset-0 h-full w-full drop-shadow-[0_2px_3px_rgba(0,0,0,0.45)]"
            aria-hidden="true"
          >
            {toppings.map((topping, idx) => {
              const p1 = TOPPING_COORDS[(idx * 3) % TOPPING_COORDS.length];
              const p2 = TOPPING_COORDS[(idx * 3 + 4) % TOPPING_COORDS.length];
              const p3 = TOPPING_COORDS[(idx * 3 + 8) % TOPPING_COORDS.length];
              return (
                <g key={topping.id}>
                  {renderToppingGraphic(topping, p1.x, p1.y, p1.r, `${topping.id}-1`)}
                  {renderToppingGraphic(topping, p2.x, p2.y, p2.r, `${topping.id}-2`)}
                  {renderToppingGraphic(topping, p3.x, p3.y, p3.r, `${topping.id}-3`)}
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Selected Layer Pills */}
      <div className="relative z-10 flex flex-wrap justify-center gap-1.5">
        {base && (
          <span className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-stone-100 backdrop-blur-xs">
            {base.name}
          </span>
        )}
        {sauce && (
          <span className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-stone-100 backdrop-blur-xs">
            {sauce.name}
          </span>
        )}
        {cheese && (
          <span className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-stone-100 backdrop-blur-xs">
            {cheese.name}
          </span>
        )}
      </div>
    </div>
  );
}
