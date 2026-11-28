import React from "react";
import { MapPin, X } from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";

export interface FilterChip {
  id: string;
  label: string; // e.g. "Scheme Type: Central"
  onRemove: () => void;
}

export interface MobileAppliedFiltersScopeProps {
  currentScopeTitle?: string; // e.g. "Booth #107 (Thrissur North, Thrissur)"
  currentScopeSubLabel?: string;
  onResetScope?: () => void;
  appliedFilters?: FilterChip[];
  onResetAllFilters?: () => void;
  maxVisibleChips?: number;
}

export function MobileAppliedFiltersScope({
  currentScopeTitle = "All Kerala • State Level",
  currentScopeSubLabel,
  onResetScope,
  appliedFilters = [],
  onResetAllFilters,
  maxVisibleChips = 6,
}: MobileAppliedFiltersScopeProps) {
  const { lang } = useLang();

  const isScopeFiltered =
    !!onResetScope &&
    currentScopeTitle !== "All Kerala • State Level" &&
    currentScopeTitle !== "എല്ലാ കേരളവും • സംസ്ഥാന തലം";

  const hasAppliedFilters = appliedFilters.length > 0;

  if (!isScopeFiltered && !hasAppliedFilters) {
    return null; // Render nothing if state level and no filters applied
  }

  const visibleChips = appliedFilters.slice(0, maxVisibleChips);
  const overflowCount = appliedFilters.length - maxVisibleChips;

  return (
    <div className="flex min-w-0 items-center border-b border-slate-200/70 bg-[#FAF7F2]/90 dark:border-slate-800 dark:bg-slate-900/80 shrink-0 animate-in fade-in duration-200">
      <div className="flex-1 min-w-0 flex items-center gap-1.5 overflow-x-auto px-2.5 py-1.5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden whitespace-nowrap text-[10.5px]">
        {/* Scope Chip if Geography Scope is filtered */}
        {isScopeFiltered && (
          <div className="inline-flex shrink-0 items-center gap-1 rounded-full border border-orange-200/90 bg-orange-50 px-2.5 py-0.5 font-semibold text-orange-800 dark:border-orange-800/60 dark:bg-orange-950/40 dark:text-orange-300 shadow-2xs">
            <MapPin className="h-2.5 w-2.5 text-orange-500 shrink-0" />
            <span className="whitespace-nowrap">{currentScopeTitle}</span>
            <button
              type="button"
              onClick={onResetScope}
              className="ml-0.5 -mr-0.5 rounded-full p-0.5 text-orange-600 hover:text-orange-800 dark:text-orange-300 transition-colors cursor-pointer"
              title="Reset Scope"
            >
              <X className="h-2.5 w-2.5 stroke-[2.5]" />
            </button>
          </div>
        )}

        {/* Other Applied Filter Chips */}
        {visibleChips.map((chip) => (
          <div
            key={chip.id}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 shadow-2xs"
          >
            <span className="whitespace-nowrap">{chip.label}</span>
            <button
              type="button"
              onClick={chip.onRemove}
              className="ml-0.5 -mr-0.5 rounded-full p-0.5 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white transition-colors cursor-pointer"
              title="Remove filter"
            >
              <X className="h-2.5 w-2.5 stroke-[2.5]" />
            </button>
          </div>
        ))}

        {/* Overflow Chip if many filters */}
        {overflowCount > 0 && (
          <div className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 font-semibold text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-300 shadow-2xs">
            <span className="whitespace-nowrap">+{overflowCount} more</span>
            {onResetAllFilters && (
              <button
                type="button"
                onClick={onResetAllFilters}
                className="ml-0.5 -mr-0.5 rounded-full p-0.5 text-amber-600 hover:text-amber-900 dark:hover:text-amber-100 cursor-pointer"
              >
                <X className="h-2.5 w-2.5 stroke-[2.5]" />
              </button>
            )}
          </div>
        )}
      </div>

      {onResetAllFilters && (
        <>
          <div className="h-4 w-px bg-slate-200/80 dark:bg-slate-700 shrink-0" />
          <div className="shrink-0 px-2.5 py-1.5 flex items-center">
            <button
              type="button"
              onClick={onResetAllFilters}
              className="text-[10.5px] font-bold text-orange-600 hover:text-orange-700 dark:text-orange-400 hover:underline transition-colors cursor-pointer whitespace-nowrap"
            >
              {lang === "ml" ? "എല്ലാം ഒഴിവാക്കുക" : "Clear All"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
