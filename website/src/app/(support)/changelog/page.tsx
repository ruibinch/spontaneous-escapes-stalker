import fs from 'fs';
import type { Metadata } from 'next';
import path from 'path';

export const metadata: Metadata = {
  alternates: { canonical: '/changelog' },
  title: 'Changelog | Spontaneous Escapes Analysis Tool',
};

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});

interface Release {
  version: string;
  date?: string;
  changes: string[];
}

function getReleases() {
  const file = path.join(process.cwd(), 'src', 'docs', 'changelog.md');
  const entries = fs.readFileSync(file, 'utf8').trim().split(/^# /m).slice(1);
  const releases: Record<string, Release[]> = {};
  for (const entry of entries) {
    const [heading, ...lines] = entry.trim().split(/\r?\n/);
    const [version, date] = heading.split(' - ');
    const changes = lines
      .filter(Boolean)
      .map((line) => line.replace(/^- /, ''));
    const year = date?.slice(0, 4) ?? 'Unreleased';
    releases[year] ??= [];
    releases[year].push({ version, date, changes });
  }
  return releases;
}

export default function ChangelogPage() {
  const releases = getReleases();
  return (
    <>
      <h1>Changelog</h1>
      {Object.keys(releases)
        .reverse()
        .map((year) => (
          <section className="release-year" key={year}>
            <h2>{year}</h2>
            <ol className="panel releases">
              {releases[year].map(({ version, date, changes }) => (
                <li className="release-entry" key={version}>
                  <div>
                    {date && (
                      <time dateTime={date}>
                        {dateFormat.format(new Date(date))}
                      </time>
                    )}
                    <span>v{version}</span>
                  </div>
                  <ul>
                    {changes.map((change) => (
                      <li key={change}>{change}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </section>
        ))}
    </>
  );
}
