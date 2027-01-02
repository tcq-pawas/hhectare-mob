import { useForeground } from '../../theme/useStyles';
import React from 'react';
import {
  Menu,
  UsersRound,
  Mail,
  Tag,
  ShoppingBag,
  Image as Photo,
  Video,
  BadgeCheck,
  Bell,
  ChevronLeft,
  ChevronRight,
  CircleQuestionMark,
  LogOut,
  Sparkles,
  WifiOff,
  ClipboardList,
  Heart,
  Home,
  LogIn,
  PanelsTopLeft,
  Plus,
  Search,
  UserRound,
} from 'lucide-react-native';

export type LineIconName = keyof typeof icons;

const icons = {
  menu: Menu,
  agents: UsersRound,
  contact: Mail,
  sell: Tag,
  buy: ShoppingBag,
  photo: Photo,
  video: Video,
  verified: BadgeCheck,
  back: ChevronLeft,
  next: ChevronRight,
  help: CircleQuestionMark,
  logout: LogOut,
  plans: Sparkles,
  offline: WifiOff,
  enquiries: ClipboardList,
  heart: Heart,
  home: Home,
  listings: PanelsTopLeft,
  plus: Plus,
  profile: UserRound,
  search: Search,
  login: LogIn,
  bell: Bell,
};

export function LineIcon({
  name,
  size = 18,
  color = '#0F3D2E',
  strokeWidth = 1.8,
  fill = 'none',
}: {
  name: LineIconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
  fill?: string;
}) {
  const ink = useForeground();
  const Icon = icons[name];
  return (
    <Icon
      size={size}
      color={ink(color)}
      strokeWidth={strokeWidth}
      fill={fill}
    />
  );
}
