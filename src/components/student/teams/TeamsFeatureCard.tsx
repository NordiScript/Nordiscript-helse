import React from "react";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface TeamsFeatureCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  count?: number;
  countLabel?: string;
  gradient: string;
  iconColor: string;
  onClick?: () => void;
}

export function TeamsFeatureCard({
  icon: Icon,
  title,
  description,
  count,
  countLabel,
  gradient,
  iconColor,
  onClick,
}: TeamsFeatureCardProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "relative group w-full text-left rounded-xl p-5 transition-all duration-300",
        "border border-border/50 bg-card/50 backdrop-blur-sm",
        "hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-0.5",
        "focus:outline-none focus:ring-2 focus:ring-primary/20"
      )}
    >
      {/* Gradient accent */}
      <div
        className={cn(
          "absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300",
          gradient
        )}
        style={{ zIndex: 0 }}
      />

      <div className="relative z-10">
        {/* Icon */}
        <div
          className={cn(
            "inline-flex items-center justify-center w-11 h-11 rounded-lg mb-3",
            "bg-gradient-to-br shadow-sm",
            gradient
          )}
        >
          <Icon className={cn("h-5 w-5", iconColor)} />
        </div>

        {/* Title & Description */}
        <h3 className="font-semibold text-foreground mb-1">{title}</h3>
        <p className="text-sm text-muted-foreground line-clamp-2">{description}</p>

        {/* Count badge */}
        {typeof count === "number" && (
          <div className="mt-3 flex items-center gap-2">
            <span className="text-2xl font-bold text-foreground">{count}</span>
            {countLabel && (
              <span className="text-xs text-muted-foreground">{countLabel}</span>
            )}
          </div>
        )}
      </div>
    </button>
  );
}
