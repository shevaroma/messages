import AvatarWithFallback from "@/components/avatar-with-fallback";
import React from "react";

const AvatarListItem = ({
  displayName,
  email,
  photoURL,
  onClick,
  disabled = false,
}: {
  displayName: string;
  email: string;
  photoURL: string;
  onClick: () => void;
  disabled?: boolean;
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className="flex gap-3 text-sm h-14 text-left items-center px-2 hover:bg-accent rounded-md w-full transition-colors disabled:opacity-50"
  >
    <AvatarWithFallback displayName={displayName} photoURL={photoURL} />
    <div>
      <span className="font-semibold block">{displayName}</span>
      <span className="block text-xs text-muted-foreground">{email}</span>
    </div>
  </button>
);

export default AvatarListItem;
