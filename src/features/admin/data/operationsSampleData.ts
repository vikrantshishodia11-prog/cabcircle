export const ROUTES = [
  { hub: 'BLR T1', hubType: 'Airport', destination: 'Whitefield · ITPL', searches: 34, matchRate: '82%', trend: '+12%' },
  { hub: 'BLR T1', hubType: 'Airport', destination: 'Indiranagar · 100ft Rd', searches: 27, matchRate: '74%', trend: '+8%' },
  { hub: 'SBC', hubType: 'Railway', destination: 'Koramangala · 4th Block', searches: 18, matchRate: '61%', trend: '+4%' },
  { hub: 'BLR T1', hubType: 'Airport', destination: 'HSR Layout · Sector 2', searches: 14, matchRate: '57%', trend: '−2%' },
];

export const ACTIVE_CREWS = [
  { route: 'BLR T1 → Whitefield · ITPL', hub: 'Airport', members: '4/4', status: 'Ready to go', tone: 'green' },
  { route: 'SBC → Koramangala · 4th Block', hub: 'Railway', members: '3/4', status: '1 seat open', tone: 'gold' },
  { route: 'BLR T1 → Indiranagar · 100ft Rd', hub: 'Airport', members: '2/6', status: 'Forming', tone: 'blue' },
];

export const RECENT_USERS = [
  { name: 'Aarav Mehta', initials: 'AM', id: 'SY-1048', joined: 'Today, 10:24 AM', searches: 4, crews: 2, verification: 'Verified' },
  { name: 'Nisha Rao', initials: 'NR', id: 'SY-1047', joined: 'Today, 9:52 AM', searches: 2, crews: 1, verification: 'Pending' },
  { name: 'Kabir Shah', initials: 'KS', id: 'SY-1046', joined: 'Today, 9:18 AM', searches: 6, crews: 3, verification: 'Verified' },
  { name: 'Meera Iyer', initials: 'MI', id: 'SY-1045', joined: 'Yesterday, 8:40 PM', searches: 3, crews: 1, verification: 'Verified' },
  { name: 'Dev Patel', initials: 'DP', id: 'SY-1044', joined: 'Yesterday, 7:15 PM', searches: 1, crews: 0, verification: 'Pending' },
];

export type SampleUser = (typeof RECENT_USERS)[number];

export const USER_ACTIVITY: Record<string, { title: string; detail: string; time: string }[]> = {
  'SY-1048': [
    { title: 'Joined SahYatri', detail: 'Sample account created', time: 'Today · 10:24 AM' },
    { title: 'Searched a route', detail: 'BLR T1 → Whitefield · ITPL', time: 'Today · 10:36 AM' },
    { title: 'Joined a crew', detail: 'Crew formed for the same route', time: 'Today · 10:42 AM' },
  ],
  'SY-1047': [
    { title: 'Joined SahYatri', detail: 'Sample account created', time: 'Today · 9:52 AM' },
    { title: 'Verification pending', detail: 'Profile check has not been completed', time: 'Today · 10:01 AM' },
  ],
  'SY-1046': [
    { title: 'Joined SahYatri', detail: 'Sample account created', time: 'Today · 9:18 AM' },
    { title: 'Searched a route', detail: 'BLR T1 → Indiranagar · 100ft Rd', time: 'Today · 9:26 AM' },
    { title: 'Joined a crew', detail: 'Airport crew · 3 passengers', time: 'Today · 9:40 AM' },
  ],
  'SY-1045': [
    { title: 'Joined SahYatri', detail: 'Sample account created', time: 'Yesterday · 8:40 PM' },
    { title: 'Searched a route', detail: 'SBC → Koramangala · 4th Block', time: 'Yesterday · 8:55 PM' },
  ],
  'SY-1044': [
    { title: 'Joined SahYatri', detail: 'Sample account created', time: 'Yesterday · 7:15 PM' },
    { title: 'Verification pending', detail: 'Profile check has not been completed', time: 'Yesterday · 7:30 PM' },
  ],
};
