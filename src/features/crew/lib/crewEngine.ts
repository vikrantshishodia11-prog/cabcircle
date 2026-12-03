import { MAX_CREW_SIZE, type CrewMember, type HubType, type Traveller, type UserProfile } from '@/types/cabcircle';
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
  const maxMembers = Math.min(
    MAX_CREW_SIZE,
    traveller.maxMembers || existing.length + traveller.seatsLeft
  );
  const availableSeats = Math.max(0, Math.min(traveller.seatsLeft, maxMembers - existing.length));

  if (alreadyJoined) {
    const members = existing.slice(0, maxMembers);
    return {
      updated: { ...traveller, maxMembers, members, seatsLeft: maxMembers - members.length },
      statusMessage: null,
    };
  }

  if (partySize < 1 || availableSeats < partySize) {
    return { updated: traveller, statusMessage: null };
  }

  const guests: CrewMember[] = Array.from({ length: partySize - 1 }, (_, idx) => ({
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

  const seatsLeft = Math.max(0, maxMembers - members.length);
  const statusMessage =
    seatsLeft === 0
      ? `${user.fullName} joined (${members.length}/${maxMembers} · Crew Full)`
      : `${user.fullName} joined (${members.length}/${maxMembers} · ${seatsLeft} ${
          seatsLeft === 1 ? 'seat' : 'seats'
        } left)`;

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
    seatsLeft: traveller.seatsLeft + leftCount,
  };
}

export function createRouteListing(params: {
  user: UserProfile;
  destination: string;
  timeWindow: string;
  hubCode: string;
  totalSeats: number;
  luggage: string;
  partySize?: number;
}): Traveller {
  const { user, destination, timeWindow, hubCode, totalSeats, luggage, partySize = 1 } = params;
  const cleanHub = hubCode.trim() || 'BLR T1';
  const matchedHub = ALL_HUBS.find(
    (h) => h.code.toLowerCase() === cleanHub.toLowerCase() || h.label.toLowerCase().includes(cleanHub.toLowerCase())
  );
  const maxMembers = Math.min(MAX_CREW_SIZE, Math.max(2, totalSeats));
  const partyCount = Math.max(1, Math.min(partySize, maxMembers));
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
