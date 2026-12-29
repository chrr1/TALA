import type { ReactNode } from 'react';
import { dummyRepository } from '@/data/dummy/dummyRepository';
import type { Repository } from '@/data/repository';
import { createSupabaseRepository } from '@/data/supabase/supabaseRepository';
import { getSupabaseClient } from '@/lib/supabaseClient';
import { RepositoryContext } from '@/state/repositoryContext';

let activeRepository: Repository | null = null;

function resolveDefaultRepository(): Repository {
  if (!activeRepository) {
    const client = getSupabaseClient();
    activeRepository = client ? createSupabaseRepository(client) : dummyRepository;
  }
  return activeRepository;
}

interface RepositoryProviderProps {
  repository?: Repository;
  children: ReactNode;
}

export function RepositoryProvider({ repository, children }: RepositoryProviderProps) {
  return (
    <RepositoryContext.Provider value={repository ?? resolveDefaultRepository()}>
      {children}
    </RepositoryContext.Provider>
  );
}
