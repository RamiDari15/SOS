import type { Metadata } from "next";
import { Shell } from "../Interior";
import { activeChapters, pastChapters } from "../chapter-data";
import { ChapterDirectory } from "./ChapterDirectory";
import page from "../../content/pages/chapters.json";
import { fill, str } from "../lib/content";
import { Blocks } from "../Blocks";

const counts = { active: activeChapters.length, past: pastChapters.length };
export const metadata: Metadata = { title: str(page.seoTitle), description: fill(str(page.seoDescription), counts) };

export default function Chapters(){return <Shell active="/chapters"><ChapterDirectory/><Blocks blocks={page.extraSections}/></Shell>}
