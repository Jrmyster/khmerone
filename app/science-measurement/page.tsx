import type { Metadata } from "next";
import { ScienceMeasurement } from "@/components/phase2/ScienceMeasurement";
import "../phase2.css";
export const metadata: Metadata = { title: "Science Measurement Lab | Khmer One" };
export default function Page() { return <ScienceMeasurement/>; }
