import React, { createContext, useContext, useState } from 'react';
import { storageService } from '../services/storageService';
import type { DemoUser, Property } from '../types';

export interface EnquiryModalConfig {
  isOpen: boolean;
  projectInterest: string;
  type: 'enquiry' | 'site-visit' | 'callback';
  heading: string;
}

export interface GroupJoinModalConfig {
  isOpen: boolean;
  preferredProject: string;
  pendingBrochureProperty: Property | null;
}

export interface AuthModalConfig {
  isOpen: boolean;
  mode: 'signin' | 'get-started';
}

interface AppContextValue {
  favorites: string[];
  toggleFavorite: (id: string) => void;
  demoUser: DemoUser | null;
  signInDemo: (user: Omit<DemoUser, 'signedInAt'>) => void;
  signOutDemo: () => void;
  enquiryModal: EnquiryModalConfig;
  openEnquiryModal: (opts?: Partial<Omit<EnquiryModalConfig, 'isOpen'>>) => void;
  closeEnquiryModal: () => void;
  groupJoinModal: GroupJoinModalConfig;
  openGroupJoinModal: (
    preferredProject?: string,
    opts?: { pendingBrochureProperty?: Property | null }
  ) => void;
  closeGroupJoinModal: () => void;
  authModal: AuthModalConfig;
  openAuthModal: (mode?: 'signin' | 'get-started') => void;
  closeAuthModal: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [favorites, setFavorites] = useState<string[]>(() => storageService.getFavorites());
  const [demoUser, setDemoUser] = useState<DemoUser | null>(() => storageService.getDemoUser());

  const [enquiryModal, setEnquiryModal] = useState<EnquiryModalConfig>({
    isOpen: false,
    projectInterest: '',
    type: 'enquiry',
    heading: 'Speak with an Advisory Expert',
  });

  const [groupJoinModal, setGroupJoinModal] = useState<GroupJoinModalConfig>({
    isOpen: false,
    preferredProject: '',
    pendingBrochureProperty: null,
  });

  const [authModal, setAuthModal] = useState<AuthModalConfig>({
    isOpen: false,
    mode: 'signin',
  });

  const toggleFavorite = (id: string) => {
    setFavorites(storageService.toggleFavorite(id));
  };

  const signInDemo = (user: Omit<DemoUser, 'signedInAt'>) => {
    setDemoUser(storageService.signInDemoUser(user));
  };

  const signOutDemo = () => {
    storageService.signOutDemoUser();
    setDemoUser(null);
  };

  const openEnquiryModal = (opts?: Partial<Omit<EnquiryModalConfig, 'isOpen'>>) => {
    setEnquiryModal({
      isOpen: true,
      projectInterest: opts?.projectInterest || '',
      type: opts?.type || 'enquiry',
      heading:
        opts?.heading ||
        (opts?.type === 'site-visit'
          ? 'Schedule a Guided Site Visit'
          : opts?.type === 'callback'
            ? 'Request Advisory Callback'
            : 'Talk to a Group Buying Expert'),
    });
  };

  const closeEnquiryModal = () => setEnquiryModal((prev) => ({ ...prev, isOpen: false }));

  const openGroupJoinModal = (
    preferredProject = '',
    opts?: { pendingBrochureProperty?: Property | null }
  ) => {
    setGroupJoinModal({
      isOpen: true,
      preferredProject,
      pendingBrochureProperty: opts?.pendingBrochureProperty ?? null,
    });
  };

  const closeGroupJoinModal = () =>
    setGroupJoinModal((prev) => ({ ...prev, isOpen: false, pendingBrochureProperty: null }));

  const openAuthModal = (mode: 'signin' | 'get-started' = 'signin') => {
    setAuthModal({ isOpen: true, mode });
  };

  const closeAuthModal = () => setAuthModal((prev) => ({ ...prev, isOpen: false }));

  return (
    <AppContext.Provider
      value={{
        favorites,
        toggleFavorite,
        demoUser,
        signInDemo,
        signOutDemo,
        enquiryModal,
        openEnquiryModal,
        closeEnquiryModal,
        groupJoinModal,
        openGroupJoinModal,
        closeGroupJoinModal,
        authModal,
        openAuthModal,
        closeAuthModal,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used inside AppProvider');
  return ctx;
}
