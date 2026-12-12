import Link from 'next/link';
import { cn } from '@/lib/utils/cn';

type Variant = 'primary' | 'secondary' | 'danger';
type Size = 'md' | 'lg';

const base =
  'inline-flex items-center justify-center font-semibold transition-[color,background-color,border-color,scale] duration-(--motion-normal) active:scale-(--motion-scale-pressed) active:duration-(--motion-fast) disabled:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed';
const variants: Record<Variant, string> = {
  primary:
    'bg-button-primary-bg text-button-primary-text hover:bg-button-primary-hover active:bg-button-primary-active disabled:bg-button-disabled-bg disabled:text-button-disabled-text',
  secondary:
    'border border-border-strong bg-button-secondary-bg text-foreground disabled:text-disabled-foreground',
  danger:
    'bg-button-danger-bg text-button-danger-text disabled:bg-button-disabled-bg disabled:text-button-disabled-text',
};
const sizes: Record<Size, string> = {
  md: 'h-12 rounded-[10px] px-5 text-[15px]',
  lg: 'h-[52px] w-full rounded-xl text-base',
};

interface Common {
  variant?: Variant;
  size?: Size;
  className?: string;
}

export function buttonClass({ variant = 'primary', size = 'md', className }: Common) {
  return cn(base, variants[variant], sizes[size], className);
}

export function Button({
  variant,
  size,
  className,
  type = 'button',
  ...rest
}: Common & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} className={buttonClass({ variant, size, className })} {...rest} />;
}

export function ButtonLink({
  variant,
  size,
  className,
  ...rest
}: Common & React.ComponentProps<typeof Link>) {
  return <Link className={buttonClass({ variant, size, className })} {...rest} />;
}
