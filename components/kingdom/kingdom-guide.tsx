'use client';

import { PageGuide } from '@/components/page-guide';
import { getPageGuideProps } from '@/lib/page-guides-content';

interface KingdomGuideProps {
  open?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
}

export function KingdomGuide(_props: KingdomGuideProps) {
  return <PageGuide {...getPageGuideProps('kingdom')} />;
}
