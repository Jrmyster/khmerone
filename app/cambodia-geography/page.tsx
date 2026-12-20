import type { Metadata } from "next";
import { CambodiaGeography } from "@/components/phase2/CambodiaGeography";
import "../phase2.css";
export const metadata: Metadata = { title: "Cambodia Geography Explorer | Khmer One" };
export default function Page() { return <CambodiaGeography/>; }
