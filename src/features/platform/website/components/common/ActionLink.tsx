import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { buttonClasses } from '@/shared/components/ui';
import { cn } from '@/shared/utils/cn';
import type { WebsiteLink } from '@/features/platform/website/types';
import { hoverLift } from '../motion/presets';

const MotionLink = motion.create(Link);

const LOOKS = {
  primary: buttonClasses({ variant: 'primary', size: 'lg' }),
  secondary: buttonClasses({ variant: 'secondary', size: 'lg' }),
  /** Teal button for navy areas. */
  teal: cn(buttonClasses({ variant: 'primary', size: 'lg' }), 'border-transparent bg-brand-teal text-brand-navy hover:bg-brand-teal/90'),
};

/** Large link styled as a button that lifts slightly on hover. */
export function ActionLink({ link, look = 'primary', className }: { link: WebsiteLink; look?: keyof typeof LOOKS; className?: string }) {
  return (
    <MotionLink to={link.to} {...hoverLift} className={cn(LOOKS[look], className)}>
      {link.label}
    </MotionLink>
  );
}
