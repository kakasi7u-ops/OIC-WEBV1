'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { artworks, type Artwork } from '@/src/data/artworks';

const STORAGE_KEY = 'gallery-oci-shortlist';
const CHANGE_EVENT = 'gallery-oci-shortlist-change';
const VALID_SLUGS = new Set(artworks.map((a) => a.slug));
const EMPTY_SLUGS: string[] = [];

let cachedRaw: string | null = null;
let cachedParsed: string[] = EMPTY_SLUGS;

function getClientSlugsSnapshot(): string[] {
  if (typeof window === 'undefined') return EMPTY_SLUGS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = EMPTY_SLUGS;
      return cachedParsed;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      cachedParsed = EMPTY_SLUGS;
      return cachedParsed;
    }
    const valid = parsed.filter(
      (item): item is string =>
        typeof item === 'string' && VALID_SLUGS.has(item)
    );
    cachedParsed = valid.length === 0 ? EMPTY_SLUGS : valid;
    return cachedParsed;
  } catch {
    return EMPTY_SLUGS;
  }
}

function getServerSlugsSnapshot(): string[] {
  return EMPTY_SLUGS;
}

function subscribeShortlist(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => callback();
  window.addEventListener('storage', handler);
  window.addEventListener(CHANGE_EVENT, handler);
  return () => {
    window.removeEventListener('storage', handler);
    window.removeEventListener(CHANGE_EVENT, handler);
  };
}

function persistSlugs(next: string[]) {
  if (typeof window === 'undefined') return;
  try {
    const serialized = JSON.stringify(next);
    cachedRaw = serialized;
    cachedParsed = next.length === 0 ? EMPTY_SLUGS : next;
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    cachedParsed = next.length === 0 ? EMPTY_SLUGS : next;
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

interface ShortlistContextValue {
  slugs: string[];
  savedArtworks: Artwork[];
  count: number;
  isSaved: (slug: string) => boolean;
  toggle: (slug: string) => void;
  remove: (slug: string) => void;
  clear: () => void;
  sheetOpen: boolean;
  openSheet: () => void;
  closeSheet: () => void;
}

const ShortlistContext = createContext<ShortlistContextValue>({
  slugs: EMPTY_SLUGS,
  savedArtworks: [],
  count: 0,
  isSaved: () => false,
  toggle: () => {},
  remove: () => {},
  clear: () => {},
  sheetOpen: false,
  openSheet: () => {},
  closeSheet: () => {},
});

export function ShortlistProvider({ children }: { children: ReactNode }) {
  const slugs = useSyncExternalStore(
    subscribeShortlist,
    getClientSlugsSnapshot,
    getServerSlugsSnapshot
  );
  const [sheetOpen, setSheetOpen] = useState(false);

  const isSaved = useCallback(
    (slug: string) => slugs.includes(slug),
    [slugs]
  );

  const toggle = useCallback((slug: string) => {
    if (!VALID_SLUGS.has(slug)) return;
    const current = getClientSlugsSnapshot();
    const next = current.includes(slug)
      ? current.filter((s) => s !== slug)
      : [...current, slug];
    persistSlugs(next);
  }, []);

  const remove = useCallback((slug: string) => {
    const current = getClientSlugsSnapshot();
    persistSlugs(current.filter((s) => s !== slug));
  }, []);

  const clear = useCallback(() => {
    persistSlugs([]);
  }, []);

  const openSheet = useCallback(() => setSheetOpen(true), []);
  const closeSheet = useCallback(() => setSheetOpen(false), []);

  const savedArtworks = useMemo(() => {
    const map = new Map(artworks.map((a) => [a.slug, a]));
    return slugs
      .map((s) => map.get(s))
      .filter((item): item is Artwork => Boolean(item));
  }, [slugs]);

  const value = useMemo<ShortlistContextValue>(
    () => ({
      slugs,
      savedArtworks,
      count: savedArtworks.length,
      isSaved,
      toggle,
      remove,
      clear,
      sheetOpen,
      openSheet,
      closeSheet,
    }),
    [
      slugs,
      savedArtworks,
      isSaved,
      toggle,
      remove,
      clear,
      sheetOpen,
      openSheet,
      closeSheet,
    ]
  );

  return (
    <ShortlistContext.Provider value={value}>
      {children}
    </ShortlistContext.Provider>
  );
}

export function useShortlist(): ShortlistContextValue {
  return useContext(ShortlistContext);
}
