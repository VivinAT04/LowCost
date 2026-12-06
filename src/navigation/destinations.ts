import Bookmark from 'lucide-react-native/icons/bookmark';
import Compass from 'lucide-react-native/icons/compass';
import House from 'lucide-react-native/icons/house';
import Leaf from 'lucide-react-native/icons/leaf';
import MapPin from 'lucide-react-native/icons/map-pin';
import Settings from 'lucide-react-native/icons/settings';
import ShieldCheck from 'lucide-react-native/icons/shield-check';
import Tag from 'lucide-react-native/icons/tag';

export const mainDestinations = [
  { href: '/', label: 'Home', icon: House },
  { href: '/explore', label: 'Explore', icon: Compass },
  { href: '/saved', label: 'Saved', icon: Bookmark },
  { href: '/settings', label: 'Settings', icon: Settings },
] as const;

export const featureByName = {
  beforePay: {
    href: '/before-pay', module: 'before-pay', label: 'BeforePay', icon: Tag, color: 'accent', background: 'soft',
    description: 'Compare prices before you buy.',
    details: 'Compare offers from supported UK retailers, with delivery included where known.',
    availability: 'Retailer search will be available once approved price sources are connected.',
  },
  parkFree: {
    href: '/park-free', module: 'park-free', label: 'ParkFree', icon: MapPin, color: 'blue', background: 'blueSoft',
    description: 'Find free and low-cost parking.',
    details: 'Find parking near your destination and check costs, maximum stays and restrictions.',
    availability: 'Parking search will be available when verified local coverage is ready. Always check signs at your destination.',
  },
  noScam: {
    href: '/no-scam', module: 'no-scam', label: 'NoScam', icon: ShieldCheck, color: 'orange', background: 'orangeSoft',
    description: 'Spot warning signs in messages and links.',
    details: 'Understand warning signs and learn how to independently verify suspicious messages and links.',
    availability: 'Checks are unavailable in this preview. You cannot submit a message or link here.',
  },
  freeInstead: {
    href: '/free-instead', module: 'free-instead', label: 'FreeInstead', icon: Leaf, color: 'violet', background: 'violetSoft',
    description: 'Discover free alternatives to paid products.',
    details: 'Discover reviewed free alternatives and understand their limitations before switching.',
    availability: 'The catalogue will be available after alternatives and official sources are verified.',
  },
} as const;

export const features = Object.values(featureByName);

export type Feature = (typeof features)[number];
