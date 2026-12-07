import { cn } from '@/utils/cn';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  subtitle?: string;
  textClassName?: string;
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'h-8 w-8',
  md: 'h-10 w-10',
  lg: 'h-12 w-12',
};

export function BrandLogo({
  size = 'md',
  subtitle,
  textClassName,
  className,
}: BrandLogoProps) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <img
        src="/images/logo.jpg"
        alt="Paradise of Pizza logo"
        className={cn(
          'shrink-0 rounded-full object-cover shadow-xs ring-1 ring-stone-200 dark:ring-stone-700',
          SIZE_CLASSES[size]
        )}
      />
      <span className="flex flex-col leading-tight">
        <span
          className={cn(
            'font-display text-lg font-bold tracking-tight text-stone-900 dark:text-white',
            size === 'sm' && 'text-base',
            textClassName
          )}
        >
          Paradise of Pizza
        </span>
        {subtitle && (
          <span className="text-[11px] font-medium text-stone-500 dark:text-stone-400">
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
}
