import { useMemo } from 'react';
import { useAppData } from './useAppData';
import { useAuth } from './useAuth';
import { documentService, DocumentResult } from '@services/documentService';
import { DocumentFormValues } from '@services/documentSchemas';

/** Department documents for the signed-in manager. */
export const useManagerDocuments = () => {
  const { state, commitServiceResult } = useAppData();
  const { user } = useAuth();
  const documents = useMemo(() => documentService.forManager(state, user), [state, user]);
  const run = (r: DocumentResult) => { if (r.ok) commitServiceResult(r.data); return r; };
  return {
    documents,
    save: (values: DocumentFormValues, id?: string) => run(documentService.save(state, user, values, id)),
    toggleShared: (id: string) => run(documentService.toggleShared(state, user, id)),
    remove: (id: string) => run(documentService.remove(state, user, id)),
  };
};

/** Shared documents for the signed-in employee (read-only). */
export const useSharedDocuments = () => {
  const { state } = useAppData();
  const { user } = useAuth();
  return useMemo(() => documentService.sharedFor(state, user?.employeeId), [state, user?.employeeId]);
};
