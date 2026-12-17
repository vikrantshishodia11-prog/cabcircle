'use client';

import React, { useState } from 'react';
import { FIVE_SEATER_CAPACITY, MAX_CREW_SIZE, type Traveller, type UserProfile } from '@/types/cabcircle';
import { ALL_HUBS, HUB_ROUTES } from '@/data/seedTravellers';

type TimePreset = 'Arriving now' | 'Within 30 min' | 'Choose time';

interface DiscoverFeedProps {
  currentUser?: UserProfile | null;
  selectedHub?: string;
  onChangeHub?: (hubCode: string) => void;
  selectedRoute: string;
  onChangeRoute: (route: string) => void;
  travellers: Traveller[];
  onJoinCrew: (traveller: Traveller, partySize?: number) => void;
  onPostRoute: (
    customDestination: string,
    timeWindow: string,
    hubCode?: string,
    totalSeats?: number,
    luggageLabel?: string,
    autoOpenCrew?: boolean,
    partySize?: number,
    travelDate?: string,
    vehicleSize?: 5 | 7
  ) => void;
}

function formatLuggageSummary(checkInCount: number, cabinCount: number): string {
  const parts: string[] = [];
  if (checkInCount > 0) {
    parts.push(`${checkInCount} Check-in ${checkInCount === 1 ? 'Bag' : 'Bags'}`);
  }
  if (cabinCount > 0) {
    parts.push(`${cabinCount} Cabin ${cabinCount === 1 ? 'Bag' : 'Bags'}`);
  }
  return parts.length > 0 ? parts.join(' · ') : '1 Cabin Bag';
}

function matchesLuggageCounts(
  luggageText: string,
  checkInCount: number,
  cabinCount: number
): boolean {
  if (checkInCount === 0 && cabinCount === 0) return true;
  const lower = luggageText.toLowerCase();

  const hasHeavyOrCheckIn =
    lower.includes('suitcase') ||
    lower.includes('check-in') ||
    lower.includes('heavy') ||
    lower.includes('duffel') ||
    /\b[2-9]\b/.test(lower);

  if (checkInCount >= 2 || (checkInCount > 0 && cabinCount > 0)) {
    return hasHeavyOrCheckIn || lower.includes('1');
  }
  if (checkInCount === 1) {
    return hasHeavyOrCheckIn || lower.includes('cabin') || lower.includes('bag');
  }
  return true;
}

function toIsoDate(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDateBadge(isoDate: string): string {
  const todayIso = toIsoDate(0);
  const tomorrowIso = toIsoDate(1);
  if (isoDate === todayIso) return 'Today';
  if (isoDate === tomorrowIso) return 'Tomorrow';

  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

function parseTimeWindow(value: string): { start: number; end: number } | null {
  const matches = Array.from(
    value.matchAll(/(\d{1,2}):(\d{2})\s*(AM|PM)/gi)
  );
  if (matches.length < 2) return null;

  const toMinutes = (match: RegExpMatchArray) => {
    let hours = Number(match[1]) % 12;
    if (match[3].toUpperCase() === 'PM') hours += 12;
    return hours * 60 + Number(match[2]);
  };

  const start = toMinutes(matches[0]);
  let end = toMinutes(matches[1]);
  if (end < start) end += 24 * 60;
  return { start, end };
}

function overlapsTimeRange(
  first: { start: number; end: number },
  second: { start: number; end: number }
): boolean {
  return [-1440, 0, 1440].some((offset) =>
    first.start < second.end + offset && first.end > second.start + offset
  );
}

function formatTimeWindow(startTime: string): string {
  const [hours, minutes] = startTime.split(':').map(Number);
  const start = new Date(2000, 0, 1, hours, minutes);
  const end = new Date(start.getTime() + 30 * 60_000);
  const format = (time: Date) =>
    time.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
  return `${format(start)} – ${format(end)}`;
}

function to24HourTime(hour12: number, minute: number, meridiem: 'AM' | 'PM'): string {
  const hour24 = (hour12 % 12) + (meridiem === 'PM' ? 12 : 0);
  return `${String(hour24).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

function matchesTravelTime(
  traveller: Traveller,
  preset: TimePreset,
  selectedDate: string,
  customTime: string
): boolean {
  if (traveller.travelDate && traveller.travelDate !== selectedDate) return false;
  if (traveller.timeWindow === 'Arriving now') return preset === 'Arriving now';
  if (traveller.timeWindow === 'Within 30 min') return preset !== 'Choose time';

  const travellerRange = parseTimeWindow(traveller.timeWindow);
  if (!travellerRange) return false;

  if (preset === 'Choose time') {
    const [hours, minutes] = customTime.split(':').map(Number);
    const start = hours * 60 + minutes;
    return overlapsTimeRange(travellerRange, { start, end: start + 30 });
  }

  const now = new Date();
  const currentMinute = now.getHours() * 60 + now.getMinutes();
  const requestedRange = preset === 'Arriving now'
    ? { start: currentMinute - 10, end: currentMinute + 15 }
    : { start: currentMinute, end: currentMinute + 30 };
  return overlapsTimeRange(travellerRange, requestedRange);
}

export function DiscoverFeed({
  currentUser,
  selectedHub = 'BLR T1',
  onChangeHub,
  selectedRoute,
  onChangeRoute,
  travellers,
  onJoinCrew,
  onPostRoute,
}: DiscoverFeedProps) {
  const [step, setStep] = useState<'search' | 'feed'>('search');
  const hubInput = selectedHub;
  const dropInput = selectedRoute === 'All Routes' ? '' : selectedRoute;
  const [hubFocused, setHubFocused] = useState(false);
  const [dropFocused, setDropFocused] = useState(false);

  const [peopleCount, setPeopleCount] = useState<number>(1);
  const [checkInCount, setCheckInCount] = useState<number>(0);
  const [cabinCount, setCabinCount] = useState<number>(0);

  const [timePreset, setTimePreset] = useState<TimePreset>('Arriving now');
  const [selectedDate, setSelectedDate] = useState<string>(toIsoDate(0));
  const [customTime, setCustomTime] = useState<string>('22:30');
  const [destinationError, setDestinationError] = useState('');

  const [autoPostedBanner, setAutoPostedBanner] = useState(false);

  const hubQuery = hubInput.trim().toLowerCase();
  const dropQuery = dropInput.trim().toLowerCase();
  const assignedVehicleSize: 5 | 7 = peopleCount <= FIVE_SEATER_CAPACITY ? 5 : 7;
  const assignedCapacity = assignedVehicleSize === 5 ? FIVE_SEATER_CAPACITY : MAX_CREW_SIZE;

  const todayIso = toIsoDate(0);
  const tomorrowIso = toIsoDate(1);
  const dateLabel = formatDateBadge(selectedDate);
  const [timeHours, timeMinutes] = customTime.split(':').map(Number);
  const timeHour12 = timeHours % 12 || 12;
  const timeMeridiem: 'AM' | 'PM' = timeHours >= 12 ? 'PM' : 'AM';

  const getEffectiveTimeWindow = (): string => {
    if (timePreset === 'Choose time') {
      return `${dateLabel} · ${formatTimeWindow(customTime)}`;
    }
    return timePreset;
  };

  const matchingHubSuggestions = ALL_HUBS.filter((h) => {
    if (!hubQuery) return true;
    return (
      h.code.toLowerCase().includes(hubQuery) ||
      h.label.toLowerCase().includes(hubQuery)
    );
  }).slice(0, 4);

  const matchedHubObj = hubQuery
    ? ALL_HUBS.find(
        (h) =>
          h.code.toLowerCase() === hubQuery ||
          h.label.toLowerCase().includes(hubQuery)
      )
    : undefined;

  const popularDestinations = matchedHubObj
    ? HUB_ROUTES[matchedHubObj.code]?.map((r) => r.name).slice(0, 3) || []
    : ['Whitefield · ITPL', 'Electronic City', 'Indiranagar'];

  const matchingDropSuggestions = (matchedHubObj
    ? HUB_ROUTES[matchedHubObj.code] || []
    : Object.values(HUB_ROUTES).flat())
    .map((r) => r.name)
    .filter((v, i, arr) => arr.indexOf(v) === i)
    .filter((dest) => (!dropQuery ? true : dest.toLowerCase().includes(dropQuery)))
    .slice(0, 4);

  const handleHubInputChange = (val: string) => {
    onChangeHub?.(val.trim());
  };

  const handleDropInputChange = (val: string) => {
    setDestinationError('');
    onChangeRoute(val.trim() ? val.trim() : 'All Routes');
  };

  const visibleTravellers = travellers.filter((t) => {
    const travellerHub = (t.hubName || '').toLowerCase();

    if (hubQuery) {
      const hubMatches =
        travellerHub.includes(hubQuery) ||
        (t.pickupPoint || '').toLowerCase().includes(hubQuery);
      if (!hubMatches) return false;
    }

    if (dropQuery && dropQuery !== 'all routes') {
      if (!t.destination.toLowerCase().includes(dropQuery)) return false;
    }

    if (!matchesTravelTime(t, timePreset, selectedDate, customTime)) return false;
    if (!matchesLuggageCounts(t.luggage, checkInCount, cabinCount)) return false;
    return true;
  });

  const handleFindPeopleClick = () => {
    if (!dropInput.trim()) {
      setDestinationError('Enter your destination to find people going the same way.');
      document.getElementById('search-dest-input')?.focus();
      return;
    }
    setDestinationError('');

    const fittingCrews = visibleTravellers
      .filter((t) => (t.vehicleSize === 5 ? FIVE_SEATER_CAPACITY : MAX_CREW_SIZE) - (t.members?.length ?? 1) >= peopleCount)
      .sort((a, b) => Number(b.vehicleSize === assignedVehicleSize) - Number(a.vehicleSize === assignedVehicleSize));

    if (fittingCrews.length > 0) {
      setAutoPostedBanner(false);
      onJoinCrew(fittingCrews[0], peopleCount);
      return;
    }

    const windowLabel = getEffectiveTimeWindow();
    const luggageLabel = formatLuggageSummary(checkInCount, cabinCount);

    setAutoPostedBanner(true);
    onPostRoute(
      dropInput.trim(),
      windowLabel,
      hubInput.trim() || selectedHub,
      assignedCapacity,
      luggageLabel,
      true,
      peopleCount,
      selectedDate,
      assignedVehicleSize
    );
  };

  const handleViewActiveRiders = () => {
    setDestinationError('');
    setAutoPostedBanner(false);
    setStep('feed');
  };

  const myId = currentUser ? `user-${currentUser.phone}` : '';
  const hasAnyBag = checkInCount > 0 || cabinCount > 0;

  if (step === 'search') {
    return (
      <div className="mx-auto w-full max-w-3xl space-y-4">
        <div className="flex items-center justify-end px-1">
          <button
            type="button"
            onClick={handleViewActiveRiders}
            className="text-xs font-bold text-[#0D1F3C] hover:underline cursor-pointer"
          >
            Active Riders ({visibleTravellers.length}) →
          </button>
        </div>

        <div className="px-1 space-y-1">
          <h2 className="text-base font-extrabold text-[#0D1F3C] sm:text-lg">Where are you headed?</h2>
          <p className="text-xs text-[#5C667A]">
            We&apos;ll join a matching crew or post your trip automatically.
          </p>
        </div>

        {/* Pickup & Destination Card */}
        <div className="bg-white rounded-3xl p-4 border border-[#E6E9EF] shadow-sm space-y-3">
          <div className="space-y-1">
            <div className="flex items-center justify-between px-1">
              <label
                htmlFor="search-pickup-input"
                className="text-[11px] font-bold uppercase tracking-wider text-[#5C667A]"
              >
                Pickup Hub
              </label>
              {hubInput && (
                <button
                  type="button"
                  onClick={() => handleHubInputChange('')}
                  className="text-[11px] font-semibold text-[#5C667A] hover:text-[#0D1F3C] cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
            <input
              id="search-pickup-input"
              type="text"
              value={hubInput}
              onFocus={() => setHubFocused(true)}
              onBlur={() => setTimeout(() => setHubFocused(false), 150)}
              onChange={(e) => handleHubInputChange(e.target.value)}
              placeholder="Airport or railway station..."
              className="w-full min-w-0 bg-white text-sm font-semibold px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] focus:border-[#0D1F3C] outline-none sm:text-xs"
            />
            {(hubFocused || hubQuery.length > 0) &&
              matchingHubSuggestions.length > 0 &&
              hubQuery !== matchingHubSuggestions[0].code.toLowerCase() && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {matchingHubSuggestions.map((hub) => (
                    <button
                      key={hub.code}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleHubInputChange(hub.code);
                        setHubFocused(false);
                      }}
                      className="text-[11px] font-medium bg-[#F8FAFC] hover:bg-[#FBF6EC] text-[#0D1F3C] border border-[#CBD5E1] hover:border-[#C89D54] px-2.5 py-1 rounded-lg cursor-pointer"
                    >
                      {hub.code}
                    </button>
                  ))}
                </div>
              )}
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between px-1">
              <label
                htmlFor="search-dest-input"
                className="text-[11px] font-bold uppercase tracking-wider text-[#5C667A]"
              >
                Your Destination
              </label>
              {dropInput && (
                <button
                  type="button"
                  onClick={() => handleDropInputChange('')}
                  className="text-[11px] font-semibold text-[#5C667A] hover:text-[#0D1F3C] cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
            <input
              id="search-dest-input"
              type="text"
              value={dropInput}
              onFocus={() => setDropFocused(true)}
              onBlur={() => setTimeout(() => setDropFocused(false), 150)}
              onChange={(e) => handleDropInputChange(e.target.value)}
              required
              aria-invalid={Boolean(destinationError)}
              aria-describedby={destinationError ? 'destination-error' : undefined}
              placeholder="Where are you going?"
              className={`w-full min-w-0 bg-white text-[#111622] text-sm font-semibold px-3.5 py-2.5 rounded-xl border sm:text-xs ${destinationError ? 'border-red-500' : 'border-[#CBD5E1]'} focus:border-[#0D1F3C] outline-none`}
            />
            {destinationError && <p id="destination-error" role="alert" className="px-1 text-[11px] font-semibold text-red-600">{destinationError}</p>}
            {(dropFocused || dropQuery.length > 0) && matchingDropSuggestions.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {matchingDropSuggestions.map((dest) => (
                  <button
                    key={dest}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleDropInputChange(dest);
                      setDropFocused(false);
                    }}
                    className="text-[11px] font-medium bg-[#F8FAFC] hover:bg-[#FBF6EC] text-[#111622] border border-[#CBD5E1] hover:border-[#C89D54] px-2.5 py-1 rounded-lg cursor-pointer"
                  >
                    {dest}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-1.5 pt-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#5C667A] px-1 block">
              Popular Destinations
            </span>
            <div className="flex flex-wrap gap-1.5">
              {popularDestinations.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => handleDropInputChange(item)}
                  className={`text-[11px] font-semibold px-3 py-1.5 rounded-full border transition cursor-pointer ${
                    dropInput.toLowerCase() === item.toLowerCase()
                      ? 'bg-[#FBF6EC] text-[#0D1F3C] border-[#0D1F3C]'
                      : 'bg-[#F5F6F8] text-[#111622] border-[#E6E9EF] hover:border-[#C89D54]'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* How Many People Stepper (1 to 6) */}
        <div className="bg-white rounded-3xl p-4 border border-[#E6E9EF] shadow-sm space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C667A]">
            How Many People?
          </p>
          <p className="text-[11px] text-[#5C667A]">
            Add everyone travelling with you (driver not included)
          </p>
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-extrabold text-[#0D1F3C]">{peopleCount}</span>
              <span className="text-xs font-semibold text-[#5C667A]">
                {peopleCount === 1 ? 'person' : 'people total'}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setPeopleCount((n) => Math.max(1, n - 1))}
                className="w-9 h-9 rounded-full border border-[#CBD5E1] bg-[#F5F6F8] text-[#0D1F3C] font-bold text-sm flex items-center justify-center hover:border-[#0D1F3C] cursor-pointer"
              >
                −
              </button>
              <button
                type="button"
                disabled={peopleCount >= MAX_CREW_SIZE}
                onClick={() => setPeopleCount((n) => Math.min(MAX_CREW_SIZE, n + 1))}
                className={`w-9 h-9 rounded-full bg-[#C89D54] text-[#0D1F3C] font-bold text-sm flex items-center justify-center ${peopleCount >= MAX_CREW_SIZE ? 'cursor-not-allowed opacity-50' : 'hover:bg-[#B88D44] cursor-pointer'}`}
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Luggage Count: Check-in Bag & Cabin Bag */}
        <div className="bg-white rounded-3xl p-4 border border-[#E6E9EF] shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C667A]">
              Your Luggage
            </p>
            {hasAnyBag && (
              <button
                type="button"
                onClick={() => {
                  setCheckInCount(0);
                  setCabinCount(0);
                }}
                className="text-[11px] font-semibold text-[#5C667A] hover:text-[#0D1F3C] cursor-pointer"
              >
                Reset Bags
              </button>
            )}
          </div>

          <div className="flex items-center justify-between bg-[#F8FAFC] border border-[#E6E9EF] rounded-2xl px-3.5 py-2.5">
            <div>
              <p className="text-xs font-bold text-[#111622]">Check-in Bag</p>
              <p className="text-[11px] font-semibold text-[#5C667A]">
                {checkInCount} {checkInCount === 1 ? 'bag' : 'bags'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCheckInCount((n) => Math.max(0, n - 1))}
                className="w-8 h-8 rounded-full border border-[#CBD5E1] bg-white text-[#0D1F3C] font-bold text-sm flex items-center justify-center hover:border-[#0D1F3C] cursor-pointer"
              >
                −
              </button>
              <span className="w-5 text-center text-xs font-extrabold text-[#0D1F3C]">
                {checkInCount}
              </span>
              <button
                type="button"
                onClick={() => setCheckInCount((n) => Math.min(6, n + 1))}
                className="w-8 h-8 rounded-full bg-[#C89D54] text-[#0D1F3C] font-bold text-sm flex items-center justify-center hover:bg-[#B88D44] cursor-pointer"
              >
                +
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between bg-[#F8FAFC] border border-[#E6E9EF] rounded-2xl px-3.5 py-2.5">
            <div>
              <p className="text-xs font-bold text-[#111622]">Cabin Bag</p>
              <p className="text-[11px] font-semibold text-[#5C667A]">
                {cabinCount} {cabinCount === 1 ? 'bag' : 'bags'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCabinCount((n) => Math.max(0, n - 1))}
                className="w-8 h-8 rounded-full border border-[#CBD5E1] bg-white text-[#0D1F3C] font-bold text-sm flex items-center justify-center hover:border-[#0D1F3C] cursor-pointer"
              >
                −
              </button>
              <span className="w-5 text-center text-xs font-extrabold text-[#0D1F3C]">
                {cabinCount}
              </span>
              <button
                type="button"
                onClick={() => setCabinCount((n) => Math.min(6, n + 1))}
                className="w-8 h-8 rounded-full bg-[#C89D54] text-[#0D1F3C] font-bold text-sm flex items-center justify-center hover:bg-[#B88D44] cursor-pointer"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* When Are You Travelling */}
        <div className="bg-white rounded-3xl p-4 border border-[#E6E9EF] shadow-sm space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C667A]">
            When Are You Travelling?
          </p>
          <div className="grid grid-cols-3 gap-2">
            {(['Arriving now', 'Within 30 min', 'Choose time'] as const).map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setTimePreset(preset)}
                className={`py-2 px-1 min-[380px]:px-2 rounded-xl text-[10px] min-[380px]:text-xs font-bold border transition cursor-pointer ${
                  timePreset === preset
                    ? 'bg-[#FBF6EC] text-[#0D1F3C] border-[#0D1F3C]'
                    : 'bg-white text-[#111622] border-[#E6E9EF] hover:border-[#C89D54]'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>

          {timePreset === 'Choose time' && (
            <div className="space-y-2 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedDate(todayIso)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border transition cursor-pointer ${
                    selectedDate === todayIso
                      ? 'bg-[#0D1F3C] text-white border-[#0D1F3C]'
                      : 'bg-[#F8FAFC] text-[#111622] border-[#E6E9EF]'
                  }`}
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedDate(tomorrowIso)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border transition cursor-pointer ${
                    selectedDate === tomorrowIso
                      ? 'bg-[#0D1F3C] text-white border-[#0D1F3C]'
                      : 'bg-[#F8FAFC] text-[#111622] border-[#E6E9EF]'
                  }`}
                >
                  Tomorrow
                </button>
                <input
                  type="date"
                  min={todayIso}
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value || todayIso)}
                  className="min-w-[130px] flex-1 bg-[#F8FAFC] text-sm font-semibold px-3 py-1.5 rounded-xl border border-[#CBD5E1] focus:border-[#0D1F3C] outline-none sm:text-xs"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <select
                  aria-label="Hour"
                  value={timeHour12}
                  onChange={(e) => setCustomTime(to24HourTime(Number(e.target.value), timeMinutes, timeMeridiem))}
                  className="min-w-0 bg-[#F8FAFC] text-sm font-semibold px-2 py-2 rounded-xl border border-[#CBD5E1] focus:border-[#0D1F3C] outline-none sm:px-3 sm:text-xs"
                >
                  {Array.from({ length: 12 }, (_, index) => index + 1).map((hour) => (
                    <option key={hour} value={hour}>{hour}</option>
                  ))}
                </select>
                <select
                  aria-label="Minute"
                  value={timeMinutes}
                  onChange={(e) => setCustomTime(to24HourTime(timeHour12, Number(e.target.value), timeMeridiem))}
                  className="min-w-0 bg-[#F8FAFC] text-sm font-semibold px-2 py-2 rounded-xl border border-[#CBD5E1] focus:border-[#0D1F3C] outline-none sm:px-3 sm:text-xs"
                >
                  {Array.from({ length: 60 }, (_, minute) => minute).map((minute) => (
                    <option key={minute} value={minute}>{String(minute).padStart(2, '0')}</option>
                  ))}
                </select>
                <select
                  aria-label="AM or PM"
                  value={timeMeridiem}
                  onChange={(e) => setCustomTime(to24HourTime(timeHour12, timeMinutes, e.target.value as 'AM' | 'PM'))}
                  className="min-w-0 bg-[#F8FAFC] text-sm font-semibold px-2 py-2 rounded-xl border border-[#CBD5E1] focus:border-[#0D1F3C] outline-none sm:px-3 sm:text-xs"
                >
                  <option value="AM">AM</option>
                  <option value="PM">PM</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Primary Action */}
        <button
          type="button"
          onClick={handleFindPeopleClick}
          className="w-full bg-[#0D1F3C] hover:bg-[#162E54] text-white text-xs font-bold py-3.5 rounded-2xl shadow-md transition cursor-pointer"
        >
          Find people going my way
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4">
      <div className="flex items-center justify-between gap-2 px-1">
        <button
          type="button"
          onClick={() => {
            setAutoPostedBanner(false);
            setStep('search');
          }}
          className="text-xs font-bold text-[#0D1F3C] hover:underline cursor-pointer"
        >
          &lt; Edit Search
        </button>
      </div>

      {autoPostedBanner && (
        <div className="bg-[#FBF6EC] border border-[#C89D54]/50 rounded-2xl p-3">
          <p className="text-xs font-semibold text-[#0D1F3C]">
            No matching crew found — your route was posted automatically.
          </p>
        </div>
      )}

      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-sm font-bold text-[#111622]">
            Matching Riders ({visibleTravellers.length})
          </h2>
          <button
            type="button"
            onClick={() => {
              setPeopleCount(1);
              setCheckInCount(0);
              setCabinCount(0);
              setSelectedDate(toIsoDate(0));
              onChangeHub?.('');
              onChangeRoute('All Routes');
            }}
            className="text-xs font-semibold text-[#0D1F3C] hover:underline cursor-pointer"
          >
            Reset
          </button>
        </div>

        {visibleTravellers.length === 0 ? (
          <div className="bg-white rounded-3xl p-6 border border-[#E6E9EF] text-center space-y-2">
            <p className="text-sm font-bold text-[#111622]">No matching riders right now</p>
            <p className="text-xs text-[#5C667A]">
              Tap <span className="font-bold text-[#0D1F3C]">&lt; Edit Search</span> to search again or auto-post your route.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {visibleTravellers.map((t) => {
              const hubLabel = t.hubName || 'Pickup area';
              const badgeText = t.hubType === 'railway' ? 'Railway' : 'Airport';
              const isAlreadyJoined = myId ? t.members?.some((m) => m.id === myId) : false;
              const crewCount = t.members?.length ?? 1;
              const travellerCapacity = t.vehicleSize === 5 ? FIVE_SEATER_CAPACITY : MAX_CREW_SIZE;
              const seatsAvailable = Math.max(0, travellerCapacity - crewCount);
              const cannotFitParty = !isAlreadyJoined && seatsAvailable < peopleCount;

              return (
                <div
                  key={t.id}
                  className="bg-white rounded-3xl p-4 border border-[#E6E9EF] shadow-sm space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        style={{ backgroundColor: t.color || '#0D1F3C' }}
                        className="w-11 h-11 rounded-2xl text-white font-bold text-sm flex items-center justify-center shrink-0"
                      >
                        {t.initials}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h3 className="font-bold text-sm text-[#111622]">{t.name}</h3>
                          <span className="text-[10px] font-bold bg-[#0D1F3C] text-white px-2 py-0.5 rounded-full">
                            {badgeText}
                          </span>
                          <span className="text-[10px] font-semibold bg-[#FBF6EC] text-[#0D1F3C] border border-[#C89D54]/40 px-2 py-0.5 rounded-full">
                            {t.matchScore}% Match
                          </span>
                        </div>
                        <p className="text-[11px] text-[#5C667A]">
                          {t.company} · {t.gender}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-[#F5F6F8] rounded-2xl p-3 space-y-1.5 text-xs">
                    <div className="flex justify-between gap-2">
                      <span className="text-[#5C667A]">Going to</span>
                      <span className="min-w-0 break-words text-right font-semibold text-[#111622] [overflow-wrap:anywhere]">
                        {hubLabel} → {t.destination}
                      </span>
                    </div>
                    {t.pickupPoint && (
                      <div className="flex justify-between gap-2">
                        <span className="text-[#5C667A]">Pickup</span>
                        <span className="min-w-0 break-words text-right font-semibold text-[#111622] [overflow-wrap:anywhere]">
                          {t.pickupPoint}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between gap-2">
                      <span className="text-[#5C667A]">Timing</span>
                      <span className="min-w-0 break-words text-right font-semibold text-[#111622] [overflow-wrap:anywhere]">{t.timeWindow}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[#5C667A]">Luggage</span>
                      <span className="min-w-0 break-words text-right font-semibold text-[#0D1F3C] [overflow-wrap:anywhere]">{t.luggage}</span>
                    </div>
                  </div>

                  <div className="flex flex-col items-stretch gap-2 pt-1 min-[380px]:flex-row min-[380px]:items-center min-[380px]:justify-between">
                    <span className="min-w-0 text-[11px] font-semibold text-[#5C667A]">
                      {t.vehicleSize ?? 7}-seater · {crewCount}/{travellerCapacity} passengers · {seatsAvailable} seats left
                    </span>

                    {isAlreadyJoined ? (
                      <button
                        type="button"
                        onClick={() => onJoinCrew(t, peopleCount)}
                        className="w-full bg-[#FBF6EC] text-[#0D1F3C] border border-[#C89D54] text-xs font-bold px-4 py-2.5 rounded-xl transition cursor-pointer min-[380px]:w-auto"
                      >
                        Joined ✓
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={cannotFitParty}
                        onClick={() => onJoinCrew(t, peopleCount)}
                        className={`w-full text-xs font-semibold px-4 py-2.5 rounded-xl transition min-[380px]:w-auto ${cannotFitParty ? 'bg-[#E6E9EF] text-[#8A94A6] cursor-not-allowed' : 'bg-[#0D1F3C] hover:bg-[#162E54] text-white cursor-pointer'}`}
                      >
                        {cannotFitParty ? `${seatsAvailable} seat${seatsAvailable === 1 ? '' : 's'} available` : 'Join Crew →'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
