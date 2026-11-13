import type { FeatureItem } from '@/features/platform/website/types';
import { CardGridSection } from '../common/CardGridSection';

/** One card per user role. */
export function RolesSection({ title, items }: { title: string; items: FeatureItem[] }) {
  return <CardGridSection title={title} items={items} columns={4} />;
}
