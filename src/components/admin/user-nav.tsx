"use client";

import Image from "next/image";
import { User } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LogoutButton } from "@/components/auth/logout-button";

interface UserNavProps {
  userName: string;
  userRole: string;
  userEmail?: string | null;
  userAvatar?: string | null;
}

export function UserNav({ userName, userRole, userEmail, userAvatar }: UserNavProps) {
  return (
    <div className="flex items-center gap-3 pl-4 border-l border-border/50">
      <div className="text-right hidden sm:block">
        <p className="text-sm font-bold leading-none text-foreground">{userName}</p>
        <p className="text-[10px] text-muted-foreground font-mono mt-1 uppercase tracking-wider">
          {userRole}
        </p>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-primary transition-opacity hover:opacity-80 flex items-center justify-center w-9 h-9 bg-secondary/50 border border-border/50 overflow-hidden cursor-pointer"
          >
            {userAvatar ? (
              <Image
                src={userAvatar}
                alt={userName}
                width={36}
                height={36}
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="w-5 h-5 text-muted-foreground" />
            )}
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56 mt-2 border-border/50">
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-medium leading-none">{userName}</p>
              {userEmail && (
                <p className="text-xs leading-none text-muted-foreground">{userEmail}</p>
              )}
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator className="bg-border/50" />
          <DropdownMenuItem className="cursor-pointer">Perfil</DropdownMenuItem>
          <DropdownMenuItem className="cursor-pointer">Ajustes</DropdownMenuItem>
          <DropdownMenuSeparator className="bg-border/50" />
          <LogoutButton />
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
