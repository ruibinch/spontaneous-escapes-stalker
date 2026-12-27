import { directions, type Direction } from '@/common/board/route-pairs';
import type { ReactNode } from 'react';
import { Fraction } from './controls';

export function Meter({ count, total }: { count: number; total: number }) {
  return (
    <span className="meter">
      <span aria-hidden="true">
        <i style={{ width: (total ? (100 * count) / total : 0) + '%' }} />
      </span>
      <Fraction count={count} total={total} />
    </span>
  );
}

export function ComparisonRow({
  title,
  children,
}: {
  title: ReactNode;
  children: (d: Direction) => ReactNode;
}) {
  return (
    <span className="comparison-row">
      <span>{title}</span>
      {directions.map((d) => (
        <span className={d} key={d}>
          {children(d)}
        </span>
      ))}
    </span>
  );
}
