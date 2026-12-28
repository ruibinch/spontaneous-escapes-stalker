import { trackEvent } from '@/analytics';
import {
  airportCodes,
  getRoutePair,
  type City,
  type RoutePair,
} from '@/common/board/route-pairs';
import { GlobeIcon } from '@/components/icons/globe';
import { SearchIcon } from '@/components/icons/search';
import { XIcon } from '@/components/icons/x';
import { useEffect, useRef, useState } from 'react';
import { Dialog, Icon, Segment } from './controls';
import type { Board } from './use-board';

const searchPrompt = 'City, country or IATA code';

function normalize(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}

function cityTerms(city: City) {
  return [city.code, city.name, ...(airportCodes[city.code] ?? [])].map(
    normalize,
  );
}

function matches(city: City, term: string) {
  return [...cityTerms(city), normalize(city.country)].some((s) =>
    s.includes(term),
  );
}

function getResults(pairs: RoutePair[], term: string, other: boolean) {
  const available = pairs.filter((p) => p.outbound.length || p.inbound.length);
  const direct = term && getRoutePair(available, term.replace(/\s+to\s+/, '-'));
  if (direct) return [direct];
  const results = available.filter((pair) => {
    const singapore = pair.from.code === 'SIN';
    if (!term) return singapore !== other;
    return matches(pair.to, term) || (!singapore && matches(pair.from, term));
  });
  function rank(pair: RoutePair) {
    if (pair.from.code !== 'SIN') return 2;
    return cityTerms(pair.to).includes(term) ? 0 : 1;
  }
  return results.sort((a, b) => rank(a) - rank(b));
}

export function Search({
  board,
  title = 'Find route history',
  otherRoutesLabel = 'Other routes',
}: {
  board: Pick<Board, 'pair' | 'pairs' | 'filters' | 'update'>;
  title?: string;
  otherRoutesLabel?: string;
}) {
  const { pair, filters, update, pairs } = board;
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [other, setOther] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const selected = pair
    ? pair.from.code === 'SIN'
      ? pair.to.name
      : pair.from.code + ' / ' + pair.to.code
    : filters.country || filters.searchTerms.join(', ');

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (
        e.key !== '/' ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        document.querySelector('dialog[open]') ||
        (e.target instanceof HTMLElement &&
          e.target.matches('input,select,textarea'))
      )
        return;
      e.preventDefault();
      setOpen(true);
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  function close() {
    setOpen(false);
    setText('');
    setOther(false);
  }
  const term = normalize(text);
  const results = open ? getResults(pairs, term, other) : [];
  const countries =
    term && !results.some((p) => cityTerms(p.to).includes(term))
      ? Array.from(
          new Set(
            results
              .filter(
                (p) =>
                  p.from.code === 'SIN' &&
                  normalize(p.to.country).includes(term),
              )
              .map((p) => p.to.country),
          ),
        )
      : [];

  return (
    <div className="search-control">
      <button
        aria-label={'Destination, ' + (selected || searchPrompt)}
        aria-haspopup="dialog"
        aria-keyshortcuts="/"
        className="search-box"
        onClick={() => setOpen(true)}
      >
        <SearchIcon />
        <span className="truncate">{selected || searchPrompt}</span>
        {!selected && <kbd>/</kbd>}
      </button>
      {selected && (
        <button
          className="clear-place"
          aria-label={'Clear ' + selected}
          onClick={() => update({ route: '', country: '', searchTerms: [] })}
        >
          <XIcon />
        </button>
      )}
      {open && (
        <Dialog
          title={title}
          onClose={() => {
            if (term && !results.length) trackEvent(['searchNoResults']);
            close();
          }}
        >
          <input
            className="board-input"
            data-focus
            type="search"
            aria-label="Search city, country or IATA code"
            placeholder={searchPrompt}
            ref={field}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              list.current?.scrollTo(0, 0);
            }}
            onKeyDown={(e) => {
              const first = list.current?.querySelector('button');
              if (e.key === 'Enter' && term && !e.nativeEvent.isComposing) {
                e.preventDefault();
                first?.click();
              }
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                first?.focus();
              }
            }}
          />
          {!term && (
            <Segment
              label="Search connections"
              second={other}
              options={['Singapore routes', otherRoutesLabel]}
              onChange={setOther}
            />
          )}
          <div
            className="place-list"
            ref={list}
            onKeyDown={(e) => {
              if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
              e.preventDefault();
              const buttons = Array.from(
                e.currentTarget.querySelectorAll('button'),
              );
              const i =
                buttons.indexOf(e.target as HTMLButtonElement) +
                (e.key === 'ArrowDown' ? 1 : -1);
              if (i < 0) field.current?.focus();
              else buttons[i]?.focus();
            }}
          >
            {countries.map((country) => (
              <button
                key={country}
                onClick={() => {
                  trackEvent(['autocompleteSearchTermFilter'], {
                    searchTerms: country,
                    destinationCountry: country,
                    type: 'country',
                    source: 'search',
                  });
                  update({ country, route: '', regions: [] });
                  close();
                }}
              >
                <GlobeIcon />
                <b>{country}</b>
                <small>All cities</small>
              </button>
            ))}
            {results.map((p) => {
              const { from, to } = p;
              return (
                <button
                  key={p.code}
                  onClick={() => {
                    trackEvent(['autocompleteSearchTermFilter'], {
                      searchTerms: from.code === 'SIN' ? to.name : p.code,
                      ...(from.code === 'SIN' && {
                        destinationCountry: to.country,
                        destinationCity: to.name,
                      }),
                      type: 'route',
                      route: p.code,
                      source: term
                        ? 'search'
                        : other
                        ? 'connections'
                        : 'browse',
                    });
                    update({
                      route: p.code,
                      country: '',
                      regions: filters.regions.includes(p.region)
                        ? filters.regions
                        : [],
                    });
                    close();
                  }}
                >
                  {from.code === 'SIN' ? (
                    <>
                      <span className="iata">{to.code}</span>
                      <b>
                        {to.name}{' '}
                        <small>{airportCodes[to.code]?.join(', ')}</small>
                      </b>
                      <small>{to.country}</small>
                    </>
                  ) : (
                    <>
                      <b className="col-span-2">
                        {from.name} <Icon name="swap" size={14} /> {to.name}
                      </b>
                      <span className="iata">
                        {from.code} / {to.code}
                      </span>
                    </>
                  )}
                </button>
              );
            })}
            {!results.length && (
              <p role="status">No matching route in the archive.</p>
            )}
          </div>
        </Dialog>
      )}
    </div>
  );
}
