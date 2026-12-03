'use client';

import { useRouter } from 'next/navigation';
import { useSahYatri } from '@/store/SahYatriStore';
import { CrewMatchView } from '@/features/crew/components/CrewMatchView';
import { EmptyCrewState } from '@/features/crew/components/EmptyCrewState';

export default function CrewPage() {
  const router = useRouter();
  const { currentUser, activeCrew, leaveCrew } = useSahYatri();

  if (!currentUser) return null;

  if (!activeCrew) {
    return (
      <EmptyCrewState
        icon="SY"
        title="No Active Crew Yet"
        description="You haven't joined a ride crew yet. Set your route to join one or start your own."
        onAction={() => router.push('/discover')}
      />
    );
  }

  return (
    <CrewMatchView
      currentUser={currentUser}
      traveller={activeCrew}
      onOpenChat={() => router.push('/chat')}
      onLeaveCrew={() => leaveCrew(activeCrew.id)}
    />
  );
}
