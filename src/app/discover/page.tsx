'use client';

import { useSahYatri } from '@/store/SahYatriStore';
import { DiscoverFeed } from '@/features/discover/components/DiscoverFeed';

export default function DiscoverPage() {
  const {
    currentUser,
    selectedHub,
    selectedRoute,
    setHub,
    setSelectedRoute,
    travellers,
    joinCrew,
    postRoute,
  } = useSahYatri();

  return (
    <DiscoverFeed
      currentUser={currentUser}
      selectedAirport={selectedHub}
      onChangeHub={setHub}
      selectedRoute={selectedRoute}
      onChangeRoute={setSelectedRoute}
      travellers={travellers}
      onJoinCrew={joinCrew}
      onPostRoute={postRoute}
    />
  );
}
