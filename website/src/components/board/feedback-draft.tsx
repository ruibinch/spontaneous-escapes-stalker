'use client';

import {
  createContext,
  useContext,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react';

interface Draft {
  message: string;
  email: string;
  status: 'editing' | 'sending' | 'sent' | 'error';
}

const FeedbackContext = createContext<
  [Draft, Dispatch<SetStateAction<Draft>>] | null
>(null);

export function useFeedbackDraft() {
  return useContext(FeedbackContext)!;
}

// Keep contact details in memory only, including during a trip back to a route.
export function FeedbackDraftProvider({ children }: { children: ReactNode }) {
  const draft = useState<Draft>({ message: '', email: '', status: 'editing' });
  return (
    <FeedbackContext.Provider value={draft}>
      {children}
    </FeedbackContext.Provider>
  );
}
