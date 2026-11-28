"use client";

import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import type { CaseItem } from "../data/cases";

export type ApiService = {
  id: string;
  title: string;
  text: string;
  items: string[];
};

export type ApiNews = {
  slug: string;
  title: string;
  text: string;
  body: string | null;
  publishedAt: string | null;
  image: string | null;
  alt: string;
};

type HomeContent = {
  services: ApiService[];
  projects: CaseItem[];
  news: ApiNews[];
};

const API_URL = process.env.NEXT_PUBLIC_CONTENT_API_URL ?? "https://admin.vas-stroy.ru/api/content/home";
const HomeContentContext = createContext<Partial<HomeContent>>({});

export function HomeContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<Partial<HomeContent>>({});

  useEffect(() => {
    const controller = new AbortController();
    fetch(API_URL, { headers: { Accept: "application/json" }, signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Content API: ${response.status}`);
        return response.json() as Promise<HomeContent>;
      })
      .then(setContent)
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        console.error("Не удалось загрузить контент сайта", error);
      });
    return () => controller.abort();
  }, []);

  return <HomeContentContext.Provider value={content}>{children}</HomeContentContext.Provider>;
}

export function useHomeContent() {
  return useContext(HomeContentContext);
}
