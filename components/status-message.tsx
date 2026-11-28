import { ReactNode } from "react";
import { cn } from "@/lib/utils";

const StatusMessage = ({
  icon,
  children,
  className = undefined,
}: {
  icon: ReactNode;
  children: ReactNode;
  className?: string;
}) => (
  <div
    role="status"
    className={cn(
      "flex flex-grow flex-col gap-2 w-full items-center justify-center text-sm text-muted-foreground",
      className,
    )}
  >
    {icon}
    {children}
  </div>
);

export default StatusMessage;
