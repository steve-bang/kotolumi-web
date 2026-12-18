/**
 * The only place that draws icons (docs/iconography-system.md). Screens name what an icon means,
 * so one function always has the same picture.
 */
import {
  ArrowLeft,
  ArrowRight,
  AudioLines,
  BookOpen,
  ChartNoAxesColumnIncreasing,
  Check,
  ChevronDown,
  ChevronRight,
  CircleCheck,
  CircleUserRound,
  CircleX,
  Clock,
  Compass,
  Copy,
  Crown,
  Download,
  Eye,
  EyeOff,
  File,
  Flame,
  House,
  Info,
  Lock,
  Mail,
  Pencil,
  Play,
  RefreshCcw,
  RefreshCw,
  Search,
  Settings,
  Shield,
  Sword,
  TriangleAlert,
  Trophy,
  Upload,
  WifiOff,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';

const ICONS = {
  // Navigation
  home: House,
  learn: BookOpen,
  practice: Pencil,
  review: RefreshCcw,
  progress: ChartNoAxesColumnIncreasing,
  settings: Settings,
  account: CircleUserRound,
  // Movement
  back: ArrowLeft,
  arrowRight: ArrowRight,
  chevron: ChevronRight,
  chevronDown: ChevronDown,
  close: X,
  // Learning
  speak: AudioLines,
  play: Play,
  streak: Flame,
  achievement: Trophy,
  'rank-recruit': Shield,
  'rank-traveler': Compass,
  'rank-swordsman': Sword,
  'rank-master': Flame,
  'rank-samurai': Crown,
  // Feedback and state
  success: CircleCheck,
  error: CircleX,
  check: Check,
  lock: Lock,
  clock: Clock,
  info: Info,
  alert: TriangleAlert,
  offline: WifiOff,
  // Actions and objects
  search: Search,
  refresh: RefreshCw,
  eye: Eye,
  eyeOff: EyeOff,
  mail: Mail,
  file: File,
  download: Download,
  upload: Upload,
  copy: Copy,
} as const;

export type IconName = keyof typeof ICONS;
export type IconSize = 12 | 16 | 20 | 24 | 32 | 40 | 48;

interface Props {
  name: IconName;
  size?: IconSize;
  /** Heavier line, only for a tick or cross that must stay readable at a very small size. */
  bold?: boolean;
  /** Set when the icon carries meaning that no text next to it repeats. */
  label?: string;
  className?: string;
}

export function Icon({ name, size = 20, bold = false, label, className }: Props) {
  const Glyph = ICONS[name];
  return (
    <Glyph
      size={size}
      strokeWidth={bold ? 2.5 : 1.8}
      className={cn('flex-none', className)}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    />
  );
}
