import type { Metadata } from "next";
import { VocabularyReview } from "@/components/phase2/VocabularyReview";
import "../phase2.css";
export const metadata: Metadata = { title: "Vocabulary Review Cards | Khmer One" };
export default function Page() { return <VocabularyReview/>; }
