import React from "react";
import { Badge } from "@/components/ui/badge";
import { getStatusBadgeMeta, getPriorityBadgeMeta } from "@/utils/constants";
import { useLanguage } from "@/context/LanguageContext";

interface StatusBadgeProps {
  status: string;
  isLightOnly?: boolean;
}

export function StatusBadge({ status, isLightOnly = false }: StatusBadgeProps) {
  const languageContext = useLanguage();
  const t = languageContext?.t || ((en: string, _hi: string) => en);
  const meta = getStatusBadgeMeta(status);
  return (
    <Badge
      variant="outline"
      className={`${isLightOnly ? "light-only " : ""}text-xs font-medium text-nowrap ${meta.badgeClass}`}
    >
      {t("Status", "स्थिति")}: {t(meta.badgeLabel, meta.badgeLabelHindi || meta.badgeLabel)}
    </Badge>
  );
}

interface PriorityBadgeProps {
  priority: string;
}

export function PriorityBadge({ priority }: PriorityBadgeProps) {
  const languageContext = useLanguage();
  const t = languageContext?.t || ((en: string, _hi: string) => en);
  const meta = getPriorityBadgeMeta(priority);
  return (
    <Badge
      variant="outline"
      className={`text-xs font-medium text-nowrap ${meta.badgeClass}`}
    >
      {t("Priority", "प्राथमिकता")}: {t(meta.badgeLabel, meta.badgeLabelHindi || meta.badgeLabel)}
    </Badge>
  );
}

export const getTypeBadgeClass = (type: string) => {
  const norm = (type || "").toUpperCase();
  if (norm === "COMPLAINT") {
    return "bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/30";
  }
  if (norm === "QUERY") {
    return "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/30";
  }
  return "bg-slate-500/10 text-slate-700 dark:text-slate-400 border-slate-500/30";
};

export const getSourceBadgeClass = (source: string) => {
  const norm = (source || "").toUpperCase();
  if (norm === "HELPLINE") {
    return "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/30";
  }
  if (norm === "CALL") {
    return "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30";
  }
  if (norm === "LANDLINE") {
    return "bg-teal-500/10 text-teal-700 dark:text-teal-400 border-teal-500/30";
  }
  if (norm === "OFFICE" || norm === "IN_PERSON") {
    return "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/30";
  }
  if (norm === "WEB" || norm === "WEBSITE") {
    return "bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/30";
  }
  if (norm === "MOBILE_APP" || norm === "APP") {
    return "bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-500/30";
  }
  return "bg-slate-500/10 text-slate-700 dark:text-slate-400 border-slate-500/30";
};

export function TypeBadge({
  type,
  className = "",
}: {
  type: string;
  className?: string;
}) {
  return (
    <Badge
      variant="outline"
      className={`text-[10px] font-medium tracking-wide text-nowrap ${getTypeBadgeClass(
        type,
      )} ${className}`}
    >
      {type}
    </Badge>
  );
}

export function SourceBadge({
  source,
  className = "",
}: {
  source: string;
  className?: string;
}) {
  return (
    <Badge
      variant="outline"
      className={`text-[10px] font-medium tracking-wide text-nowrap ${getSourceBadgeClass(
        source,
      )} ${className}`}
    >
      Source: {source}
    </Badge>
  );
}