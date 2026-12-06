import { FIVE_SEATER_CAPACITY, MAX_CREW_SIZE, type CrewMember, type HubType, type Traveller, type UserProfile } from '@/types/cabcircle';
import { ALL_HUBS } from '@/data/seedTravellers';
import { getInitials } from '@/lib/formatting';

export function getUserCrewId(phone: string): string {
  return `user-${phone}`;
}

export function getCrewMembers(traveller: Traveller): CrewMember[] {
  if (traveller.members?.length) return traveller.members;
  return [
    {
      id: `host-${traveller.id}`,
      name: traveller.name,
      initials: traveller.initials,
      role: 'Host',
      badge: traveller.company,
    },
  ];
}

export function isUserInCrew(traveller: Traveller, userId: string): boolean {
  if (!userId) return false;
  return Boolean(
    traveller.members?.some((m) => m.id === userId || m.id.startsWith(`${userId}-guest-`))
  );
}

export function resolveHubType(hubCode: string): HubType {
  const normalized = hubCode.trim().toLowerCase();
  const matched = ALL_HUBS.find(
    (hub) => hub.code.toLowerCase() === normalized || hub.label.toLowerCase().includes(normalized)
  );
  return matched?.hubType ?? 'airport';
}

export function applyJoinCrew(
  traveller: Traveller,
  user: UserProfile,
  partySize = 1
): { updated: Traveller; statusMessage: string | null } {
  const userId = getUserCrewId(user.phone);
  const existing = getCrewMembers(traveller);
  const alreadyJoined = existing.some((m) => m.id === userId);
  const crewCapacity = traveller.vehicleSize === 5 ? FIVE_SEATER_CAPACITY : MAX_CREW_SIZE;
  const partyCount = Math.min(crewCapacity, Math.floor(partySize));

  if (alreadyJoined) {
    return {
      updated: { ...traveller, members: existing },
      statusMessage: null,
    };
  }

  if (partyCount < 1) {
    return { updated: traveller, statusMessage: null };
  }

  if (existing.length + partyCount > crewCapacity) {
    return { updated: traveller, statusMessage: null };
  }

  const maxMembers = crewCapacity;

  const guests: CrewMember[] = Array.from({ length: partyCount - 1 }, (_, idx) => ({
    id: `${userId}-guest-${idx + 1}`,
    name: `${user.fullName.split(' ')[0]}'s Co-Traveller ${idx + 1}`,
    initials: `+${idx + 1}`,
    role: 'Member',
    badge: 'Same Party',
  }));

  const members: CrewMember[] = [
    ...existing,
    {
      id: userId,
      name: `${user.fullName} (You)`,
      initials: getInitials(user.fullName, 'ME'),
      role: 'Member',
      badge: user.companyBadge || 'Verified',
    },
    ...guests,
  ];

  const seatsLeft = maxMembers - members.length;
  const statusMessage = partyCount === 1
    ? `${user.fullName} joined the crew.`
    : `${user.fullName} and ${partyCount - 1} co-travellers joined the crew.`;

  return {
    updated: { ...traveller, maxMembers, members, seatsLeft },
    statusMessage,
  };
}

export function applyLeaveCrew(traveller: Traveller, userId: string): Traveller {
  const members = getCrewMembers(traveller);
  const remaining = members.filter(
    (m) => m.id !== userId && !m.id.startsWith(`${userId}-guest-`)
  );
  const leftCount = members.length - remaining.length;
  if (leftCount <= 0) return traveller;

  return {
    ...traveller,
    members: remaining,
    maxMembers: traveller.vehicleSize === 5 ? FIVE_SEATER_CAPACITY : MAX_CREW_SIZE,
    seatsLeft: (traveller.vehicleSize === 5 ? FIVE_SEATER_CAPACITY : MAX_CREW_SIZE) - remaining.length,
  };
}

export function createRouteListing(params: {
  user: UserProfile;
  destination: string;
  timeWindow: string;
  travelDate?: string;
  hubCode: string;
  totalSeats: number;
  luggage: string;
  partySize?: number;
  vehicleSize?: 5 | 7;
}): Traveller {
  const { user, destination, timeWindow, travelDate, hubCode, luggage, partySize = 1, vehicleSize = 7 } = params;
  const cleanHub = hubCode.trim() || 'BLR T1';
  const matchedHub = ALL_HUBS.find(
    (h) => h.code.toLowerCase() === cleanHub.toLowerCase() || h.label.toLowerCase().includes(cleanHub.toLowerCase())
  );
  const maxMembers = vehicleSize === 5 ? FIVE_SEATER_CAPACITY : MAX_CREW_SIZE;
  const partyCount = Math.max(1, Math.min(maxMembers, Math.floor(partySize)));
  const initials = getInitials(user.fullName);
  const userId = getUserCrewId(user.phone);

  return {
    id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: `${user.fullName} (You)`,
    initials,
    color: '#0D1F3C',
    gender: user.gender === 'Female' ? 'Female' : 'Male',
    company: user.companyBadge || 'Email Verified',
    hubType: resolveHubType(cleanHub),
    hubName: cleanHub,
    pickupPoint: matchedHub?.pickupPoint || 'Main Exit / Pickup Zone',
    destination: destination.trim(),
    timeWindow,
    travelDate,
    vehicleSize,
    luggage,
    cabMode: 'Uber / Ola',
    seatsLeft: maxMembers - partyCount,
    maxMembers,
    members: [
      {
        id: userId,
        name: `${user.fullName} (You)`,
        initials,
        role: 'Host',
        badge: user.companyBadge || 'Verified',
      },
      ...Array.from({ length: partyCount - 1 }, (_, index) => ({
        id: `${userId}-guest-${index + 1}`,
        name: `${user.fullName.split(' ')[0]}'s Co-Traveller ${index + 1}`,
        initials: `+${index + 1}`,
        role: 'Member' as const,
        badge: 'Same Party',
      })),
    ],
    splitFare: null,
    soloFare: null,
    isFareEstimated: false,
    matchScore: 100,
  };
}
