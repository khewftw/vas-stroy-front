"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef } from "react";
import { Lineicons } from "@lineiconshq/react-lineicons";
import { ArrowAngularTopRightOutlined } from "@lineiconshq/free-icons";
import { NEWS as ITEMS } from "../data/news";
import CasesGrid from "./CasesGrid";
import { useHomeContent } from "./HomeContentProvider";

export default function News() {
  const { news: apiNews } = useHomeContent();
  const gridRef = useRef<HTMLDivElement>(null);
  const items = useMemo(() => apiNews?.length
    ? apiNews.map((item) => {
        const publishedDate = item.publishedAt?.slice(0, 10);
        const localItem = ITEMS.find((candidate) =>
          candidate.datetime === publishedDate || candidate.title.join(" ") === item.title,
        );

        return {
        tag: "Новости",
        date: item.publishedAt
          ? new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long" }).format(new Date(item.publishedAt))
          : "",
        datetime: item.publishedAt ?? item.slug,
        slug: item.slug,
        title: item.title,
        text: item.text,
        src: item.image ?? "/new/images/hero.jpg",
        alt: item.alt,
        routeSlug: localItem?.slug,
      };
    })
    : ITEMS.map((item) => ({ ...item, title: item.title.join(" "), routeSlug: item.slug })), [apiNews]);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const items = [...grid.querySelectorAll<HTMLElement>(".news-item")];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const show = () => {
      const cols = window.matchMedia("(max-width: 900px)").matches ? 1 : 3;
      items.forEach((item, index) => {
        const step = reduce ? 0 : (cols === 1 ? index : index % cols);
        item.style.transitionDelay = `${step * 120}ms`;
        item.classList.add("is-in");
      });
      // the stagger delay must not linger on hover transitions
      window.setTimeout(() => items.forEach((item) => { item.style.transitionDelay = ""; }), 1200);
    };

    if (reduce) {
      show();
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      show();
      observer.disconnect();
    }, { threshold: 0.15 });
    observer.observe(grid);
    return () => observer.disconnect();
  }, [items]);

  return (
    <section className="news" id="news" aria-labelledby="news-title">
      <div className="shell">
        <div className="section-head" data-reveal data-reveal-stagger>
          <h2 id="news-title">Новости</h2>
          <p className="section-lead">
            События компании, сданные объекты и заметки о строительстве для заказчиков.
          </p>
        </div>
        <CasesGrid>
          <div className="news-grid" ref={gridRef}>
            {items.map((item) => {
              const card = (
                <>
                <figure className="news-shot">
                  <Image src={item.src} alt={item.alt} fill sizes="(max-width: 900px) 100vw, 33vw" />
                  <span className="news-go" aria-hidden="true">
                    <Lineicons icon={ArrowAngularTopRightOutlined} size={22} strokeWidth={1.6} />
                  </span>
                </figure>
                <div className="news-body">
                  <div className="news-meta">
                    <span className="news-tag">{item.tag}</span>
                    <time dateTime={item.datetime}>{item.date}</time>
                  </div>
                  <h3 className="news-item-title">{item.title}</h3>
                  <p className="news-item-text">{item.text}</p>
                </div>
                {item.routeSlug ? <span className="case-hint" aria-hidden="true">Подробнее</span> : null}
                </>
              );

              return item.routeSlug ? (
                <Link key={item.datetime} className="news-item news-card" href={`/news/${item.routeSlug}`}>{card}</Link>
              ) : (
                <article key={item.datetime} className="news-item news-card is-static">{card}</article>
              );
            })}
          </div>
        </CasesGrid>
      </div>
    </section>
  );
}
