import { FeedbackForm } from '@/components/board/feedback-form';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  alternates: { canonical: '/feedback' },
  title: 'Feedback | Spontaneous Escapes Analysis Tool',
};

export default function FeedbackPage() {
  return (
    <>
      <h1>Feedback</h1>
      <p>Spotted an error or have an idea for the site?</p>
      <FeedbackForm />
    </>
  );
}
