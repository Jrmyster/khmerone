import type { AppEntry, Locale } from "../types/app";

export const directoryCategories = [
  { id: "english-reading", icon: "language", label: { en: "English & Reading", km: "ភាសាអង់គ្លេស និងការអាន" }, description: { en: "Speaking, stories and language practice", km: "ការនិយាយ រឿង និងការហាត់ភាសា" } },
  { id: "science-math-computing", icon: "lab", label: { en: "Science, Math & Computing", km: "វិទ្យាសាស្ត្រ គណិតវិទ្យា និងកុំព្យូទ័រ" }, description: { en: "Experiments, simulations and technology", km: "ការពិសោធន៍ ការក្លែងធ្វើ និងបច្ចេកវិទ្យា" } },
  { id: "teaching-classroom", icon: "school", label: { en: "Teaching & Classroom", km: "ការបង្រៀន និងថ្នាក់រៀន" }, description: { en: "Lessons, worksheets, audio and quizzes", km: "មេរៀន សន្លឹកកិច្ចការ សំឡេង និងសំណួរ" } },
  { id: "work-money-skills", icon: "finance", label: { en: "Work, Money & Digital Skills", km: "ការងារ ហិរញ្ញវត្ថុ និងជំនាញឌីជីថល" }, description: { en: "Practical skills, money and enterprise", km: "ជំនាញជាក់ស្តែង ហិរញ្ញវត្ថុ និងសហគ្រិនភាព" } },
  { id: "health-family", icon: "health", label: { en: "Health & Family", km: "សុខភាព និងគ្រួសារ" }, description: { en: "Health awareness and family learning", km: "ចំណេះដឹងសុខភាព និងការសិក្សាសម្រាប់គ្រួសារ" } },
  { id: "cambodia-community-services", icon: "community", label: { en: "Cambodia, Community & Services", km: "កម្ពុជា សហគមន៍ និងសេវា" }, description: { en: "Schools, history and community resources", km: "សាលារៀន ប្រវត្តិសាស្ត្រ និងធនធានសហគមន៍" } },
] as const;

export type DirectoryCategory = typeof directoryCategories[number]["id"];
export type DirectorySelection = "all" | DirectoryCategory;

// Keep one primary home per app. This only organizes the catalog; it does not
// change subject metadata, launch URLs, ownership or offline capabilities.
const overrides: Record<string, DirectoryCategory> = {
  "khmer-maps": "cambodia-community-services",
  "learning-dictionary": "english-reading",
  "learning-speaking": "english-reading",
  "learning-stories": "english-reading",
  "learning-quiz-maker": "teaching-classroom",
  "learning-announcements": "teaching-classroom",
  "learning-translation": "teaching-classroom",
  "learning-live-quiz": "teaching-classroom",
  "learning-exchange": "cambodia-community-services",
  "pdf-tools": "work-money-skills",
  "teacher-toolkit": "teaching-classroom",
  "teacher-audio": "teaching-classroom",
  anatomykh: "science-math-computing",
  "human-atlas": "science-math-computing",
  "khmer-ear-anatomy": "science-math-computing",
  "fast-and-faster": "work-money-skills",
  "typing-garden": "work-money-skills",
  "school-connect-cambodia": "cambodia-community-services",
  ministries: "cambodia-community-services",
  "posts-and-telecommunications": "cambodia-community-services",
  interior: "cambodia-community-services",
  inspection: "cambodia-community-services",
  "international-services": "cambodia-community-services",
  "community-safety": "cambodia-community-services",
  "government-services": "cambodia-community-services",
  "social-support": "cambodia-community-services",
};

export function directoryCategoryFor(app: Pick<AppEntry, "id" | "category">): DirectoryCategory {
  if (['life-phone','life-chat','life-forms','life-payment','life-online','life-storage','life-dictate','life-listen','life-map'].includes(app.id))return 'work-money-skills';
  if (overrides[app.id]) return overrides[app.id];
  switch (app.category) {
    case "languages": return "english-reading";
    case "health": return "health-family";
    case "finance":
    case "women-enterprise": return "work-money-skills";
    case "social-studies": return "cambodia-community-services";
    case "utilities": return "teaching-classroom";
    default: return "science-math-computing";
  }
}

export function directoryLabel(selection: DirectorySelection, locale: Locale): string {
  return directoryCategories.find(category => category.id === selection)?.label[locale]
    ?? (locale === "en" ? "All apps" : "កម្មវិធីទាំងអស់");
}
