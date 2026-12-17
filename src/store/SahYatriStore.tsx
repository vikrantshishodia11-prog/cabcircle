'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { AppNotification, ChatMessage, Traveller, UserProfile } from '@/types/cabcircle';
import { SEED_TRAVELLERS } from '@/data/seedTravellers';
import { clearActiveSession, restoreActiveSession } from '@/lib/storage';
import { getInitials } from '@/lib/formatting';
import {
  applyJoinCrew,
  applyLeaveCrew,
  createRouteListing,
  getUserCrewId,
  isUserInCrew,
} from '@/features/crew/lib/crewEngine';

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'm1',
    sender: 'Ananya Menon',
    initials: 'AM',
    text: 'Hey! Just reached the pickup point. Sharing ride toward Koramangala.',
    time: '10:12 PM',
    isMe: false,
  },
];

interface SahYatriContextValue {
  isHydrated: boolean;
  currentUser: UserProfile | null;
  setCurrentUser: (user: UserProfile | null) => void;
  selectedHub: string;
  selectedRoute: string;
  setHub: (hub: string) => void;
  setSelectedRoute: (route: string) => void;
  travellers: Traveller[];
  activeCrew: Traveller | null;
  messages: ChatMessage[];
  notifications: AppNotification[];
  markNotificationsRead: () => void;
  clearNotifications: () => void;
  notify: (title: string, body: string) => void;
  joinCrew: (traveller: Traveller, partySize?: number) => void;
  leaveCrew: (travellerId: string) => void;
  postRoute: (
    destination: string,
    timeWindow: string,
    hubCode?: string,
    totalSeats?: number,
    luggage?: string,
    autoOpenCrew?: boolean,
    partySize?: number,
    travelDate?: string,
    vehicleSize?: 5 | 7
  ) => void;
  sendMessage: (text: string) => void;
  logout: () => void;
}

const SahYatriContext = createContext<SahYatriContextValue | null>(null);

export function SahYatriProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [isHydrated, setIsHydrated] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [selectedHub, setSelectedHub] = useState('BLR T1');
  const [selectedRoute, setSelectedRoute] = useState('All Routes');
  const [travellers, setTravellers] = useState<Traveller[]>(SEED_TRAVELLERS);
  const [matchedId, setMatchedId] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  const addNotification = useCallback((title: string, body: string) => {
    setNotifications((previous) => [
      {
        id: `notification-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title,
        body,
        createdAt: new Date().toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }),
        read: false,
      },
      ...previous,
    ]);
  }, []);

  const markNotificationsRead = useCallback(() => {
    setNotifications((previous) => previous.map((notification) => ({ ...notification, read: true })));
  }, []);

  const clearNotifications = useCallback(() => setNotifications([]), []);

  useEffect(() => {
    const restored = restoreActiveSession();
    // Session restoration reads browser storage after hydration to avoid server/client markup mismatches.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (restored) setCurrentUser(restored);
    setIsHydrated(true);
  }, []);

  const userId = currentUser ? getUserCrewId(currentUser.phone) : '';

  const activeCrew = useMemo(() => {
    if (!userId) return null;
    return (
      travellers.find((t) => t.id === matchedId && isUserInCrew(t, userId)) ||
      travellers.find((t) => isUserInCrew(t, userId)) ||
      null
    );
  }, [travellers, matchedId, userId]);

  const appendSystemMessage = useCallback((text: string) => {
    setMessages((prev) => [
      ...prev,
      {
        id: `sys-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        sender: 'System',
        initials: 'SY',
        text,
        time: 'Just now',
        isMe: false,
        isSystem: true,
      },
    ]);
  }, []);

  const setHub = useCallback((hub: string) => {
    setSelectedHub(hub);
    setSelectedRoute('All Routes');
  }, []);

  const joinCrew = useCallback(
    (traveller: Traveller, partySize = 1) => {
      if (!currentUser) return;
      const { updated, statusMessage } = applyJoinCrew(traveller, currentUser, partySize);
      if (updated === traveller) return;

      setTravellers((prev) => prev.map((item) => (item.id === traveller.id ? updated : item)));
      if (statusMessage) {
        appendSystemMessage(statusMessage);
        addNotification('You joined a crew', `${traveller.hubName} → ${traveller.destination}`);
      }

      setMatchedId(traveller.id);
      router.push('/crew');
    },
    [currentUser, appendSystemMessage, addNotification, router]
  );

  const leaveCrew = useCallback(
    (travellerId: string) => {
      if (!currentUser) return;
      setTravellers((prev) =>
        prev.map((item) => (item.id === travellerId ? applyLeaveCrew(item, userId) : item))
      );
      appendSystemMessage(`${currentUser.fullName} left the crew`);
      addNotification('You left the crew', 'You are no longer part of that ride.');
      if (matchedId === travellerId) setMatchedId('');
      router.push('/discover');
    },
    [currentUser, userId, matchedId, appendSystemMessage, addNotification, router]
  );

  const postRoute = useCallback(
    (
      destination: string,
      timeWindow: string,
      hubCode?: string,
      totalSeats = 3,
      luggage = '1 Cabin Bag',
      autoOpenCrew = false,
      partySize = 1,
      travelDate?: string,
      vehicleSize: 5 | 7 = 7
    ) => {
      if (!currentUser || !destination.trim()) return;
      const hub = (hubCode || selectedHub).trim() || 'BLR T1';
      const newListing = createRouteListing({
        user: currentUser,
        destination,
        timeWindow,
        hubCode: hub,
        totalSeats,
        luggage,
        partySize,
        travelDate,
        vehicleSize,
      });

      setTravellers((prev) => [newListing, ...prev]);
      setMatchedId(newListing.id);
      setSelectedHub(hub);
      setSelectedRoute('All Routes');
      addNotification('Your crew is ready', `${hub} → ${destination.trim()}`);
      if (autoOpenCrew) router.push('/crew');
    },
    [currentUser, selectedHub, addNotification, router]
  );

  const sendMessage = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!currentUser || !trimmed) return;
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-${Date.now()}`,
          sender: currentUser.fullName,
          initials: getInitials(currentUser.fullName, 'ME'),
          text: trimmed,
          time: 'Just now',
          isMe: true,
        },
      ]);
    },
    [currentUser]
  );

  const logout = useCallback(() => {
    clearActiveSession();
    setCurrentUser(null);
    setMatchedId('');
    setNotifications([]);
    router.push('/discover');
  }, [router]);

  const value = useMemo(
    () => ({
      isHydrated,
      currentUser,
      setCurrentUser,
      selectedHub,
      selectedRoute,
      setHub,
      setSelectedRoute,
      travellers,
      activeCrew,
      messages,
      notifications,
      markNotificationsRead,
      clearNotifications,
      notify: addNotification,
      joinCrew,
      leaveCrew,
      postRoute,
      sendMessage,
      logout,
    }),
    [
      isHydrated,
      currentUser,
      selectedHub,
      selectedRoute,
      setHub,
      travellers,
      activeCrew,
      messages,
      notifications,
      markNotificationsRead,
      clearNotifications,
      addNotification,
      joinCrew,
      leaveCrew,
      postRoute,
      sendMessage,
      logout,
    ]
  );

  return <SahYatriContext.Provider value={value}>{children}</SahYatriContext.Provider>;
}

export function useSahYatri(): SahYatriContextValue {
  const ctx = useContext(SahYatriContext);
  if (!ctx) throw new Error('useSahYatri must be used within SahYatriProvider');
  return ctx;
}
