'use client';

import { useRouter } from 'next/navigation';
import { useSahYatri } from '@/store/SahYatriStore';
import { ProfileView } from '@/features/profile/components/ProfileView';
import { EmptyCrewState } from '@/features/crew/components/EmptyCrewState';

export default function ProfilePage() {
  const router = useRouter();
  const { currentUser, logout } = useSahYatri();

  if (!currentUser) {
    return (
      <EmptyCrewState
        icon="👤"
        title="Sign In Required"
        description="Please sign in to view and manage your SahYatri profile."
        ctaLabel="Go to Discover →"
        onAction={() => router.push('/discover')}
      />
    );
  }

  return <ProfileView user={currentUser} onLogout={logout} />;
}
