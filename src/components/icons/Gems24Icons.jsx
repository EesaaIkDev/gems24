import React from "react";

/**
 * Gems24 Icon Library — Compact Hybrid Design
 *
 * Design principles:
 * - 24x24 viewBox, consistent 1.8-2px stroke width
 * - Rounded stroke caps and joins
 * - Solid fills selectively for recognition
 * - Flat 2D, no gradients or shadows
 * - Light mode: neutral grey (#73777a)
 * - Dark mode: light grey (#b1b3b5)
 * - Active navigation: emerald green (#00a86b)
 */

const STROKE_WIDTH = "1.9px";
const STROKE_CAP = "round";
const STROKE_JOIN = "round";

export const Gems24Icon = ({ children, className = "", size = 24, color = "currentColor" }) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    className={className}
    stroke={color}
    strokeWidth={STROKE_WIDTH}
    strokeLinecap={STROKE_CAP}
    strokeLinejoin={STROKE_JOIN}
    fill="none"
  >
    {children}
  </svg>
);

// ===== NAVIGATION ICONS =====

export const HomeIcon = ({ className = "", active = false, size = 24 }) => (
  <Gems24Icon className={className} size={size} color={active ? "#00a86b" : "currentColor"}>
    <path d="M3 10 12 3 21 10V21H3Z" />
    <path d="M9 21v-6a3 3 0 0 1 6 0v6" fill={active ? "#00a86b" : "currentColor"} stroke="none" />
  </Gems24Icon>
);

export const GemstonesIcon = ({ className = "", active = false, size = 24 }) => (
  <Gems24Icon className={className} size={size} color={active ? "#00a86b" : "currentColor"}>
    <path d="M3 9 7 3H17L21 9 12 21Z M3 9H21 M7 3 9 9 12 21 15 9 17 3" />
    <path d="M9 9H15L12 21Z" fill={active ? "#00a86b" : "currentColor"} stroke="none" />
  </Gems24Icon>
);

export const NetworkIcon = ({ className = "", active = false, size = 24 }) => (
  <Gems24Icon className={className} size={size} color={active ? "#00a86b" : "currentColor"}>
    <circle cx="9" cy="7" r="3.5" />
    <path d="M15 4a3.5 3.5 0 0 1 0 7 M16 13q6 0 6 7h-5" />
    <path d="M2 21v-3a7 6 0 0 1 14 0v3Z" fill={active ? "#00a86b" : "currentColor"} stroke="none" />
  </Gems24Icon>
);

export const ProfileIcon = ({ className = "", active = false, size = 24 }) => (
  <Gems24Icon className={className} size={size} color={active ? "#00a86b" : "currentColor"}>
    <circle cx="12" cy="7" r="4" />
    <path d="M4 21V18a8 6 0 0 1 16 0v3Z" fill={active ? "#00a86b" : "currentColor"} stroke="none" />
  </Gems24Icon>
);

export const MessagesIcon = ({ className = "", active = false, size = 24 }) => (
  <Gems24Icon className={className} size={size} color={active ? "#00a86b" : "currentColor"}>
    <path d="M3 5h18v13H10l-6 4v-4H3Z" />
    {[7, 12, 17].map((x) => (
      <circle key={x} cx={x} cy="11.5" r="1.25" fill={active ? "#00a86b" : "currentColor"} stroke="none" />
    ))}
  </Gems24Icon>
);

export const PlusIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </Gems24Icon>
);

export const SearchIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.35-4.35" />
  </Gems24Icon>
);

export const SettingsIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <circle cx="12" cy="12" r="3" />
    <path d="M12 1v3m0 16v3M1 12h3m16 0h3M4.22 4.22l2.12 2.12m12.73 12.73 2.12 2.12M4.22 19.78l2.12-2.12M19.78 4.22l2.12 2.12" />
  </Gems24Icon>
);

// ===== DIRECTIONAL ICONS =====

export const ArrowLeftIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="M19 12H5M12 19l-7-7 7-7" />
  </Gems24Icon>
);

export const ArrowRightIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="M5 12h14M12 5l7 7-7 7" />
  </Gems24Icon>
);

export const ChevronLeftIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="M15 18l-6-6 6-6" />
  </Gems24Icon>
);

export const ChevronRightIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="M9 18l6-6-6-6" />
  </Gems24Icon>
);

export const ChevronDownIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="M6 9l6 6 6-6" />
  </Gems24Icon>
);

export const ChevronUpIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="M18 15l-6-6-6 6" />
  </Gems24Icon>
);

// ===== STATUS ICONS =====

export const CheckIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="M20 6 9 17l-5-5" />
  </Gems24Icon>
);

export const XIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="M18 6 6 18M6 6l12 12" />
  </Gems24Icon>
);

export const MoreHorizontalIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <circle cx="5" cy="12" r="1.5" fill="currentColor" stroke="none" />
    <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
    <circle cx="19" cy="12" r="1.5" fill="currentColor" stroke="none" />
  </Gems24Icon>
);

export const LoaderIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
  </Gems24Icon>
);

// ===== AUTH & SECURITY ICONS =====

export const MailIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="M2 8l10 6 10-6" />
  </Gems24Icon>
);

export const LockIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <rect x="3" y="11" width="18" height="11" rx="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </Gems24Icon>
);

export const EyeIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
    <circle cx="12" cy="12" r="3" />
  </Gems24Icon>
);

export const EyeOffIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
    <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
    <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7c.69 0 1.35-.07 1.97-.2" />
    <path d="M2 2l20 20" />
  </Gems24Icon>
);

export const UserPlusIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <circle cx="9" cy="7" r="4" />
    <path d="M3 21v-2a4 4 0 0 1 4-4h4" />
    <line x1="16" y1="8" x2="22" y2="8" />
    <line x1="19" y1="5" x2="19" y2="11" />
  </Gems24Icon>
);

export const ShieldCheckIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
    <path d="M9 12l2 2 4-4" />
  </Gems24Icon>
);

export const ShieldAlertIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
    <path d="M12 8v4" />
    <path d="M12 16h.01" />
  </Gems24Icon>
);

export const FingerprintIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="M2 12C2 6.5 6.5 2 12 2a10 10 0 0 1 8 6" />
    <path d="M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 6-6 6 6 0 0 1 6 6c0 7-3 10-3 10" />
    <path d="M9 15c0 2 2 3.5 2 5" />
    <path d="M12 9a3 3 0 0 0-3 3c0 1.5 1 2.5 1 2.5" />
  </Gems24Icon>
);

export const SmartphoneIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <rect x="5" y="2" width="14" height="20" rx="2" />
    <path d="M12 18h.01" />
  </Gems24Icon>
);

export const BadgeCheckIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.78 4.78 4 4 0 0 1-6.74 0 4 4 0 0 1-4.78-4.78 4 4 0 0 1 0-6.74Z" />
    <path d="m9 12 2 2 4-4" />
  </Gems24Icon>
);

export const LogOutIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </Gems24Icon>
);

// ===== LISTINGS & MARKETPLACE ICONS =====

export const GemIcon = ({ className = "", active = false, size = 24 }) => (
  <Gems24Icon className={className} size={size} color={active ? "#00a86b" : "currentColor"}>
    <path d="M6 3h12l4 6-10 13L2 9l4-6Z" />
    <path d="M2 9h20" />
    <path d="M11 3 8 9l4 13 4-13-3-6" />
  </Gems24Icon>
);

export const FileTextIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
    <line x1="10" y1="9" x2="8" y2="9" />
  </Gems24Icon>
);

export const MapPinIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </Gems24Icon>
);

export const BookmarkIcon = ({ className = "", filled = false, size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path
      d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"
      fill={filled ? "currentColor" : "none"}
    />
  </Gems24Icon>
);

export const TrashIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
  </Gems24Icon>
);

export const PencilIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
  </Gems24Icon>
);

export const ShareIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <circle cx="18" cy="5" r="3" />
    <circle cx="6" cy="12" r="3" />
    <circle cx="18" cy="19" r="3" />
    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
  </Gems24Icon>
);

export const FlagIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
    <line x1="4" y1="22" x2="4" y2="15" />
  </Gems24Icon>
);

export const CameraIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
    <circle cx="12" cy="13" r="3" />
  </Gems24Icon>
);

export const ImagePlusIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <circle cx="9" cy="9" r="2" />
    <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
    <line x1="12" y1="3" x2="12" y2="8" />
    <line x1="3" y1="12" x2="8" y2="12" />
  </Gems24Icon>
);

export const RefreshIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
    <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
    <path d="M16 21h5v-5" />
  </Gems24Icon>
);

export const ExternalLinkIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15 3 21 3 21 9" />
    <line x1="10" y1="14" x2="21" y2="3" />
  </Gems24Icon>
);

export const ListIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <line x1="8" y1="6" x2="21" y2="6" />
    <line x1="8" y1="12" x2="21" y2="12" />
    <line x1="8" y1="18" x2="21" y2="18" />
    <line x1="3" y1="6" x2="3.01" y2="6" />
    <line x1="3" y1="12" x2="3.01" y2="12" />
    <line x1="3" y1="18" x2="3.01" y2="18" />
  </Gems24Icon>
);

export const BoldIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="M6 4h8a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z" />
    <path d="M6 12h9a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z" />
  </Gems24Icon>
);

export const ItalicIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <line x1="19" y1="4" x2="10" y2="4" />
    <line x1="14" y1="20" x2="5" y2="20" />
    <line x1="15" y1="4" x2="9" y2="20" />
  </Gems24Icon>
);

// ===== SOCIAL & NETWORKING ICONS =====

export const UserIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <circle cx="12" cy="7" r="4" />
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
  </Gems24Icon>
);

export const UsersIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </Gems24Icon>
);

export const SendIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="m22 2-7 20-4-9-9-4L22 2z" />
    <path d="M22 2 11 13" />
  </Gems24Icon>
);

export const CheckCheckIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="M18 6 7 17l-5-5" />
    <path d="M22 10 13 19l-2-2" />
  </Gems24Icon>
);

export const MessageSquareIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </Gems24Icon>
);

export const BanIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <circle cx="12" cy="12" r="10" />
    <path d="m4.93 4.93 14.14 14.14" />
  </Gems24Icon>
);

export const ClockIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </Gems24Icon>
);

export const BuildingIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <rect x="4" y="2" width="16" height="20" rx="2" />
    <path d="M9 22v-4h6v4" />
    <path d="M8 6h.01" />
    <path d="M16 6h.01" />
    <path d="M12 6h.01" />
    <path d="M12 10h.01" />
    <path d="M12 14h.01" />
    <path d="M16 10h.01" />
    <path d="M16 14h.01" />
    <path d="M8 10h.01" />
    <path d="M8 14h.01" />
  </Gems24Icon>
);

export const BriefcaseIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <rect x="2" y="7" width="20" height="14" rx="2" />
    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
  </Gems24Icon>
);

export const GlobeIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
    <path d="M2 12h20" />
  </Gems24Icon>
);

// ===== SUBSCRIPTION & BUSINESS ICONS =====

export const CrownIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14" />
  </Gems24Icon>
);

export const TicketIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
    <path d="M13 5v2" />
    <path d="M13 17v2" />
    <path d="M13 11v2" />
  </Gems24Icon>
);

export const CalendarIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </Gems24Icon>
);

export const TriangleAlertIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
    <path d="M12 9v4" />
    <path d="M12 17h.01" />
  </Gems24Icon>
);

// ===== OTHER UTILITY ICONS =====

export const CheckCircleIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <path d="m9 11 3 3L22 4" />
  </Gems24Icon>
);

export const AlertCircleIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 8v4" />
    <path d="M12 16h.01" />
  </Gems24Icon>
);

export const MailXIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="M22 2L11 13" />
    <path d="M22 2l-7 20-4-9-9-4L22 2z" />
    <rect x="2" y="13" width="20" height="8" rx="2" />
    <path d="m17 17-4-4" />
  </Gems24Icon>
);

export const MailCheckIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <rect x="2.5" y="5" width="19" height="14" rx="2" />
    <path d="m3.5 7.5 8.5 5.5 8.5-5.5" />
    <path d="m15.8 13.6-2.3 2.3-1.2-1.2" />
  </Gems24Icon>
);

export const AlertTriangleIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
    <path d="M12 9v4" />
    <path d="M12 17h.01" />
  </Gems24Icon>
);

export const CopyIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <rect x="9" y="9" width="13" height="13" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </Gems24Icon>
);

export const LinkIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
  </Gems24Icon>
);

export const QrCodeIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <rect x="3" y="3" width="7" height="7" />
    <rect x="14" y="3" width="7" height="7" />
    <rect x="14" y="14" width="7" height="7" />
    <path d="M3 14h7v7H3z" />
  </Gems24Icon>
);

export const ActivityIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
  </Gems24Icon>
);

export const MinusIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="M5 12h14" />
  </Gems24Icon>
);

export const CircleIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <circle cx="12" cy="12" r="10" />
  </Gems24Icon>
);

export const LifeBuoyIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="12" r="4" />
    <path d="M4.93 4.93l1.41 1.41" />
    <path d="M17.66 17.66l1.41 1.41" />
    <path d="M4.93 19.07l1.41-1.41" />
    <path d="M17.66 6.34l1.41-1.41" />
  </Gems24Icon>
);

export const RotateCcwIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
  </Gems24Icon>
);

export const BoxIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
    <line x1="12" y1="22.08" x2="12" y2="12" />
  </Gems24Icon>
);

export const FocusIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <circle cx="12" cy="12" r="3" />
    <path d="M3 12h2" />
    <path d="M19 12h2" />
    <path d="M12 3v2" />
    <path d="M12 19v2" />
  </Gems24Icon>
);

export const ImagesIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <circle cx="9" cy="9" r="2" />
    <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
  </Gems24Icon>
);

export const InfoIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 16v-4" />
    <path d="M12 8h.01" />
  </Gems24Icon>
);

export const SunIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2" />
    <path d="M12 20v2" />
    <path d="m4.93 4.93 1.41 1.41" />
    <path d="m17.66 17.66 1.41 1.41" />
    <path d="M2 12h2" />
    <path d="M20 12h2" />
    <path d="m6.34 17.66-1.41 1.41" />
    <path d="m19.07 4.93-1.41 1.41" />
  </Gems24Icon>
);

export const CircleCheckIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <circle cx="12" cy="12" r="10" />
    <path d="m9 12 2 2 4-4" />
  </Gems24Icon>
);

export const MoonIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
  </Gems24Icon>
);

// Social media icons
export const InstagramIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <rect x="2" y="2" width="20" height="20" rx="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </Gems24Icon>
);

export const YoutubeIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17z" />
    <polygon points="10 15 15 12 10 9 10 15" />
  </Gems24Icon>
);

export const ShieldQuestionIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
    <path d="M12 17h.01" />
  </Gems24Icon>
);

export const CircleDotIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="12" r="3" />
  </Gems24Icon>
);

export const Settings2Icon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1Z" />
  </Gems24Icon>
);

export const ChevronsUpDownIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="m7 15 5 5 5-5" />
    <path d="m7 9 5-5 5 5" />
  </Gems24Icon>
);

export const MessageSquareCheckIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2Z" />
    <path d="M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1" />
  </Gems24Icon>
);

export const CloudOffIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <path d="M22 10.5V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12" />
    <path d="m22 16-2.5-2.5-3 3-2.5-2.5-4 4" />
    <path d="M13 7H7" />
    <path d="M17 11H7" />
    <line x1="2" y1="2" x2="22" y2="22" />
  </Gems24Icon>
);

export const SlidersHorizontalIcon = ({ className = "", size = 24 }) => (
  <Gems24Icon className={className} size={size}>
    <line x1="21" y1="4" x2="14" y2="4" />
    <line x1="10" y1="4" x2="3" y2="4" />
    <line x1="21" y1="12" x2="12" y2="12" />
    <line x1="8" y1="12" x2="3" y2="12" />
    <line x1="21" y1="20" x2="16" y2="20" />
    <line x1="12" y1="20" x2="3" y2="20" />
    <line x1="14" y1="2" x2="14" y2="6" />
    <line x1="8" y1="10" x2="8" y2="14" />
    <line x1="16" y1="18" x2="16" y2="22" />
  </Gems24Icon>
);

export const StarIcon = ({ className = "", size = 24, filled = false }) => (
  <Gems24Icon className={className} size={size}>
    <polygon
      points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
      fill={filled ? "currentColor" : "none"}
      stroke={filled ? "none" : "currentColor"}
    />
  </Gems24Icon>
);
