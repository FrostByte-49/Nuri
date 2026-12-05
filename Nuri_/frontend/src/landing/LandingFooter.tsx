import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { BRAND, FOOTER, PIECES } from "./landingData";
import { img } from "./HangingRail3D";
import { useApp } from "../context/AppContext";

type View = (i: number, el: HTMLElement | null) => void;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export function Footer({ onView }: { onView: View }) {
  const { t } = useApp();
  const band = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLButtonElement | null)[]>([]);
  const swings = useRef<(HTMLSpanElement | null)[]>([]);
  const mark = useRef<HTMLDivElement>(null);
  const dark = useRef<HTMLDivElement>(null);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = band.current!;
    const sw = PIECES.map((_, i) => ({ a: 0, w: 0, k: 0.02 + (i % 3) * 0.003, ph: i * 1.7 }));
    let raf = 0, on = false, last = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const f = clamp((now - last) / 16.67, 0.5, 3); last = now;
      sw.forEach((s, i) => {
        if (!reduce) for (let k = 0; k < Math.round(f); k++) { s.w += -s.k * s.a - 0.03 * s.w; s.a = clamp(s.a + s.w, -24, 24); }
        const node = swings.current[i];
        if (node) node.style.transform = `rotate(${reduce ? 0 : s.a + Math.sin(now * 0.0012 + s.ph) * 0.4}deg)`;
      });
    };
    let px = -1;
    const move = (e: PointerEvent) => {
      const dx = px < 0 ? 0 : e.clientX - px; px = e.clientX;
      if (!dx) return;
      items.current.forEach((b, i) => {
        if (!b) return;
        const r = b.getBoundingClientRect();
        if (e.clientY < r.top || e.clientY > r.bottom) return;
        const lo = Math.min(e.clientX, e.clientX - dx), hi = Math.max(e.clientX, e.clientX - dx);
        const cx = r.left + r.width / 2;
        if (cx >= lo - r.width * 0.3 && cx <= hi + r.width * 0.3) sw[i].w += clamp(dx, -40, 40) * 0.035;
      });
    };
    const leave = () => { px = -1; };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);

    let dropped = false;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !on) { on = true; raf = requestAnimationFrame(loop); }
      else if (!e.isIntersecting && on) { on = false; cancelAnimationFrame(raf); }
      if (e.isIntersecting && !dropped && !reduce) {
        dropped = true;
        items.current.forEach((b, i) => b && gsap.fromTo(b, { yPercent: -130, autoAlpha: 0 }, {
          yPercent: 0, autoAlpha: 1, duration: 0.9, ease: "power3.in", delay: 0.1 + i * 0.07,
          onComplete: () => { sw[i].w += (i % 2 ? 1 : -1) * 1.6; },
        }));
      }
    }, { threshold: 0.25 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
  }, []);

  useEffect(() => {
    const m = mark.current!, d = dark.current!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pos = { x: 50, y: 45 }, to = { x: 50, y: 45 };
    let raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      pos.x += (to.x - pos.x) * 0.06; pos.y += (to.y - pos.y) * 0.06;
      m.style.backgroundPosition = `${pos.x}% ${pos.y}%`;
    };
    const move = (e: PointerEvent) => {
      const r = d.getBoundingClientRect();
      to.x = 20 + ((e.clientX - r.left) / r.width) * 60;
      to.y = 25 + ((e.clientY - r.top) / r.height) * 50;
    };
    if (!reduce) { raf = requestAnimationFrame(loop); d.addEventListener("pointermove", move); }
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      if (!reduce) gsap.fromTo(m, { clipPath: "inset(100% 0 0 0)", y: 60 }, { clipPath: "inset(0% 0 0 0)", y: 0, duration: 1.4, ease: "power4.out" });
    }, { threshold: 0.2 });
    io.observe(m);
    return () => { cancelAnimationFrame(raf); d.removeEventListener("pointermove", move); io.disconnect(); };
  }, []);

  const N = PIECES.length;
  return (
    <footer className="ft">
      <div ref={band} className="fr">
        <div className="fr-head">
          <span>{t(FOOTER.railLine, "NURI 스토어프론트 에딧")} · {String(N).padStart(2, "0")} {t("pieces", "개")}</span>
          <span className="fr-hint">{t("Brush past them · tap one to open it", "마우스를 스쳐보세요 · 탭하여 상세 보기")}</span>
        </div>
        <div className="fr-rail" style={{ "--n": N } as React.CSSProperties}>
          <i className="fr-bar" aria-hidden />
          {PIECES.map((p, i) => (
            <button key={p.id} ref={(b) => { items.current[i] = b; }} type="button" className="fr-item" onClick={(e) => onView(i, e.currentTarget.querySelector("img"))} aria-label={`${p.name} in ${p.colour}, ${BRAND.currency}${p.price}`}>
              <span ref={(s) => { swings.current[i] = s; }} className="fr-swing">
                <img src={img(`${p.id}-front.webp`)} alt="" draggable={false} loading="lazy" />
              </span>
              <span className="fr-tag"><b>{p.name}</b> {BRAND.currency}{p.price}</span>
            </button>
          ))}
        </div>
        <form className="fr-news" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
          <h2>{t(FOOTER.newsTitle[0], "NURI 뉴스레터")} <em>{t(FOOTER.newsTitle[1], "구독하기.")}</em></h2>
          <p>{t(FOOTER.newsBody, "K-뷰티, 서울 패션, 라이프스타일 픽, 컬처 소식을 매주 받아보세요.")}</p>
          <label>
            <span className="sr">{t("Email address", "이메일 주소")}</span>
            <input type="email" required placeholder={t("Your email", "이메일을 입력하세요")} disabled={sent} />
            <button type="submit" disabled={sent}>{sent ? t("You're on the list ✓", "구독 완료 ✓") : t("Sign up →", "구독하기 →")}</button>
          </label>
        </form>
      </div>

      <div ref={dark} className="fd">
        <div className="fd-grid">
          {FOOTER.columns.map((c) => {
            const koCol: Record<string, string> = {
              Store: "스토어",
              Explore: "둘러보기",
              Support: "고객지원",
              "K-Fashion": "K-패션",
              "K-Beauty": "K-뷰티",
              Skincare: "스킨케어",
              Lifestyle: "라이프스타일",
              "Curated Reels": "큐레이션 릴스",
              "NURI Magazine": "NURI 매거진",
              "Seoul Places": "서울 핫플",
              "Top Picks": "추천 픽",
              Shipping: "배송 안내",
              Affiliates: "제휴 안내",
              Privacy: "개인정보처리방침",
              Contact: "문의하기",
            };
            return (
              <div key={c.title}>
                <p>{t(c.title, koCol[c.title])}</p>
                <ul>{c.links.map((l) => <li key={l}><a href="#rail">{t(l, koCol[l])}</a></li>)}</ul>
              </div>
            );
          })}
          <div>
            <p>{t(FOOTER.visit.title, "NURI 스튜디오")}</p>
            <ul>
              {[
                t(FOOTER.visit.lines[0], "서울 · 글로벌"),
                t(FOOTER.visit.lines[1], "큐레이션 K-커머스"),
                t(FOOTER.visit.lines[2], "& 컬처 매거진"),
              ].map((l) => <li key={l}>{l}</li>)}
            </ul>
            <ul className="fd-social">{FOOTER.social.map((s) => <li key={s}><a href="#rail">{s} ↗</a></li>)}</ul>
          </div>
        </div>
        <div ref={mark} className="fd-mark" style={{ backgroundImage: `url(${img(FOOTER.markImage)})` }} aria-hidden>{BRAND.name}</div>
        <div className="fd-base">
          <span>© {new Date().getFullYear()} {BRAND.name} {t("Studio", "스튜디오")}</span>
          <span>{t(FOOTER.note, "서울에서 큐레이션되어 전 세계로 연결됩니다.")}</span>
          <button type="button" onClick={() => scrollTo({ top: 0, behavior: "smooth" })}>{t("Back To The Rail ↑", "맨 위로 돌아가기 ↑")}</button>
        </div>
      </div>
    </footer>
  );
}
