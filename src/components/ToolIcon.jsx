import {
  Crop,
  EyeOff,
  FileImage,
  Image as ImageIcon,
  Maximize2,
  Minimize2,
  RefreshCw,
  ScanText,
  Scissors,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Square,
  Stamp,
  Type,
} from 'lucide-react';

const ICON_MAP = {
  Minimize2,
  Maximize2,
  RefreshCw,
  Crop,
  Stamp,
  SlidersHorizontal,
  Square,
  EyeOff,
  Type,
  ShieldCheck,
  Scissors,
  Sparkles,
  FileImage,
  ScanText,
};

export default function ToolIcon({ name, className = 'w-5 h-5' }) {
  const Icon = ICON_MAP[name] || ImageIcon;
  return <Icon className={className} aria-hidden="true" />;
}
