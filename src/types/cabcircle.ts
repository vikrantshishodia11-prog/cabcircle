export type GenderOption = 'Female' | 'Male' | 'Non-binary';

export const MAX_CREW_SIZE = 6;
export const FIVE_SEATER_CAPACITY = 4;

export type HubType = 'airport' | 'railway';

export type CabMode =
  | 'Uber / Ola'
  | 'Prepaid Taxi'
  | 'Local Cab'
  | 'Already Booked';

export type AuthStep = 'welcome' | 'otp' | 'profile_setup';

export type AppTab = 'discover' | 'match' | 'chat' | 'profile';

export interface UserProfile {
  phone: string;
  fullName: string;
  gender: GenderOption;
  email: string;
  companyBadge?: string;
}

export interface CrewMember {
  id: string;
  name: string;
  initials: string;
  role: 'Host' | 'Member';
  badge?: string;
}

export interface Traveller {
  id: string;
  name: string;
  initials: string;
  color: string;
  gender: 'Female' | 'Male';
  company: string;
  hubType: HubType;
  hubName: string;
  pickupPoint?: string;
  destination: string;
  timeWindow: string;
  travelDate?: string;
  vehicleSize?: 5 | 7;
  luggage: string;
  cabMode: CabMode;
  seatsLeft: number;
  maxMembers?: number;
  members?: CrewMember[];
  splitFare: number | null;
  soloFare: number | null;
  matchScore: number;
  isFareEstimated?: boolean;
}

export interface ChatMessage {
  id: string;
  sender: string;
  initials: string;
  text: string;
  time: string;
  isMe: boolean;
  isSystem?: boolean;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
}
