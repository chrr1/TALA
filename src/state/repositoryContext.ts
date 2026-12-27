import { createContext, useContext } from 'react';
import type { Repository } from '@/data/repository';

export const RepositoryContext = createContext<Repository | null>(null);

export function useRepository(): Repository {
  const repository = useContext(RepositoryContext);
  if (!repository) {
    throw new Error('useRepository harus dipakai di dalam RepositoryProvider.');
  }
  return repository;
}
