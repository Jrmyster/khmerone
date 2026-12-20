import type { Metadata } from "next";
import { ClassroomTools } from "@/components/phase2/ClassroomTools";
import "../phase2.css";
export const metadata: Metadata = { title: "Classroom Timer & Groups | Khmer One" };
export default function Page() { return <ClassroomTools/>; }
