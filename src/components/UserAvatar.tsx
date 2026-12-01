"use client";

import React, { useState } from "react";

interface UserAvatarProps {
  src: string | null | undefined;
  login: string;
  className?: string;
  style?: React.CSSProperties;
}

export function UserAvatar({
  src,
  login,
  className = "w-10 h-10 rounded-full",
  style,
}: UserAvatarProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    const initials = login.slice(0, 2).toUpperCase();
    return (
      <div
        className={`${className} flex items-center justify-center bg-[#00babc]/20 text-[#00babc] font-mono font-bold select-none`}
        style={style}
        aria-label={login}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={login}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} object-cover bg-slate-800`}
      style={style}
    />
  );
}
