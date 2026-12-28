import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="board">
      <main className="empty">
        <h1>Page not found</h1>
        <p>Try searching for a route or choosing a travel month.</p>
        <Link className="text-link" href="/" prefetch={false}>
          Explore routes
        </Link>
        <Link className="text-link" href="/month" prefetch={false}>
          Monthly redemptions
        </Link>
      </main>
    </div>
  );
}
