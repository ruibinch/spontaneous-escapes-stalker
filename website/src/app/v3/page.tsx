import { BoardPreview } from '@/components/board/preview';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Explore | Spontaneous Escapes Analysis Tool',
};

export default function Preview() {
  return <BoardPreview />;
}
