import Image from 'next/image';
import { cn } from '@/lib/utils/cn';
import { vi } from '@/lib/copy/vi';

const SIZES = { mark: [256, 245], lockup: [900, 171] } as const;

interface Props {
  variant: 'mark' | 'lockup';
  /** Empty when the name is written next to the logo. */
  alt?: string;
  className?: string;
  priority?: boolean;
}

/** The BoostJuku logo: teal on light backgrounds, white in the dark theme. */
export function BrandLogo({ variant, alt = vi.seo.name, className, priority }: Props) {
  const [width, height] = SIZES[variant];
  return (
    <>
      {(['', '-white'] as const).map((tone) => (
        <Image
          key={tone}
          src={`/brand/${variant}${tone}.png`}
          alt={alt}
          width={width}
          height={height}
          className={cn(tone ? 'brand-logo-dark' : 'brand-logo-light', className)}
          priority={priority}
        />
      ))}
    </>
  );
}
