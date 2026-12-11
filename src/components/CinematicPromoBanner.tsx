import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import { HERO_DISHES, INGREDIENT_CUTOUTS as CUT, PROMO_BANNERS } from '../data/wokData';
import { formatINR } from '../utils/wokLogic';
import './CinematicPromoBanner.css';

const duck = HERO_DISHES.find(d => d.id === 'cantonese-roast-duck')!;
const promos = PROMO_BANNERS.map((promo, index) => ({ ...promo,
  image: index > 1 ? duck.image : promo.image,
  ingredients: index === 0 ? [{ name: 'Red chili', src: CUT.chili }, { name: 'Sichuan pepper', src: CUT.sesamePepper }, { name: 'Scallion', src: CUT.scallion }]
    : index === 1 ? [{ name: 'Black truffle', src: CUT.truffle }, { name: 'Ginger', src: CUT.ginger }, { name: 'Spring onion', src: CUT.scallion }]
    : [{ name: 'Scallion', src: CUT.scallion }],
}));

export const CinematicPromoBanner: React.FC = () => {
  const root = useRef<HTMLDivElement>(null);
  const navigate = useRef<(index: number) => void>(() => {});
  const playback = useRef<() => void>(() => {});
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const el = root.current!;
    const slides = Array.from(el.querySelectorAll<HTMLElement>('.cinema-slide'));
    const gold = el.querySelector('.cinema-wipe-gold');
    const ivory = el.querySelector('.cinema-wipe-ivory');
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let index = 0, visible = false, manualPause = false, busy = false, disposed = false, manualTransition = false;
    let sequence: gsap.core.Timeline | null = null;
    let timer: gsap.core.Tween | null = null;
    const assets = promos.flatMap(p => [p.image, ...p.ingredients.map(i => i.src)]);
    const ready = Promise.all(assets.map(src => { const image = new Image(); image.src = src; return image.decode().catch(() => {}); }));
    const ctx = gsap.context(() => {
      gsap.set(slides.slice(1), { autoAlpha: 0 });
    }, el);
    const ambience = gsap.timeline({ repeat: -1, yoyo: true, paused: true })
      .to(el.querySelector('.cinema-rays'), { rotation: 8, scale: 1.06, duration: 12, ease: 'sine.inOut' }, 0)
      .to(el.querySelectorAll('.cinema-ingredient img'), { y: -7, rotation: 5, duration: 3, stagger: .15, ease: 'sine.inOut' }, 0);
    const sync = () => {
      const stop = !visible || document.hidden || manualPause;
      sequence?.paused(!visible || document.hidden || (manualPause && !manualTransition));
      timer?.paused(stop || motion.matches);
      ambience.paused(stop || motion.matches);
    };
    const schedule = () => {
      timer?.kill();
      timer = gsap.delayedCall(4.7, () => change(index + 1));
      sync();
    };
    const change = async (target: number) => {
      target = (target + promos.length) % promos.length;
      if (busy || target === index) return;
      busy = true;
      await ready;
      if (disposed) return;
      const outgoing = slides[index], incoming = slides[target];
      const commit = () => {
        outgoing.inert = true; incoming.inert = false;
        index = target; setActive(target);
      };
      timer?.kill();
      sequence?.kill();
      if (motion.matches) {
        gsap.set(incoming.querySelectorAll('.cinema-line > span, .cinema-support, .cinema-ingredient, .cinema-plate'), { clearProps: 'transform,opacity' });
        gsap.set(outgoing, { autoAlpha: 0 }); gsap.set(incoming, { autoAlpha: 1 });
        commit(); busy = false; schedule(); return;
      }
      sequence = gsap.timeline({ onComplete: () => { busy = false; manualTransition = false; } })
        .set([gold, ivory], { xPercent: -155 })
        .to(outgoing.querySelector('.cinema-plate'), { xPercent: -18, rotation: -25, scale: .83, duration: .65, ease: 'power2.in' }, 0)
        .to(outgoing.querySelectorAll('.cinema-line > span'), { yPercent: -110, duration: .45, stagger: .04 }, 0)
        .to(ivory, { xPercent: 0, duration: .55, ease: 'power3.inOut' }, .05)
        .to(gold, { xPercent: 0, duration: .55, ease: 'power3.inOut' }, .12)
        .set(outgoing, { autoAlpha: 0 }, .68)
        .set(incoming, { autoAlpha: 1 }, .68)
        .call(commit, [], .68)
        .fromTo(incoming.querySelector('.cinema-plate'), { xPercent: 35, rotation: 32, scale: .72 }, { xPercent: 0, rotation: 0, scale: 1, duration: 1, ease: 'power3.out' }, .7)
        .to(gold, { xPercent: 155, duration: .65, ease: 'power3.inOut' }, .72)
        .to(ivory, { xPercent: 155, duration: .65, ease: 'power3.inOut' }, .79)
        .fromTo(incoming.querySelectorAll('.cinema-line > span'), { yPercent: 115 }, { yPercent: 0, duration: .7, stagger: .09, ease: 'power3.out' }, .86)
        .fromTo(incoming.querySelectorAll('.cinema-support'), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .5, stagger: .08 }, 1.1)
        .fromTo(incoming.querySelectorAll('.cinema-ingredient'), { x: 35, y: 25, rotation: -18, opacity: 0 }, { x: 0, y: 0, rotation: 0, opacity: 1, duration: .8, stagger: .12, ease: 'power3.out' }, .95);
      schedule(); sync();
    };
    navigate.current = (target) => {
      if (busy) return;
      manualTransition = true;
      void change(target);
    };
    playback.current = () => { manualPause = !manualPause; setPaused(manualPause); sync(); };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }, { threshold: .15 });
    observer.observe(el);
    document.addEventListener('visibilitychange', sync);
    motion.addEventListener('change', sync);
    schedule();
    return () => { disposed = true; observer.disconnect(); document.removeEventListener('visibilitychange', sync); motion.removeEventListener('change', sync); timer?.kill(); sequence?.kill(); ambience.revert(); ctx.revert(); };
  }, []);
  return <div ref={root} className="cinema-promo" aria-label="Food promotions" aria-roledescription="carousel">
    <div className="cinema-rays" aria-hidden="true" />
    {promos.map((promo, index) => <article key={promo.id} className="cinema-slide" inert={index !== active} aria-hidden={index !== active} style={{ visibility: index === 0 ? undefined : 'hidden' }}>
      <div className="cinema-copy">
        <p className="cinema-schedule cinema-support">{promo.schedule}</p>
        <p className="cinema-kicker cinema-line"><span>{promo.scriptKicker}</span></p>
        <h3 className="cinema-line"><span>{promo.mainTitle}</span></h3>
        <p className="cinema-subtitle cinema-line"><span>{promo.subTitle}</span></p>
        <p className="cinema-description cinema-support">{promo.description}</p>
        <div className="cinema-actions cinema-support"><strong>{formatINR(promo.priceINR)}</strong><button onClick={() => document.getElementById('book-table')?.scrollIntoView({ behavior: 'smooth' })}>RESERVE THIS TABLE <ArrowRight size={16}/></button></div>
      </div>
      <div className="cinema-food"><div className="cinema-plate"><img src={promo.image} alt={promo.subTitle} /></div>
        {promo.ingredients.map((ingredient, i) => <div key={ingredient.name} className={`cinema-ingredient cinema-ingredient-${i}`}><img src={ingredient.src} alt={ingredient.name} /></div>)}
      </div>
    </article>)}
    <div className="cinema-wipe cinema-wipe-ivory" aria-hidden="true"/><div className="cinema-wipe cinema-wipe-gold" aria-hidden="true"/>
    <nav className="cinema-controls" aria-label="Promotion controls"><button onClick={() => navigate.current(active - 1)} aria-label="Previous promotion"><ArrowLeft size={18}/></button><span>{String(active + 1).padStart(2,'0')} / 04</span><button onClick={() => navigate.current(active + 1)} aria-label="Next promotion"><ArrowRight size={18}/></button><button onClick={() => playback.current()} aria-label={paused ? 'Play promotions' : 'Pause promotions'}>{paused ? <Play size={16}/> : <Pause size={16}/>}</button></nav>
  </div>;
};
