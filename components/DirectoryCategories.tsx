"use client";

import {Artwork} from "./Gateway";
import { ChevronRight, BookOpenText, Coins, Cpu, Globe2, GraduationCap, HeartPulse, LayoutGrid } from "lucide-react";
import type { AppEntry, Locale } from "@/types/app";
import { directoryCategories, type DirectorySelection } from "@/lib/directory-categories";

import { directoryMeta } from "@/lib/directory";

const icons = { language: BookOpenText, lab: Cpu, school: GraduationCap, finance: Coins, health: HeartPulse, community: Globe2 };

export function DirectoryCategories({ apps, locale, onSelect, mascot }: {
  mascot?: React.ReactNode;
  apps: AppEntry[];
  locale: Locale;
  selected: DirectorySelection;
  onSelect: (category: DirectorySelection) => void;
}) {
  const countLabel = (count: number) => `${count} ${locale === "km" ? "កម្មវិធី" : count === 1 ? "app" : "apps"}`;
  return <div className="category-browser" id="app-categories">
    <div className="category-browser-heading">
      <div><h2 id="category-browser-title" tabIndex={-1}>{locale === "en" ? "Browse categories" : "រកមើលតាមប្រភេទ"}</h2></div>
      {mascot}
      <button type="button" className="category-all" onClick={() => onSelect("all")}>
        <LayoutGrid size={19} aria-hidden="true" />{locale === "en" ? "All apps" : "កម្មវិធីទាំងអស់"}<span>{apps.length}</span>
      </button>
    </div>
    <div className="category-grid" role="group" aria-labelledby="category-browser-title">
      {directoryCategories.map(category => {
        const Icon = icons[category.icon];
        const count = apps.filter(app => directoryMeta(app).categories.includes(category.id)).length;
        return <button type="button" key={category.id} className="category-tile" onClick={() => onSelect(category.id)}>
          <Artwork name={category.id}/><span className="category-tile-top"><Icon size={23} aria-hidden="true" /><span className="category-total">{countLabel(count)}</span></span>
          <strong>{category.label[locale]}</strong><span className="gw-description">{category.description[locale]}</span><ChevronRight className="gw-arrow" aria-hidden/>
        </button>;
      })}
    </div>
  </div>;
}
