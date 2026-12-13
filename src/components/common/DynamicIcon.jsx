import {
  ArrowRight,
  Briefcase,
  Building2,
  Car,
  ClipboardPlus,
  Compass,
  Cross,
  Globe,
  Headphones,
  Heart,
  HeartHandshake,
  Hotel,
  Luggage,
  MapPin,
  Plane,
  Route,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';

const ICON_MAP = {
  luggage: Briefcase,
  'travel-bag': Luggage,
  'medical-cross': Cross,
  'shield-check': ShieldCheck,
  globe: Globe,
  heart: Heart,
  plane: Plane,
  hotel: Hotel,
  car: Car,
  route: Route,
  compass: Compass,
  'building-2': Building2,
  stethoscope: Stethoscope,
  'clipboard-plus': ClipboardPlus,
  'heart-handshake': HeartHandshake,
  'map-pin': MapPin,
  headphones: Headphones,
  'arrow-right': ArrowRight,
};

export default function DynamicIcon({ name, size = 20, strokeWidth = 1.6, className = '' }) {
  const IconComponent = ICON_MAP[name] || Globe;
  return <IconComponent size={size} strokeWidth={strokeWidth} className={className} aria-hidden="true" />;
}
