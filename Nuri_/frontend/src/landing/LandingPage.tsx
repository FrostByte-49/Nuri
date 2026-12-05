import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BRAND, LOOKBOOK, PROMISES } from "./landingData";
import { Rail, type RailApi } from "./HangingRail3D";
import { ProductView, type Source } from "./ProductModal";
import { Strip, Tiles, TryOn, Zoom } from "./ScrollSections";
import { Footer } from "./LandingFooter";
import { useApp } from "../context/AppContext";
import "./landing.css";

type Open = { i: number; from: Source; origin: "rail" | HTMLElement | null };

export function Store() {
  const { isAuthenticated, lang, setLang, t } = useApp();
  const enterTo = isAuthenticated ? "/shop" : "/auth";
  const enterLabel = isAuthenticated
    ? t("Enter Storefront →", "스토어 입장 →")
    : t("Get Started →", "시작하기 →");
  const rail = useRef<RailApi | null>(null);
  const [open, setOpen] = useState<Open | null>(null);

  const openFromRail = useCallback((i: number) => setOpen({ i, from: rail.current?.measure(i) ?? null, origin: "rail" }), []);
  const openFrom = (i: number, el: HTMLElement | null) => setOpen({ i, from: el ? { rect: el.getBoundingClientRect(), angle: 0 } : null, origin: el });

  const back = (i: number): Source => {
    if (!open) return null;
    if (open.origin === "rail" || i !== open.i) return rail.current?.measure(i) ?? null;
    if (!open.origin) return null;
    const r = open.origin.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight ? { rect: r, angle: 0 } : null;
  };

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".lb-word", { xPercent: 6 }, { xPercent: -22, ease: "none", scrollTrigger: { trigger: ".lb", start: "top bottom", end: "bottom top", scrub: true } });
      gsap.fromTo(".lb-model", { y: 90, scale: 0.94 }, { y: 0, scale: 1, ease: "none", scrollTrigger: { trigger: ".lb", start: "top bottom", end: "top 15%", scrub: true } });
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) =>
        gsap.fromTo(el.children, { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, ease: "power3.out", stagger: 0.07, scrollTrigger: { trigger: el, start: "top 82%" } }));
    });
    let timer = 0;
    const ro = new ResizeObserver(() => { clearTimeout(timer); timer = window.setTimeout(() => ScrollTrigger.refresh(), 120); });
    ro.observe(document.body);
    return () => { ro.disconnect(); clearTimeout(timer); ctx.revert(); };
  }, []);

  return (
    <div className="nuri-landing">
      <header className="hd">
        <a className="hd-mark" href="#rail">{BRAND.name}</a>
        <nav className="hd-nav" aria-label="Main">
          <a href="#rail">{t("Rail", "컬렉션")}</a>
          <a href="#lookbook">{t("Lookbook", "룩북")}</a>
          <a href="#studio">{t("Studio", "스튜디오")}</a>
        </nav>
        <div className="hd-actions">
          <button
            type="button"
            onClick={() => setLang(lang === "en" ? "ko" : "en")}
            style={{
              background: "none",
              border: "none",
              padding: 0,
              cursor: "pointer",
              font: "inherit",
              color: "inherit",
            }}
          >
            {lang === "en" ? "한국어" : "EN"}
          </button>
          <Link to={enterTo} className="hd-cta">{enterLabel}</Link>
        </div>
      </header>

      <main>
        <section className="hero" aria-label="NURI Overview">
          <div className="hero-inner">
            <div className="hero-copy">
              <div>
                <p className="hero-kicker">{t("NURI (누리) | Seoul to the World", "NURI (누리) | 서울에서 세계로")}</p>
                <h1 className="hero-title">
                  {t("Curated Korea,", "엄선된 한국 스타일,")}
                  <em>{t("@ Your Door...", "당신의 문 앞까지...")}</em>
                </h1>
              </div>
              <div className="hero-right">
                <p className="hero-sub">
                  {t(
                    "Explore Korean fashion, K-beauty skincare essentials, lifestyle finds, & our K-pop & culture magazine, all routed to verified global retailers...",
                    "한국 패션, K-뷰티 스킨케어 필수템, 라이프스타일 아이템, 그리고 K-팝 & 컬처 매거진까지 검증된 글로벌 판매처로 바로 연결해 드립니다."
                  )}
                </p>
                <div className="hero-cta">
                  <Link to={enterTo} className="hero-btn-primary">{enterLabel}</Link>
                  <a href="#rail" className="hero-btn-ghost">{t("Explore the Edit ↓", "컬렉션 둘러보기 ↓")}</a>
                </div>
              </div>
            </div>
            <div className="hero-media">
              <div className="hero-tile">
                <img src="https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800&h=600&fit=crop" alt="Korean beauty skincare" />
                <span>{t("K-Beauty", "K-뷰티")}</span>
              </div>
              <div className="hero-tile">
                <img src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&h=600&fit=crop" alt="Seoul street fashion" />
                <span>{t("K-Fashion", "K-패션")}</span>
              </div>
              <div className="hero-tile">
                <img src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=800&h=600&fit=crop" alt="Curated Korean lifestyle" />
                <span>{t("Lifestyle", "라이프스타일")}</span>
              </div>
              <div className="hero-tile">
                <img src="https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&h=600&fit=crop" alt="K-pop and culture magazine" />
                <span>{t("Magazine", "매거진")}</span>
              </div>
            </div>
          </div>
        </section>

        <Rail onOpen={openFromRail} hidden={open?.origin === "rail" ? open.i : null} apiRef={rail} />

        <TryOn onView={openFrom} />
        <Tiles />

        <section id="lookbook" className="lb" aria-label="Lookbook">
          <div className="lb-word" aria-hidden>{LOOKBOOK.title.join(" ")}</div>
          <div className="lb-grid">
            <div className="lb-copy" data-reveal>
              <p className="eyebrow">{t(LOOKBOOK.eyebrow, "피처드 에딧 · 01")}</p>
              <h2>{t(LOOKBOOK.title[0], "엄선된 큐레이션,")}<br /><em>{t(LOOKBOOK.title[1], "복잡함 없이.")}</em></h2>
              <p>{t(LOOKBOOK.body, "NURI의 모든 상품은 엄선되어 아마존 등 검증된 글로벌 판매처를 통해 여러분의 국가로 바로 연결됩니다.")}</p>
            </div>
            <figure className="lb-figure">
              <img
                className="lb-model"
                src={LOOKBOOK.image}
                alt="Curated Korean beauty and fashion showcase"
              />
              <i className="lb-floor" aria-hidden />
            </figure>
            <div className="lb-shop" data-reveal>
              <p className="eyebrow">{t("Explore NURI", "NURI 둘러보기")}</p>
              <p className="mt-3 text-sm leading-relaxed text-[#3d3a35]">
                {t(
                  "K-Beauty serums, Seoul street fashion, and curated lifestyle picks, routed directly to trusted global retailers.",
                  "K-뷰티 세럼, 서울 스트릿 패션, 라이프스타일 아이템을 신뢰할 수 있는 글로벌 판매처로 바로 연결해 드립니다."
                )}
              </p>
              <Link to={enterTo} className="hero-btn-primary mt-5 inline-flex">
                {t("Enter Storefront →", "스토어 입장 →")}
              </Link>
            </div>
          </div>
        </section>

        <Zoom onView={openFrom} />
        <Strip />

        <section id="studio" className="pr" aria-label="Our promises">
          <div className="pr-grid" data-reveal>
            {PROMISES.map((p) => {
              const koPromise: Record<string, { title: string; body: string }> = {
                "01": {
                  title: "엄선된 K-뷰티 & 패션",
                  body: "신뢰할 수 있는 글로벌 판매처에서 선별한 한국 스킨케어, 패션, 라이프스타일 필수 아이템.",
                },
                "02": {
                  title: "글로벌 스토어프론트",
                  body: "국가별 맞춤 연결을 통해 거주 국가로 바로 배송되는 검증된 판매처로 안내합니다.",
                },
                "03": {
                  title: "컬처 & 매거진",
                  body: "NURI 매거진에서 최신 K-팝, 아이돌 트렌드, 서울 핫플레이스 및 스타일 소식을 만나보세요.",
                },
              };
              const ko = koPromise[p.n];
              return (
                <div key={p.n} className="pr-item">
                  <span>{p.n}</span>
                  <h3>{t(p.title, ko?.title)}</h3>
                  <p>{t(p.body, ko?.body)}</p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <Footer onView={openFrom} />

      {open && (
        <ProductView
          key={open.from ? "o" : "f"}
          index={open.i}
          from={open.from}
          back={back}
          onNav={(i) => { setOpen((o) => (o ? { ...o, i } : o)); rail.current?.focus(i); }}
          onClosed={() => setOpen(null)}
        />
      )}
    </div>
  );
}
