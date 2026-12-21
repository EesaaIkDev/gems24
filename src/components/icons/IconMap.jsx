import React from "react";
import * as Gems24Icons from "@/components/icons/Gems24Icons";
import { Settings as LucideSettings, Fingerprint as LucideFingerprint, Crown as LucideCrown, Gem as LucideGem } from "lucide-react";

/**
 * Compatibility layer for lucide-react icons.
 * Maps lucide icon names to Gems24 icon components.
 *
 * Usage: Replace `import { IconName } from "lucide-react"` with
 * `import { IconName } from "@/components/icons/IconMap"`
 */

const iconMap = {
  // Navigation & Core
  Home: Gems24Icons.HomeIcon,
  Gem: LucideGem, // Reverted to original lucide icon
  Gemstones: Gems24Icons.GemstonesIcon,
  Search: Gems24Icons.SearchIcon,
  Settings: LucideSettings, // Reverted to original lucide icon
  Plus: Gems24Icons.PlusIcon,
  ChevronLeft: Gems24Icons.ChevronLeftIcon,
  ChevronRight: Gems24Icons.ChevronRightIcon,
  ChevronDown: Gems24Icons.ChevronDownIcon,
  ChevronUp: Gems24Icons.ChevronUpIcon,
  ArrowLeft: Gems24Icons.ArrowLeftIcon,
  ArrowRight: Gems24Icons.ArrowRightIcon,
  Check: Gems24Icons.CheckIcon,
  X: Gems24Icons.XIcon,
  MoreHorizontal: Gems24Icons.MoreHorizontalIcon,
  Loader2: Gems24Icons.LoaderIcon,

  // Auth & Security
  Mail: Gems24Icons.MailIcon,
  Lock: Gems24Icons.LockIcon,
  Eye: Gems24Icons.EyeIcon,
  EyeOff: Gems24Icons.EyeOffIcon,
  UserPlus: Gems24Icons.UserPlusIcon,
  ShieldCheck: Gems24Icons.ShieldCheckIcon,
  ShieldAlert: Gems24Icons.ShieldAlertIcon,
  Fingerprint: LucideFingerprint, // Reverted to original lucide icon
  Smartphone: Gems24Icons.SmartphoneIcon,
  BadgeCheck: Gems24Icons.BadgeCheckIcon,
  LogOut: Gems24Icons.LogOutIcon,

  // Listings & Marketplace
  FileText: Gems24Icons.FileTextIcon,
  MapPin: Gems24Icons.MapPinIcon,
  Bookmark: Gems24Icons.BookmarkIcon,
  Trash2: Gems24Icons.TrashIcon,
  Pencil: Gems24Icons.PencilIcon,
  Share2: Gems24Icons.ShareIcon,
  Flag: Gems24Icons.FlagIcon,
  Camera: Gems24Icons.CameraIcon,
  ImagePlus: Gems24Icons.ImagePlusIcon,
  RefreshCw: Gems24Icons.RefreshIcon,
  ExternalLink: Gems24Icons.ExternalLinkIcon,
  List: Gems24Icons.ListIcon,
  Bold: Gems24Icons.BoldIcon,
  Italic: Gems24Icons.ItalicIcon,

  // Social & Networking
  User: Gems24Icons.UserIcon,
  Users: Gems24Icons.UsersIcon,
  MessageCircle: Gems24Icons.MessagesIcon,
  Send: Gems24Icons.SendIcon,
  CheckCheck: Gems24Icons.CheckCheckIcon,
  MessageSquare: Gems24Icons.MessageSquareIcon,
  Ban: Gems24Icons.BanIcon,
  Clock: Gems24Icons.ClockIcon,
  Building2: Gems24Icons.BuildingIcon,
  Briefcase: Gems24Icons.BriefcaseIcon,
  Globe: Gems24Icons.GlobeIcon,

  // Subscription & Business
  Crown: LucideCrown, // Reverted to original lucide icon
  Ticket: Gems24Icons.TicketIcon,
  CalendarClock: Gems24Icons.CalendarIcon,
  Settings2: Gems24Icons.Settings2Icon,
  TriangleAlert: Gems24Icons.TriangleAlertIcon,
  AlertTriangle: Gems24Icons.AlertTriangleIcon,

  // Other
  CheckCircle2: Gems24Icons.CheckCircleIcon,
  CheckCircle: Gems24Icons.CircleCheckIcon,
  AlertCircle: Gems24Icons.AlertCircleIcon,
  MailX: Gems24Icons.MailXIcon,
  MailCheck: Gems24Icons.MailCheckIcon,
  Copy: Gems24Icons.CopyIcon,
  Link2: Gems24Icons.LinkIcon,
  QrCode: Gems24Icons.QrCodeIcon,
  Activity: Gems24Icons.ActivityIcon,
  Minus: Gems24Icons.MinusIcon,
  Circle: Gems24Icons.CircleIcon,
  LifeBuoy: Gems24Icons.LifeBuoyIcon,
  RotateCcw: Gems24Icons.RotateCcwIcon,
  Box: Gems24Icons.BoxIcon,
  Focus: Gems24Icons.FocusIcon,
  Images: Gems24Icons.ImagesIcon,
  Info: Gems24Icons.InfoIcon,
  Sun: Gems24Icons.SunIcon,
  CircleCheck: Gems24Icons.CircleCheckIcon,
  Moon: Gems24Icons.MoonIcon,
  Instagram: Gems24Icons.InstagramIcon,
  Youtube: Gems24Icons.YoutubeIcon,
  ShieldQuestion: Gems24Icons.ShieldQuestionIcon,
  CircleDot: Gems24Icons.CircleDotIcon,
  ChevronsUpDown: Gems24Icons.ChevronsUpDownIcon,
  MessageSquareCheck: Gems24Icons.MessageSquareCheckIcon,
  CloudOff: Gems24Icons.CloudOffIcon,
  SlidersHorizontal: Gems24Icons.SlidersHorizontalIcon,
  Star: Gems24Icons.StarIcon,
};

// Create wrapper components that accept lucide-style props
export const createIconWrapper = (IconComponent) => {
  return ({ className = "", size = 24, strokeWidth, ...props }) => {
    // Lucide icons don't accept size prop - they use className for sizing
    if (IconComponent === LucideSettings || IconComponent === LucideFingerprint ||
        IconComponent === LucideCrown || IconComponent === LucideGem) {
      // Convert size number to Tailwind width/height classes
      const sizeMap = {
        14: 'w-3.5 h-3.5',
        16: 'w-4 h-4',
        18: 'w-[18px] h-[18px]',
        20: 'w-5 h-5',
        24: 'w-6 h-6',
        28: 'w-7 h-7',
        32: 'w-8 h-8',
        36: 'w-9 h-9',
        40: 'w-10 h-10',
      };
      const sizeClass = sizeMap[size] || 'w-6 h-6';
      // If className already has w/h classes, use those instead
      const hasSizeClass = /w-\[?\d+|w-\d/.test(className);
      const finalSizeClass = hasSizeClass ? '' : sizeClass;
      return <IconComponent className={`${className} ${finalSizeClass}`} strokeWidth={strokeWidth} {...props} />;
    }

    // Gems24 icons use size prop
    return <IconComponent className={className} size={size} {...props} />;
  };
};

// Export mapped icons with lucide-compatible API
export const {
  Home,
  Gem,
  Gemstones,
  Search,
  Settings,
  Plus,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  ArrowRight,
  Check,
  X,
  MoreHorizontal,
  Loader2,
  Mail,
  Lock,
  Eye,
  EyeOff,
  UserPlus,
  ShieldCheck,
  ShieldAlert,
  Fingerprint,
  Smartphone,
  BadgeCheck,
  LogOut,
  FileText,
  MapPin,
  Bookmark,
  Trash2,
  Pencil,
  Share2,
  Flag,
  Camera,
  ImagePlus,
  RefreshCw,
  ExternalLink,
  List,
  Bold,
  Italic,
  User,
  Users,
  MessageCircle,
  Send,
  CheckCheck,
  MessageSquare,
  Ban,
  Clock,
  Building2,
  Briefcase,
  Globe,
  Crown,
  Ticket,
  CalendarClock,
  Settings2,
  TriangleAlert,
  AlertTriangle,
  CheckCircle2,
  CheckCircle,
  AlertCircle,
  MailX,
  MailCheck,
  Copy,
  Link2,
  QrCode,
  Activity,
  Minus,
  Circle,
  LifeBuoy,
  RotateCcw,
  Box,
  Focus,
  Images,
  Info,
  Sun,
  CircleCheck,
  Moon,
  Instagram,
  Youtube,
  ShieldQuestion,
  CircleDot,
  ChevronsUpDown,
  MessageSquareCheck,
  CloudOff,
  SlidersHorizontal,
  Star,
} = Object.fromEntries(
  Object.entries(iconMap).map(([key, Component]) => [key, createIconWrapper(Component)])
);
