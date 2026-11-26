import { Home, LibraryBig, Target, Trophy, Upload, UserRound, type LucideIcon } from "lucide-react";

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  mobile: boolean; // shown in the mobile bottom bar?
}

export const NAV_ITEMS: NavItem[] = [
  { to: "/dashboard", label: "Home", icon: Home, mobile: true },
  { to: "/library", label: "Library", icon: LibraryBig, mobile: true },
  { to: "/upload", label: "Learn", icon: Upload, mobile: true },
  { to: "/practice", label: "Practice", icon: Target, mobile: true },
  { to: "/progress", label: "Progress", icon: Trophy, mobile: true },
  { to: "/profile", label: "Profile", icon: UserRound, mobile: false },
];
