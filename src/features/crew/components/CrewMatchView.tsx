'use client';

import React from 'react';
import type { CrewMember, Traveller, UserProfile } from '@/types/cabcircle';
import { FIVE_SEATER_CAPACITY, MAX_CREW_SIZE } from '@/types/cabcircle';
import { getInitials } from '@/lib/formatting';

interface CrewMatchViewProps {
  currentUser: UserProfile;
  traveller: Traveller;
  onOpenChat: () => void;
  onLeaveCrew?: () => void;
}

export function CrewMatchView({
  currentUser,
  traveller,
  onOpenChat,
  onLeaveCrew,
}: CrewMatchViewProps) {
  const hubLabel = traveller.hubName || 'Pickup area';
  const hubBadge = traveller.hubType === 'railway' ? 'Railway' : 'Airport';

  const members: CrewMember[] =
    traveller.members && traveller.members.length > 0
      ? traveller.members
      : [
          {
            id: `host-${traveller.id}`,
            name: traveller.name,
            initials: traveller.initials,
            role: 'Host',
            badge: traveller.company,
          },
          {
            id: `user-${currentUser.phone}`,
            name: `${currentUser.fullName} (You)`,
            initials: getInitials(currentUser.fullName, 'ME'),
            role: 'Member',
            badge: currentUser.companyBadge || 'Verified',
          },
        ];
  const crewCapacity = traveller.vehicleSize === 5 ? FIVE_SEATER_CAPACITY : MAX_CREW_SIZE;
  const seatsLeft = Math.max(0, crewCapacity - members.length);
  const isFull = seatsLeft === 0;

  return (
    <div className="mx-auto w-full max-w-3xl bg-white rounded-3xl p-4 sm:p-5 border border-[#E6E9EF] shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          <span className={`text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border ${isFull ? 'bg-[#0D1F3C] text-[#E5C285] border-[#0D1F3C]' : 'bg-[#FBF6EC] text-[#0D1F3C] border-[#C89D54]/40'}`}>
            {isFull ? 'Crew Full' : 'Route Crew'}
          </span>
          <span className="text-[10px] font-bold bg-[#0D1F3C] text-white px-2.5 py-1 rounded-full">
            {hubBadge}
          </span>
          <span className="text-[10px] font-bold bg-[#F5F6F8] text-[#0D1F3C] px-2.5 py-1 rounded-full">
            {traveller.vehicleSize ?? 7}-seater
          </span>
        </div>

        <span className="ml-auto whitespace-nowrap text-[10px] font-extrabold text-[#0D1F3C] min-[380px]:text-xs">
          {members.length}/{crewCapacity} Passengers
        </span>
      </div>

      <div>
        <h2 className="break-words text-base font-bold text-[#111622] [overflow-wrap:anywhere] sm:text-lg">
          {hubLabel} → {traveller.destination}
        </h2>
        <p className="text-xs text-[#5C667A] mt-0.5">
          Time Window: <span className="font-semibold text-[#111622]">{traveller.timeWindow}</span>
        </p>
      </div>

      <div className="bg-[#F5F6F8] border border-[#E6E9EF] rounded-2xl p-3 space-y-1.5 text-xs">
        {traveller.pickupPoint && (
          <div className="flex flex-col justify-between gap-1 min-[380px]:flex-row min-[380px]:gap-2">
            <span className="shrink-0 text-[#5C667A]">Pickup Spot</span>
            <span className="min-w-0 break-words font-semibold text-[#111622] min-[380px]:text-right [overflow-wrap:anywhere]">{traveller.pickupPoint}</span>
          </div>
        )}
        <div className="flex flex-col justify-between gap-1 min-[380px]:flex-row min-[380px]:gap-2">
          <span className="shrink-0 text-[#5C667A]">Luggage</span>
          <span className="min-w-0 break-words font-semibold text-[#111622] min-[380px]:text-right [overflow-wrap:anywhere]">{traveller.luggage}</span>
        </div>
        <div className="flex flex-col justify-between gap-1 min-[380px]:flex-row min-[380px]:gap-2">
          <span className="shrink-0 text-[#5C667A]">Group</span>
          <span className="min-w-0 break-words font-bold text-[#0D1F3C] min-[380px]:text-right [overflow-wrap:anywhere]">{seatsLeft} passenger {seatsLeft === 1 ? 'seat' : 'seats'} left (driver not included)</span>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-bold text-[#111622]">
            Crew Members ({members.length}/{crewCapacity})
          </span>
        </div>

        {members.map((member) => (
          <div
            key={member.id}
            className="flex items-center justify-between gap-2 bg-[#F5F6F8] border border-[#E6E9EF] p-2.5 sm:p-3 rounded-2xl"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-[#0D1F3C] text-[#E5C285] text-xs font-bold flex items-center justify-center shrink-0">
                {member.initials}
              </div>
              <div className="min-w-0">
                <p className="text-[13px] font-bold text-[#111622] truncate">{member.name}</p>
                <p className="text-[11px] text-[#5C667A] truncate">
                  {member.badge || 'Verified Co-Traveller'}
                </p>
              </div>
            </div>
            <span
              className={`text-[10px] font-bold px-2.5 py-1 rounded-full shrink-0 ${
                member.role === 'Host'
                  ? 'bg-[#0D1F3C] text-white'
                  : 'bg-[#FBF6EC] text-[#0D1F3C] border border-[#C89D54]/40'
              }`}
            >
              {member.role}
            </span>
          </div>
        ))}

      </div>

      <div className="space-y-2 pt-1">
        <button
          type="button"
          onClick={onOpenChat}
          className="w-full bg-[#0D1F3C] hover:bg-[#162E54] text-white font-semibold py-3.5 rounded-2xl shadow-md transition cursor-pointer"
        >
          Open Crew Coordination Chat →
        </button>

        {onLeaveCrew && (
          <button
            type="button"
            onClick={onLeaveCrew}
            className="w-full py-2.5 rounded-2xl border border-[#DCE0E8] text-[#5C667A] hover:text-red-600 hover:border-red-200 text-xs font-semibold transition cursor-pointer"
          >
            Leave Crew
          </button>
        )}
      </div>
    </div>
  );
}
