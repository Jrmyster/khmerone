import type { Metadata } from "next";
import { HygieneLearning } from "@/components/phase2/HygieneLearning";
import "../phase2.css";
export const metadata: Metadata = { title: "Healthy Habits Lab | Khmer One" };
export default function Page() { return <HygieneLearning/>; }
