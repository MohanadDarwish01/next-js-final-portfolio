import { PROJECTS_MOCK } from '../mocks/projects.mock';
import { CATEGORIES_MOCK, TAGS_MOCK } from '../mocks/categories.mock';
import { REVISIONS_MOCK } from '../mocks/revisions.mock';
import { MEDIA_ASSETS_MOCK } from '@/features/media/mocks/media.mock';
import { TEMPLATES_MOCK } from '@/features/templates/mocks/templates.mock';
import { ANALYTICS_MOCK } from '@/features/analytics/mocks/analytics.mock';

/**
 * Deep clone helper to keep mock store immutable across reads/writes.
 */
export function cloneData(value) {
  return JSON.parse(JSON.stringify(value));
}

/**
 * Simulates realistic async network latency (0ms on server, ~60ms on client).
 */
export async function simulateLatency(ms = 60) {
  if (typeof window === 'undefined' || ms <= 0) return;
  await new Promise((resolve) => setTimeout(resolve, ms));
}

const initialState = {
  projects: cloneData(PROJECTS_MOCK),
  categories: cloneData(CATEGORIES_MOCK),
  tags: cloneData(TAGS_MOCK),
  revisions: cloneData(REVISIONS_MOCK),
  mediaAssets: cloneData(MEDIA_ASSETS_MOCK),
  templates: cloneData(TEMPLATES_MOCK),
  analytics: cloneData(ANALYTICS_MOCK),
};

// Preserve state across HMR in development
const globalStoreKey = '__PORTFOLIO_MOCK_STORE__';

export function getMockStore() {
  if (typeof globalThis !== 'undefined') {
    if (!globalThis[globalStoreKey]) {
      globalThis[globalStoreKey] = initialState;
    }
    return globalThis[globalStoreKey];
  }
  return initialState;
}

export function resetMockStore() {
  const fresh = {
    projects: cloneData(PROJECTS_MOCK),
    categories: cloneData(CATEGORIES_MOCK),
    tags: cloneData(TAGS_MOCK),
    revisions: cloneData(REVISIONS_MOCK),
    mediaAssets: cloneData(MEDIA_ASSETS_MOCK),
    templates: cloneData(TEMPLATES_MOCK),
    analytics: cloneData(ANALYTICS_MOCK),
  };
  if (typeof globalThis !== 'undefined') {
    globalThis[globalStoreKey] = fresh;
  }
  return fresh;
}
