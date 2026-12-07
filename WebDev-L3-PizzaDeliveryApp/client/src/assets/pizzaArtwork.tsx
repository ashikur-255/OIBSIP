import { useState, type FC } from 'react';
import { cn } from '@/utils/cn';

interface PizzaArtworkProps {
  artworkKey?: string;
  imageUrl?: string;
  className?: string;
}

const PHOTO_KEYS = new Set(['margherita', 'pepperoni', 'truffle', 'diavola', 'pesto', 'bbq']);

const ARTWORK_PALETTES: Record<
  string,
  {
    crust: string;
    sauce: string;
    cheese: string;
    toppingPrimary: string;
    toppingSecondary: string;
    herb: string;
  }
> = {
  margherita: {
    crust: '#D97706',
    sauce: '#DC2626',
    cheese: '#FEF3C7',
    toppingPrimary: '#FFFFFF',
    toppingSecondary: '#EF4444',
    herb: '#16A34A',
  },
  pepperoni: {
    crust: '#B45309',
    sauce: '#B91C1C',
    cheese: '#FDE68A',
    toppingPrimary: '#991B1B',
    toppingSecondary: '#DC2626',
    herb: '#15803D',
  },
  truffle: {
    crust: '#92400E',
    sauce: '#E7E5E4',
    cheese: '#FEF9C3',
    toppingPrimary: '#78716C',
    toppingSecondary: '#57534E',
    herb: '#4D7C0F',
  },
  diavola: {
    crust: '#B45309',
    sauce: '#991B1B',
    cheese: '#FCD34D',
    toppingPrimary: '#7F1D1D',
    toppingSecondary: '#F97316',
    herb: '#22C55E',
  },
  pesto: {
    crust: '#D97706',
    sauce: '#15803D',
    cheese: '#FEF3C7',
    toppingPrimary: '#F43F5E',
    toppingSecondary: '#A3E635',
    herb: '#166534',
  },
  bbq: {
    crust: '#A16207',
    sauce: '#7C2D12',
    cheese: '#FDE68A',
    toppingPrimary: '#9A3412',
    toppingSecondary: '#A855F7',
    herb: '#65A30D',
  },
};

export const PizzaArtwork: FC<PizzaArtworkProps> = ({
  artworkKey = 'margherita',
  imageUrl,
  className = 'h-full w-full',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const resolvedSrc =
    imageUrl && imageUrl.trim().length > 0
      ? imageUrl.trim()
      : PHOTO_KEYS.has(artworkKey)
        ? `/images/pizzas/${artworkKey}.jpg`
        : null;

  if (resolvedSrc && !imgFailed) {
    return (
      <img
        src={resolvedSrc}
        alt={`${artworkKey} pizza`}
        onError={() => setImgFailed(true)}
        className={cn('h-full w-full rounded-full object-cover shadow-md', className)}
      />
    );
  }

  const palette = ARTWORK_PALETTES[artworkKey] ?? ARTWORK_PALETTES.margherita;

  return (
    <svg
      viewBox="0 0 240 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="120" cy="124" r="102" fill="rgba(0,0,0,0.08)" />
      <circle cx="120" cy="120" r="100" fill={palette.crust} />
      <circle cx="120" cy="120" r="95" stroke="#78350F" strokeOpacity="0.22" strokeWidth="4" strokeDasharray="10 14" />
      <circle cx="120" cy="120" r="83" fill={palette.sauce} />
      <circle cx="120" cy="120" r="76" fill={palette.cheese} fillOpacity="0.93" />
      <circle cx="88" cy="95" r="14" fill="#FFFBEB" fillOpacity="0.55" />
      <circle cx="145" cy="88" r="16" fill="#FFFBEB" fillOpacity="0.45" />
      <circle cx="152" cy="145" r="14" fill="#FFFBEB" fillOpacity="0.5" />
      <circle cx="92" cy="148" r="13" fill="#FFFBEB" fillOpacity="0.45" />

      <g stroke="#92400E" strokeOpacity="0.14" strokeWidth="1.5">
        <line x1="120" y1="22" x2="120" y2="218" />
        <line x1="22" y1="120" x2="218" y2="120" />
        <line x1="51" y1="51" x2="189" y2="189" />
        <line x1="189" y1="51" x2="51" y2="189" />
      </g>

      <g>
        <circle cx="92" cy="76" r="11" fill={palette.toppingPrimary} />
        <circle cx="148" cy="78" r="11" fill={palette.toppingPrimary} />
        <circle cx="164" cy="122" r="11" fill={palette.toppingPrimary} />
        <circle cx="144" cy="162" r="11" fill={palette.toppingPrimary} />
        <circle cx="92" cy="160" r="11" fill={palette.toppingPrimary} />
        <circle cx="74" cy="118" r="11" fill={palette.toppingPrimary} />
        <circle cx="120" cy="118" r="10" fill={palette.toppingPrimary} />
      </g>

      <g>
        <circle cx="120" cy="64" r="6" fill={palette.toppingSecondary} />
        <circle cx="164" cy="100" r="6" fill={palette.toppingSecondary} />
        <circle cx="160" cy="144" r="6" fill={palette.toppingSecondary} />
        <circle cx="120" cy="174" r="6" fill={palette.toppingSecondary} />
        <circle cx="80" cy="142" r="6" fill={palette.toppingSecondary} />
        <circle cx="78" cy="96" r="6" fill={palette.toppingSecondary} />
      </g>

      <g fill={palette.herb}>
        <ellipse cx="106" cy="94" rx="7" ry="4" transform="rotate(-25 106 94)" />
        <ellipse cx="140" cy="106" rx="7" ry="4" transform="rotate(30 140 106)" />
        <ellipse cx="132" cy="142" rx="7" ry="4" transform="rotate(-18 132 142)" />
        <ellipse cx="100" cy="134" rx="7" ry="4" transform="rotate(40 100 134)" />
      </g>
    </svg>
  );
};
