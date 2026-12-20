import React from "react";
import { HomeIcon, GemstonesIcon, MessagesIcon, ProfileIcon, PlusIcon } from "@/components/icons/Gems24Icons";

/** Custom Gems24 navigation icons with active/inactive states */

export const NavIcons = {
  Home: {
    Inactive: ({ className = "" }) => <HomeIcon className={className} size={24} active={false} />,
    Active: ({ className = "" }) => <HomeIcon className={className} size={24} active={true} />,
  },

  Gemstones: {
    Inactive: ({ className = "" }) => <GemstonesIcon className={className} size={24} active={false} />,
    Active: ({ className = "" }) => <GemstonesIcon className={className} size={24} active={true} />,
  },

  Chats: {
    Inactive: ({ className = "" }) => <MessagesIcon className={className} size={24} active={false} />,
    Active: ({ className = "" }) => <MessagesIcon className={className} size={24} active={true} />,
  },

  Profile: {
    Inactive: ({ className = "" }) => <ProfileIcon className={className} size={24} active={false} />,
    Active: ({ className = "" }) => <ProfileIcon className={className} size={24} active={true} />,
  },
};

/** Add button icon */
export const AddIcon = {
  Inactive: ({ className = "" }) => <PlusIcon className={className} size={24} />,
  Active: ({ className = "" }) => <PlusIcon className={className} size={24} />,
};