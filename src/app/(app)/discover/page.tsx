import type { Metadata } from "next";
import { Discovery } from "@/components/discovery";

export const metadata: Metadata = { title: "کشف دوستان · سایپوتیفای" };

export default function DiscoverPage() {
  return <Discovery />;
}
