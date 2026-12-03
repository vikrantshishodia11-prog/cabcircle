'use client';

import { useRouter } from 'next/navigation';
import { useSahYatri } from '@/store/SahYatriStore';
import { CrewChatView } from '@/features/crew/components/CrewChatView';
import { EmptyCrewState } from '@/features/crew/components/EmptyCrewState';

export default function ChatPage() {
  const router = useRouter();
  const { currentUser, activeCrew, messages, sendMessage } = useSahYatri();

  if (!currentUser) return null;

  if (!activeCrew) {
    return (
      <EmptyCrewState
        icon="💬"
        title="No Crew Chat Available"
        description="Join a ride crew first to coordinate pickup and ride details in chat."
        onAction={() => router.push('/discover')}
      />
    );
  }

  return (
    <CrewChatView
      traveller={activeCrew}
      messages={messages}
      onSendMessage={sendMessage}
      onBackToCrew={() => router.push('/crew')}
      onLeaveChat={() => router.push('/crew')}
    />
  );
}
