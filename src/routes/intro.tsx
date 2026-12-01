import { createFileRoute, redirect } from '@tanstack/react-router';
import { IntroView } from '@/views/Intro';

export const Route = createFileRoute('/intro')({
  beforeLoad: ({ context }) => {
    const { roster, mode } = context.draft.get();
    if (!roster || !mode) throw redirect({ to: '/setup', replace: true });
  },
  component: IntroView,
});
