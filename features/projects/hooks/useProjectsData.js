'use client';

import { useCallback, useEffect, useState } from 'react';
import { getCategories, getProjects, getTags } from '../services/projects.service';
import { adaptProjectsToCards } from '../adapters/portfolio.adapter';

/**
 * Reusable hook for loading filtered projects, categories, and tags
 * through the service abstraction layer (never importing mocks directly).
 */
export function useProjectsData(filters = {}, lang = 'en') {
  const [projects, setProjects] = useState([]);
  const [rawProjects, setRawProjects] = useState([]);
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const filterKey = JSON.stringify(filters);

  const fetchAll = useCallback(async () => {
    const parsedFilters = JSON.parse(filterKey);
    const [projRes, catsRes, tagsRes] = await Promise.all([
      getProjects(parsedFilters),
      getCategories(),
      getTags(),
    ]);
    return { projRes, catsRes, tagsRes };
  }, [filterKey]);

  const refetch = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { projRes, catsRes, tagsRes } = await fetchAll();
      setRawProjects(projRes.items);
      setProjects(adaptProjectsToCards(projRes.items, lang));
      setTotal(projRes.total);
      setCategories(catsRes);
      setTags(tagsRes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load projects');
    } finally {
      setIsLoading(false);
    }
  }, [fetchAll, lang]);

  useEffect(() => {
    let cancelled = false;

    fetchAll()
      .then(({ projRes, catsRes, tagsRes }) => {
        if (cancelled) return;
        setRawProjects(projRes.items);
        setProjects(adaptProjectsToCards(projRes.items, lang));
        setTotal(projRes.total);
        setCategories(catsRes);
        setTags(tagsRes);
        setError(null);
        setIsLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Failed to load projects');
        setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [fetchAll, lang]);

  return {
    projects,
    rawProjects,
    categories,
    tags,
    total,
    isLoading,
    error,
    refetch,
  };
}
