"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { DecorativeImage as Image } from "@/components/shared/DecorativeImage";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Baby, BookOpenText, Check, ClipboardCheck, Coins, Cpu, Globe2, GraduationCap, HeartPulse, Languages, Search, SlidersHorizontal, Sparkles, TriangleAlert, WifiOff, X, Zap, type LucideIcon } from "lucide-react";
import { toolGroups, toolGroupId } from "@/lib/tool-groups";
import { apps, gradeLabels } from "@/data/apps";
import { DirectoryCategories } from "@/components/DirectoryCategories";
import { directoryCategoryFor, directoryLabel, type DirectorySelection } from "@/lib/directory-categories";
import { crewConcepts, pathways } from "@/data/engagement";
import { searchCrewConcepts, searchSkillPathways } from "@/utils/search";
import { AppCategory, type AppEntry, type FilterKey, type GradeLevel, type Locale } from "@/types/app";
import { MascotBot } from "@/components/MascotBot";
import { CambodiaTomorrowBanner } from "@/components/CambodiaTomorrowBanner";
import { BottomFloatingSearch } from "@/components/BottomFloatingSearch";
import { DynamicSearchPrompt, useRotatingSearchPrompt, useSearchDismissal } from "@/components/DynamicSearchBar";
import type { SearchPrompt } from "@/data/searchPrompts";
import { PowerSkillsDashboard } from "@/components/PowerSkillsDashboard";
import { KhmerHistoryGuideCard } from "@/components/KhmerHistoryGuideCard";
import { CrewDirectory } from "@/components/CrewDirectory";
import { DonationNotice } from "@/components/DonationNotice";
import { FuturePerspectiveBanner } from "@/components/FuturePerspectiveBanner";
import { DengueHealthNotice } from "@/components/DengueHealthNotice";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import { AngkorWatIcon } from "@/components/AngkorWatIcon";
import { BackToTopButton } from "@/components/BackToTopButton";
import { rainbowAccents, themePresets, type AccentId, type ThemeId } from "@/data/themes";
import { useCyberProgress } from "@/hooks/useCyberProgress";
import { isKhmerOneAlias } from "@/lib/khmerUtils";
import { searchSite, searchSiteApps, siteSearchDocuments } from "@/data/siteSearch";
import { SearchResults, SearchResourceStatus, usePublishedSearch } from "@/components/SiteSearch";

function readSetting(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

const icons: Record<AppEntry["icon"], LucideIcon> = {
  school: GraduationCap, anatomy: HeartPulse, finance: Coins, language: Languages,
  exam: ClipboardCheck, baby: Baby, world: Globe2, peace: BookOpenText, speed: Zap, cancer: HeartPulse, lab: Cpu, enterprise: Sparkles,
};

const filters: { key: FilterKey; label: Record<Locale, string> }[] = [
  { key: "all", label: { en: "All", km: "ទាំងអស់" } },
  { key: AppCategory.Stem, label: { en: "STEM", km: "ស្ទែម" } },
  { key: AppCategory.Health, label: { en: "Health", km: "សុខភាព" } },
  { key: AppCategory.Languages, label: { en: "Languages", km: "ភាសា" } },
  { key: AppCategory.Finance, label: { en: "Financial literacy", km: "ហិរញ្ញវត្ថុ" } },
  { key: AppCategory.Simulations, label: { en: "Simulations", km: "ការក្លែងធ្វើ" } },
  { key: AppCategory.SocialStudies, label: { en: "History & society", km: "ប្រវត្តិសាស្ត្រ និងសង្គម" } },
  { key: AppCategory.Utilities, label: { en: "Utilities", km: "ឧបករណ៍សិក្សា" } },
  { key: AppCategory.WomenEnterprise, label: { en: "Women & enterprise", km: "ស្ត្រី និងសហគ្រិនភាព" } },
];

const copy = {
  en: {
    eyebrow: "FREE LEARNING. CAMBODIAN POSSIBILITIES.",
    title: "Khmer One educational and ministry tools for Cambodia",
    intro: "Use Educational Tools to practise a subject or prepare a lesson. Open Ministry Tools to find Cambodian services, compare costs or plan a community project. Explore both in Khmer and English.",
    mission: "About the Mission",
    missionBody: "Our mission is to make practical education easier to access across Cambodia. Khmer One brings specialized learning apps together in one place, so students and educators can discover a subject, practice a skill, and build something useful for their community.",
    missionOffline: "Look for the Offline ready badge in the directory to find tools that support learning without a connection.",
    search: "Search apps, words, stories or lessons", searchLabel: "Search Khmer One content",
    clear: "Clear search", grade: "Any grade level", browse: "Explore the network",
    apps: "apps", app: "app", all: "Tool directory",
    empty: "No apps match your search.", reset: "Clear filters",
    offline: "Offline ready", launch: "Open app", pending: "Link pending",
    linkInfo: "A public link has not been added yet.",
    network: "Learning tools. One starting point.",
    healthNotice: "Health notice",
    matchingPaths: "Matching skill paths", matchingCrews: "Matching crews",
    noAppMatches: "No app cards match this search. Explore the related results above.",
    museumConcept: "Museum of Obsolete Systems · concept artwork", fullArtwork: "View full image",
    museumAlt: "Fictional KHMER ONE Museum of Obsolete Systems webpage with a futuristic atrium, clocks, periodic table, graph and engine exhibits",
    tomorrowConcept: "Cambodia Tomorrow (2061) · concept poster",
    tomorrowAlt: "Cambodia Tomorrow poster: four Cambodian student engineers overlooking a green futuristic Phnom Penh; directed and produced by Jared Wright",
    footer: "Learning should be easy to find, wherever you are.",
    themeDark: "Switch to dark mode", themeLight: "Switch to light mode", language: "Switch language",
  },
  km: {
    eyebrow: "ការសិក្សាឥតគិតថ្លៃ។ ឱកាសសម្រាប់កម្ពុជា។",
    title: "ខ្មែរ វ័ន · ឧបករណ៍អប់រំ និងឧបករណ៍តាមក្រសួងសម្រាប់កម្ពុជា",
    intro: "ប្រើឧបករណ៍អប់រំដើម្បីអនុវត្តមុខវិជ្ជា ឬត្រៀមមេរៀន។ បើកឧបករណ៍តាមក្រសួងដើម្បីស្វែងរកសេវានៅកម្ពុជា ប្រៀបធៀបចំណាយ ឬរៀបចំគម្រោងសហគមន៍។ អ្នកអាចប្រើផ្នែកទាំងពីរជាភាសាខ្មែរ និងអង់គ្លេស។",
    mission: "អំពីបេសកកម្ម",
    missionBody: "បេសកកម្មរបស់យើងគឺធ្វើឱ្យការអប់រំជាក់ស្ដែងកាន់តែងាយស្រួលទទួលបាននៅទូទាំងកម្ពុជា។ ខ្មែរវ័ន ប្រមូលផ្ដុំកម្មវិធីសិក្សាជំនាញនៅកន្លែងតែមួយ ដើម្បីឱ្យសិស្ស និងគ្រូបង្រៀនអាចស្វែងយល់មុខវិជ្ជា អនុវត្តជំនាញ និងបង្កើតអ្វីដែលមានប្រយោជន៍សម្រាប់សហគមន៍។",
    missionOffline: "សូមរកមើលស្លាក «អាចប្រើក្រៅបណ្ដាញ» ក្នុងបញ្ជីកម្មវិធី ដើម្បីស្វែងរកឧបករណ៍ដែលគាំទ្រការសិក្សាដោយគ្មានអ៊ីនធឺណិត។",
    search: "ស្វែងរកកម្មវិធី ប្រធានបទ ឬកម្រិតថ្នាក់", searchLabel: "ស្វែងរកកម្មវិធីសិក្សា",
    clear: "លុបពាក្យស្វែងរក", grade: "គ្រប់កម្រិតថ្នាក់", browse: "ស្វែងយល់ពីបណ្ដាញ",
    apps: "កម្មវិធី", app: "កម្មវិធី", all: "បញ្ជីឧបករណ៍",
    empty: "រកមិនឃើញកម្មវិធីដែលត្រូវនឹងការស្វែងរកទេ។", reset: "លុបតម្រង",
    offline: "អាចប្រើក្រៅបណ្ដាញ", launch: "បើកកម្មវិធី", pending: "រង់ចាំតំណ",
    linkInfo: "មិនទាន់មានតំណសាធារណៈទេ។",
    network: "ឧបករណ៍សិក្សា។ ចាប់ផ្ដើមពីទីនេះ។",
    healthNotice: "សេចក្ដីជូនដំណឹងអំពីសុខភាព",
    matchingPaths: "ជំនាញដែលត្រូវនឹងការស្វែងរក", matchingCrews: "ក្រុមដែលត្រូវនឹងការស្វែងរក",
    noAppMatches: "គ្មានកម្មវិធីដែលត្រូវនឹងការស្វែងរកទេ។ សូមមើលលទ្ធផលពាក់ព័ន្ធខាងលើ។",
    museumConcept: "សារមន្ទីរប្រព័ន្ធហួសសម័យ · រូបភាពគំនិត", fullArtwork: "មើលរូបភាពពេញ",
    museumAlt: "រូបភាពគេហទំព័រ KHMER ONE សារមន្ទីរប្រព័ន្ធហួសសម័យ មានសាលអនាគត នាឡិកា តារាងធាតុ ក្រាប និងម៉ាស៊ីន",
    tomorrowConcept: "កម្ពុជាថ្ងៃស្អែក (២០៦១) · ផ្ទាំងរូបភាពគំនិត",
    tomorrowAlt: "ផ្ទាំងរូបភាពកម្ពុជាថ្ងៃស្អែក៖ សិស្សវិស្វករកម្ពុជាបួននាក់មើលភ្នំពេញបៃតងអនាគត។ ដឹកនាំ និងផលិតដោយ Jared Wright",
    footer: "ការសិក្សាគួរតែងាយស្រួលស្វែងរក ទោះអ្នកនៅទីណាក៏ដោយ។",
    themeDark: "ប្ដូរទៅផ្ទៃងងឹត", themeLight: "ប្ដូរទៅផ្ទៃភ្លឺ", language: "ប្ដូរភាសា",
  },
};

const heroBadges = [
  { symbol: "🇰🇭", en: "Bilingual (Khmer / English)", km: "ពីរភាសា (ខ្មែរ / អង់គ្លេស)" },
  { symbol: "⚡", en: "Offline-Ready Tools", km: "ឧបករណ៍អាចប្រើក្រៅបណ្ដាញ" },
  { symbol: "🔬", en: "STEM & Computer Engineering", km: "ស្ទែម និងវិស្វកម្មកុំព្យូទ័រ" },
  { symbol: "🏥", en: "Community Health & Literacy", km: "សុខភាព និងចំណេះដឹងសហគមន៍" },
  { symbol: "💡", en: "Women's Enterprise", km: "សហគ្រិនភាពស្ត្រី" },
];

function matchesFilter(app: AppEntry, filter: FilterKey) {
  return filter === "all" || app.category === filter ||
    (filter === AppCategory.Simulations && app.category === AppCategory.SocialStudies);
}

export default function Home() {
  const router = useRouter();
  const [locale, setLocale] = useState<Locale>("en");
  const [theme, setTheme] = useState<ThemeId>("cyberpunk");
  const [accent, setAccent] = useState<AccentId>("default");
  const [settingsReady, setSettingsReady] = useState(false);
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [searchFocused, setSearchFocused] = useState(false);
  const { searchOpen, openSearch, closeSearch, dismissSearch } = useSearchDismissal(query, setQuery, setSearchFocused);
  const [filter, setFilter] = useState<FilterKey>("all");
  const [category, setCategory] = useState<DirectorySelection>("all");
  const [grade, setGrade] = useState<GradeLevel | "all">("all");
  const [promoDismissed, setPromoDismissed] = useState(false);
  const [bottomPosterInView, setBottomPosterInView] = useState(false);
  const [nearPageEnd, setNearPageEnd] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const bottomPosterRef = useRef<HTMLElement>(null);
  const cyber = useCyberProgress();
  const promoVisible = !promoDismissed && !bottomPosterInView && !nearPageEnd;
  const { prompt, fading } = useRotatingSearchPrompt(query, searchFocused);

  useEffect(() => {
    const savedLocale = readSetting("khmerone-locale");
    const savedTheme = readSetting("khmerone-theme-v3") ?? readSetting("khmerone-theme-v2");
    const savedAccent = readSetting("khmerone-accent-v2") ?? readSetting("khmerone-accent-v1");
    const frame = requestAnimationFrame(() => {
      if (savedLocale === "km" || savedLocale === "en") setLocale(savedLocale);
      if (savedTheme === "dark") setTheme("cyberpunk");
      else if (themePresets.some((item) => item.id === savedTheme)) setTheme(savedTheme as ThemeId);
      if (savedAccent === "cyan") setAccent("blue");
      else if (savedAccent === "pink") setAccent("violet");
      else if (rainbowAccents.some((item) => item.id === savedAccent)) setAccent(savedAccent as AccentId);
      setSettingsReady(true);
    });
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setPromoDismissed(true), 5000);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.accent = accent;
    if (settingsReady) {
      try {
        localStorage.setItem("khmerone-locale", locale);
        localStorage.setItem("khmerone-theme-v3", theme);
        localStorage.setItem("khmerone-accent-v2", accent);
      } catch {
        // Keep settings usable for the current session when storage is unavailable.
      }
    }
  }, [locale, theme, accent, settingsReady]);

  useEffect(() => {
    const poster = bottomPosterRef.current;
    if (!poster || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => setBottomPosterInView(entry.isIntersecting), {
      rootMargin: "0px 0px -12% 0px", threshold: 0.05,
    });
    observer.observe(poster);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const updateNearPageEnd = () => {
      const remaining = document.documentElement.scrollHeight - window.scrollY - window.innerHeight;
      setNearPageEnd(remaining < Math.max(700, window.innerHeight * .8));
    };
    window.addEventListener("scroll", updateNearPageEnd, { passive: true });
    window.addEventListener("resize", updateNearPageEnd);
    updateNearPageEnd();
    return () => {
      window.removeEventListener("scroll", updateNearPageEnd);
      window.removeEventListener("resize", updateNearPageEnd);
    };
  }, []);

  const t = copy[locale];
  const publishedSearch = usePublishedSearch(Boolean(query.trim()));
  const indexedMatches = useMemo(() => searchSite(deferredQuery, [...siteSearchDocuments, ...publishedSearch.documents]), [deferredQuery, publishedSearch.documents]);
  const contentMatches = useMemo(() => indexedMatches
    .filter(item => !['app', 'pathway', 'crew'].includes(item.kind))
    .filter(item => category === 'all' || apps.some(app => directoryCategoryFor(app) === category && app.url && (item.href === app.url || item.href.startsWith(app.url + '?') || item.href.startsWith(app.url + '#') || item.href.startsWith(app.url + '/'))))
    .filter(item => (filter === 'all' || !item.category || item.category === filter || (filter === AppCategory.Simulations && item.category === AppCategory.SocialStudies)) && (grade === 'all' || !item.grades || item.grades.includes(grade))), [indexedMatches, filter, grade, category]);
  const results = useMemo(() => {
    return searchSiteApps(deferredQuery, apps, indexedMatches).filter((app) =>
      (category === "all" || directoryCategoryFor(app) === category) && matchesFilter(app, filter) && (grade === "all" || app.grades.includes(grade)));
  }, [deferredQuery, indexedMatches, filter, grade, category]);
  const pathwayMatches = useMemo(() => query.trim() ? searchSkillPathways(pathways, query) : [], [query]);
  const crewMatches = useMemo(() => query.trim() ? searchCrewConcepts(crewConcepts, query) : [], [query]);
  const showRelatedSearch = searchOpen && (pathwayMatches.length > 0 || crewMatches.length > 0);

  const reset = () => { setQuery(""); setFilter("all"); setGrade("all"); setCategory("all"); };
  const selectCategory = (nextCategory: DirectorySelection) => {
    reset();
    setCategory(nextCategory);
    closeSearch();
    requestAnimationFrame(() => {
      const heading = document.getElementById("directory-title");
      heading?.focus({ preventScroll: true });
      heading?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    });
  };
  const openBrandHome = () => {
    reset();
    router.push("/");
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const selectSearchPrompt = (selected: SearchPrompt) => {
    openSearch();
    setQuery(selected.query);
    setCategory("all");
    setFilter("all");
    setGrade("all");
    document.getElementById("directory")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return <div className={`site-shell has-floating-search ${locale === "km" ? "khmer" : "english"} ${promoVisible ? "promo-active" : ""}`}>
    <header className="main-header wrap">
      <Link className="brand" href="/" aria-label="KhmerOne home"><AngkorWatIcon /><span className="brand-lockup"><span className="brand-title">Khmer<span className="brand-accent">One</span><small>.com</small></span><span className="brand-khmer" lang="km">ខ្មែរ វ័ន</span></span></Link>
      <div className="header-actions">
        <div id="background-audio-controls" className="audio-header-slot" />
        <ThemeSwitcher locale={locale} theme={theme} accent={accent} onAccentChange={setAccent} onThemeChange={setTheme} />
        <button className="language-button" aria-label={t.language} onClick={() => setLocale(locale === "en" ? "km" : "en")}><Languages size={17} aria-hidden="true" /><span className="language-label-full">{locale === "en" ? "ភាសាខ្មែរ" : "English"}</span><span className="language-label-short">{locale === "en" ? "ខ្មែរ" : "EN"}</span></button>
      </div>
    </header>

    <main>
      <section className="hero wrap" aria-labelledby="hero-title">
        <div className="hero-panel">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-line" aria-hidden="true" />{t.eyebrow}</div>
            <h1 id="hero-title">{t.title}</h1>
            <p>{t.intro}</p>
            <ul className="hero-badges">{heroBadges.map((badge) => <li key={badge.en}><span aria-hidden="true">{badge.symbol}</span><span>{badge[locale]}</span></li>)}</ul>
            <div className="hero-actions">
              <a className="hero-primary" href="#educational-tools" onClick={reset}>{toolGroups[0].title[locale]}<ArrowUpRight size={18} aria-hidden="true" /></a>
              <a className="hero-secondary" href="#ministry-tools" onClick={reset}>{toolGroups[1].title[locale]}</a>
              <a className="hero-secondary" href="#mission">{t.mission}</a>
            </div>
          </div>
        </div>
      </section>

      <section id="directory" className="directory wrap" aria-labelledby="directory-title">
        <span id="apps" className="section-anchor" aria-hidden="true" />
        <DirectoryCategories apps={apps} locale={locale} selected={category} onSelect={selectCategory} />
        <div className="directory-toolbar">
          <div className="search-field" data-search-surface>
            <button type="button" className="search-focus-button" aria-label={t.searchLabel} onClick={() => searchRef.current?.focus()}><Search size={21} aria-hidden="true" /></button>
            <div className="search-input-wrap">
              <input ref={searchRef} type="search" maxLength={240} aria-label={t.searchLabel} placeholder={searchFocused ? t.search : ""} value={query}
                onChange={(e) => { setQuery(e.target.value); openSearch(); }}
                onKeyDown={(e) => {
                  if (e.key !== "Enter") return;
                  if (!query.trim()) { e.preventDefault(); dismissSearch(); }
                  else if (isKhmerOneAlias(query)) { e.preventDefault(); dismissSearch(); openBrandHome(); }
                }}
                onFocus={() => { setSearchFocused(true); openSearch(); }} onBlur={() => setSearchFocused(false)} />
              {!query && !searchFocused && <DynamicSearchPrompt locale={locale} prompt={prompt} fading={fading} onSelect={selectSearchPrompt} />}
            </div>
            {(query || searchFocused || searchOpen) && <button type="button" className="clear-button" aria-label={t.clear} onClick={dismissSearch}><X size={17} aria-hidden="true" /></button>}
          </div>
          <label className="grade-field"><SlidersHorizontal size={18} aria-hidden="true" /><select aria-label={t.grade} value={grade} onChange={(e) => setGrade(e.target.value as GradeLevel | "all")}><option value="all">{t.grade}</option>{(Object.keys(gradeLabels) as GradeLevel[]).map((key) => <option key={key} value={key}>{gradeLabels[key][locale]}</option>)}</select></label>
        </div>
        <div className="directory-heading"><div><span className="section-index">03 / {t.browse}</span><h2 id="directory-title" tabIndex={-1}>{filter !== "all" ? filters.find(item => item.key === filter)?.label[locale] : directoryLabel(category, locale)}</h2></div><span className="result-count" aria-live="polite">{results.length} {results.length === 1 ? t.app : t.apps}</span></div>
        <div className="directory-actions"><a href="#app-categories">{locale === "en" ? "Choose another category" : "ជ្រើសរើសប្រភេទផ្សេង"}</a>{(query || grade !== "all" || filter !== "all") && <button type="button" onClick={() => { setQuery(""); setGrade("all"); setFilter("all"); }}>{t.reset}</button>}</div>
        <div id="directory-results">
        {showRelatedSearch && <div className="related-search-results" data-search-surface onClick={(event) => { if (event.target instanceof Element && event.target.closest("a")) closeSearch(); }} aria-live="polite">
          {pathwayMatches.length > 0 && <div><h3>{t.matchingPaths}</h3><div className="related-search-links">{pathwayMatches.map((pathway) => <a href={`#pathway-${pathway.id}`} key={pathway.id}>{pathway.title[locale]} <ArrowUpRight size={15} aria-hidden="true" /></a>)}</div></div>}
          {crewMatches.length > 0 && <div><h3>{t.matchingCrews}</h3><div className="related-search-links">{crewMatches.map((crew) => <a href={`#crew-${crew.id}`} key={crew.id}>{crew.title[locale]} <ArrowUpRight size={15} aria-hidden="true" /></a>)}</div></div>}
        </div>}
        {query.trim() && <section className="site-search-inline" data-search-surface aria-label={locale === 'en' ? 'Matching content' : 'មាតិកាត្រូវគ្នា'}><h2>{locale === 'en' ? 'Words, lessons & pages' : 'ពាក្យ មេរៀន និងទំព័រ'}</h2><SearchResourceStatus status={publishedSearch.status} locale={locale}/><SearchResults key={query + filter + grade + category} results={contentMatches} query={query} locale={locale} preview/><a className="site-search-more" href={`/search?q=${encodeURIComponent(query)}`}>{locale === 'en' ? 'Search everything in Khmer One' : 'ស្វែងរកក្នុងខ្មែរ វ័នទាំងមូល'} <ArrowUpRight size={16}/></a></section>}
        {toolGroups.map(group => {
          const cards = results.filter(app => toolGroupId(app.url) === group.id);
          if (!cards.length && category !== "all") return null;
          return <section key={group.id} id={group.id} className={cards.length ? "tool-directory-group" : "tool-directory-group group-empty"} aria-labelledby={group.id + "-title"}>
            <header><h3 id={group.id + "-title"}>{group.title[locale]}</h3><p>{group.description[locale]}</p></header>
            {!cards.length && <p>{t.empty} <button onClick={reset}>{t.reset}</button></p>}
            <div className="app-grid">{cards.map((app, index) => {
              const Icon = icons[app.icon];
              return <article className="app-card" key={app.id}>
                <div className="card-top"><span className={`app-icon icon-${app.icon}`}><Icon size={28} strokeWidth={1.8} aria-hidden="true" /></span><span className="card-number">{String(index + 1).padStart(2, "0")}</span></div>
                <div className="card-content"><span className="category-label">{app.categoryLabel[locale]}</span><h4>{app.title[locale]}</h4><p className="card-tagline">{app.tagline[locale]}</p><p className="card-description">{app.description[locale]}</p></div>
                <div className="card-meta"><div className="grade-badges">{app.gradeBadge ? <span className="grade-badge">{app.gradeBadge[locale]}</span> : app.grades.map((g) => <span className="grade-badge" key={g}>{gradeLabels[g][locale]}</span>)}</div><div className="card-status">{app.offlineReady && <span className="offline-status"><WifiOff size={14} />{t.offline}</span>}</div></div>
                {app.notice && <aside className="health-notice" aria-label={t.healthNotice}><TriangleAlert size={18} aria-hidden="true" /><div><strong>{t.healthNotice}</strong><p>{app.notice[locale]}</p></div></aside>}
                <div className="card-bottom">{app.url ? <a className="launch-button" href={app.url} target="_blank" rel="noopener noreferrer" onClick={() => cyber.exploreApp(app.id)} aria-label={`${t.launch}: ${app.title[locale]}`}>{t.launch}<ArrowUpRight size={18} aria-hidden="true" /></a> : <span className="pending-button" title={t.linkInfo} aria-label={`${app.title[locale]}: ${t.linkInfo}`}>{t.pending}</span>}</div>
              </article>;
            })}</div>
          </section>;
        })}
        {!results.length && (showRelatedSearch || contentMatches.length > 0 ? <p className="related-only-note">{t.noAppMatches}</p> : <div className="empty-state"><Search size={27} /><p>{t.empty}</p><button onClick={reset}>{t.reset}</button></div>)}
        </div>
      </section>

      <PowerSkillsDashboard locale={locale} progress={cyber.progress} status={cyber.status} ready={cyber.ready} onToggleStep={cyber.toggleStep} onExploreApp={cyber.exploreApp} />
      <KhmerHistoryGuideCard locale={locale} onExploreApp={cyber.exploreApp} />
      <CrewDirectory locale={locale} selectedId={cyber.progress.crewInterestId} onSelect={cyber.selectCrew} />

      <DengueHealthNotice locale={locale} />
      <section id="mission" className="mission-section wrap" aria-labelledby="mission-title">
        <div className="mission-card">
          <span className="mission-icon" aria-hidden="true"><GraduationCap size={28} /></span>
          <div><h2 id="mission-title">{t.mission}</h2><p>{t.missionBody}</p><p className="mission-offline"><WifiOff size={18} aria-hidden="true" /><span>{t.missionOffline}</span></p></div>
        </div>
      </section>
      <FuturePerspectiveBanner locale={locale} />
      <section className="museum-feature wrap" aria-label={t.museumConcept}>
        <figure>
          <Image src="/museum-of-obsolete-systems.webp" alt={t.museumAlt} width={1448} height={1086} sizes="(max-width: 680px) calc(100vw - 36px), (max-width: 1232px) calc(100vw - 48px), 1232px" loading="lazy" unoptimized />
          <figcaption><span>{t.museumConcept}</span><a href="/museum-of-obsolete-systems.webp" target="_blank" rel="noopener noreferrer">{t.fullArtwork} <ArrowUpRight size={15} aria-hidden="true" /></a></figcaption>
        </figure>
      </section>
      <section ref={bottomPosterRef} className="tomorrow-feature wrap" aria-label={t.tomorrowConcept}>
        <figure>
          <Image src="/cambodia-tomorrow-poster-896.webp" alt={t.tomorrowAlt} width={896} height={1200} sizes="(max-width: 680px) calc(100vw - 36px), 550px" loading="lazy" unoptimized />
          <figcaption><span>{t.tomorrowConcept}</span><a href="/cambodia-tomorrow-poster-896.webp" target="_blank" rel="noopener noreferrer">{t.fullArtwork} <ArrowUpRight size={15} aria-hidden="true" /></a></figcaption>
        </figure>
      </section>
      <DonationNotice locale={locale} />
    </main>
    <MascotBot locale={locale} query={query} resultCount={results.length} onSelectFilter={(nextFilter) => { setCategory("all"); setQuery(""); setGrade("all"); setFilter(nextFilter); document.getElementById("directory")?.scrollIntoView({ behavior: "smooth", block: "start" }); }} onFocusSearch={() => { searchRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }); searchRef.current?.focus(); }} />
    <footer className="footer wrap"><div className="footer-rule" /><div><span className="footer-brand">KhmerOne<span>.com</span></span><p>{t.footer}</p></div><span className="footer-note"><Check size={16} />{t.network}</span></footer>
    <BottomFloatingSearch locale={locale} query={query} prompt={prompt} fading={fading} searchFocused={searchFocused} searchOpen={searchOpen} onDismiss={dismissSearch} onFocusChange={(focused) => { setSearchFocused(focused); if (focused) openSearch(); }} onSelectPrompt={selectSearchPrompt} onBrandAlias={openBrandHome} onQueryChange={(value) => { setQuery(value); openSearch(); if (value) { setCategory("all"); setFilter("all"); setGrade("all"); } }} />
    <BackToTopButton locale={locale} />
    <CambodiaTomorrowBanner locale={locale} visible={promoVisible} onDismiss={() => setPromoDismissed(true)} />
  </div>;
}
