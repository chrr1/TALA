import type { ReactNode } from 'react';
import { dummyRepository } from '@/data/dummy/dummyRepository';
import type { Repository } from '@/data/repository';
import { RepositoryContext } from '@/state/repositoryContext';

interface RepositoryProviderProps {
  repository?: Repository;
  children: ReactNode;
}

export function RepositoryProvider({
  repository = dummyRepository,
  children,
}: RepositoryProviderProps) {
  return <RepositoryContext.Provider value={repository}>{children}</RepositoryContext.Provider>;
}
