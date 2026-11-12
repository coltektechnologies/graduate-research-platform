import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/**
 * tailwind-merge needs to know about our custom theme scales so it resolves
 * conflicts correctly (e.g. `text-body` vs `text-fg` are different groups).
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ['display-lg', 'display', 'display-sm', 'page-title', 'page-title-sm', 'section', 'body', 'body-lg', 'caption', 'micro'],
      radius: ['xs', 'sm', 'md', 'lg', 'pill'],
      shadow: ['xs', 'sm', 'md', 'lg'],
      spacing: ['sidebar', 'topbar', 'bottom-nav', 'content-inset', 'control-sm', 'control', 'control-lg'],
    },
  },
});

/** Compose class names with conditional logic and Tailwind conflict resolution. */
export const cn = (...inputs: ClassValue[]): string => twMerge(clsx(inputs));
