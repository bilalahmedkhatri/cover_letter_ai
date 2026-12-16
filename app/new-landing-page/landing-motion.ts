import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/** Scoped to the new route; shared by the React page and its static review build. */
export function initLandingMotion(root: HTMLElement) {
  gsap.registerPlugin(ScrollTrigger);

  const ambientLayers: Array<() => void> = [];
  root.querySelectorAll('section').forEach((section, index) => {
    section.classList.add('nl-ambient-host');
    const layer = document.createElement('div');
    layer.className = 'nl-ambient-layer';
    layer.setAttribute('aria-hidden', 'true');
    const patterns = ['curves', 'dots', 'lines', 'frame'];
    for (let position = 0; position < 2; position++) {
      const mark = document.createElement('i');
      mark.className = 'nl-ambient-mark nl-ambient-' + patterns[(index + position) % patterns.length];
      mark.style.left = (position === 0 ? -8 : 68) + '%';
      mark.style.top = (position === 0 ? 4 : 52) + '%';
      layer.appendChild(mark);
    }
    section.prepend(layer);
    ambientLayers.push(() => { layer.remove(); section.classList.remove('nl-ambient-host'); });
  });

  const media = gsap.matchMedia();
  const nav = root.querySelector<HTMLDetailsElement>('.nl-mobile-nav');
  const onNavClick = (event: Event) => {
    if ((event.target as Element).closest('a') && nav) nav.open = false;
  };
  const refreshLayout = () => ScrollTrigger.refresh();
  nav?.addEventListener('click', onNavClick);
  root.querySelectorAll('.nl-faq details, .nl-sample-letter').forEach(item => item.addEventListener('toggle', refreshLayout));

  media.add('(prefers-reduced-motion: no-preference)', () => {
    const select = gsap.utils.selector(root);
    const entrance = gsap.timeline({ defaults: { ease: 'power3.out' } });
    if (select('.nl-header').length) entrance.from(select('.nl-header'), { y: -8, opacity: 0, duration: .55 });
    if (select('.nl-hero-copy > *, .mp-hero > *').length) entrance.from(select('.nl-hero-copy > *, .mp-hero > *'), { y: 20, opacity: 0, stagger: .09, duration: .85 }, '-=.25');
    if (select('.nl-floating').length) entrance.from(select('.nl-floating'), { y: 42, opacity: 0, stagger: .13, duration: 1.05, clearProps: 'opacity' }, '-=.55');
    select('.nl-section-title, .nl-card, .nl-final, .nl-conversation-bubble, .nl-conversation-figure, .nl-conversation-copy').forEach((item: HTMLElement) => {
      gsap.from(item, { y: 26, opacity: 0, duration: .85, ease: 'power3.out',
        scrollTrigger: { trigger: item, start: 'top 94%', once: true } });
    });
    if (select('.nl-ring').length) gsap.from(select('.nl-ring'), { scale: .92, opacity: .5, duration: 1.3, ease: 'power2.out',
      scrollTrigger: { trigger: select('.nl-control')[0], start: 'top 85%', once: true } });
    if (select('.nl-relevance').length) gsap.from(select('.nl-experience-match span'), { x: -10, opacity: 0, stagger: .08, duration: .7,
      scrollTrigger: { trigger: select('.nl-relevance')[0], start: 'top 85%', once: true } });
    if (select('.nl-simple').length) gsap.from(select('.nl-stack > div'), { y: 15, stagger: .15, duration: .9, ease: 'power2.out',
      scrollTrigger: { trigger: select('.nl-simple')[0], start: 'top 85%', once: true } });

    root.querySelectorAll('.nl-step-visual').forEach((visual, index) => {
      gsap.to(visual, { y: -5, duration: 2.4 + index * .25, repeat: -1, yoyo: true, ease: 'sine.inOut',
        scrollTrigger: { trigger: visual, start: 'top bottom', end: 'bottom top', toggleActions: 'play pause resume pause' } });
    });


    root.querySelectorAll('.nl-hero-slot').forEach((slot, index) => {
      const direction = index === 1 ? -1 : 1;
      gsap.timeline({ repeat: -1, yoyo: true, defaults: { ease: 'sine.inOut' },
        scrollTrigger: { trigger: slot, start: 'top bottom', end: 'bottom top', toggleActions: 'play pause resume pause' }
      }).to(slot, { x: direction * (index === 1 ? 3 : 6), y: index === 1 ? -10 : 8,
        rotation: index === 1 ? .8 : (index === 0 ? -1.6 : 1.6), duration: 3.5 + index * .45
      }).to(slot, { x: -direction * 4, y: index === 1 ? 5 : -7,
        rotation: index === 1 ? -.6 : (index === 0 ? 1.3 : -1.3), duration: 4.2 + index * .35 });
    });


    root.querySelectorAll('.nl-feature-scene').forEach((scene, index) => {
      gsap.to(scene, { y: index % 2 === 0 ? -5 : 5, duration: 2.9 + index * .16,
        ease: 'sine.inOut', repeat: -1, yoyo: true,
        scrollTrigger: { trigger: scene, start: 'top bottom', end: 'bottom top', toggleActions: 'play pause resume pause' } });
    });


    root.querySelectorAll('.nl-ambient-mark').forEach((mark, index) => {
      const host = mark.closest('section');
      const edge = index % 2 === 0;
      gsap.timeline({ repeat: -1, repeatRefresh: true, delay: Math.random() * 5,
        scrollTrigger: { trigger: host, start: 'top bottom', end: 'bottom top', toggleActions: 'play pause resume pause' }
      }).set(mark, {
        left: () => (edge ? gsap.utils.random(-14, 5) : gsap.utils.random(64, 86)) + '%',
        top: () => gsap.utils.random(0, 65) + '%',
        rotation: () => gsap.utils.random(-24, 24)
      }).fromTo(mark, { opacity: 0, x: 0, y: 12 }, {
        opacity: edge ? .32 : .24, x: 12, y: 0, duration: 2.8, ease: 'sine.inOut'
      }).to(mark, { x: -10, y: -16, duration: 5.5, ease: 'sine.inOut' })
        .to(mark, { opacity: 0, duration: 2.5, ease: 'sine.inOut' })
        .to({}, { duration: () => gsap.utils.random(3, 8) });
    });

    return () => entrance.kill();
  }, root);


  media.add('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', context => {
    const cleanups: Array<() => void> = [];
    let featureEventIndex = 0;
    root.querySelectorAll('#nl-features .nl-card').forEach(card => {
      const pieces = card.querySelectorAll('.nl-feature-piece');
      const enter = context.add('featureEnter' + featureEventIndex, () => gsap.to(pieces, {
        x: index => index % 2 === 0 ? -5 : 5,
        y: index => index % 2 === 0 ? -5 : 5,
        rotation: index => index % 2 === 0 ? -1.5 : 1.5,
        duration: .65, stagger: .035, ease: 'power3.out', overwrite: 'auto'
      })) as EventListener;
      const leave = context.add('featureLeave' + featureEventIndex++, () => gsap.to(pieces, {
        x: 0, y: 0, rotation: 0, duration: .8, stagger: .025,
        ease: 'power3.out', overwrite: 'auto', clearProps: 'transform'
      })) as EventListener;
      card.addEventListener('pointerenter', enter);
      card.addEventListener('pointerleave', leave);
      cleanups.push(() => { card.removeEventListener('pointerenter', enter); card.removeEventListener('pointerleave', leave); });
    });
    return () => cleanups.forEach(remove => remove());
  }, root);

    media.add('(min-width: 900px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', context => {
    const listeners: Array<() => void> = [];
    let handlerIndex = 0;
    const safe = (callback: (...args: any[]) => unknown) => context.add('event' + handlerIndex++, callback) as EventListener;
    const add = (element: Element, type: string, handler: EventListener) => {
      element.addEventListener(type, handler);
      listeners.push(() => element.removeEventListener(type, handler));
    };
    root.querySelectorAll<HTMLElement>('.nl-card').forEach(card => {
      // Register each handler in this context, so route changes cancel every tween.
      const enter = safe(() => gsap.to(card, { y: -4, duration: .35, overwrite: 'auto' }));
      const leave = safe(() => gsap.to(card, { y: 0, duration: .55, ease: 'power3.out', overwrite: 'auto' }));
      add(card, 'pointerenter', enter);
      add(card, 'pointerleave', leave);
    });

    root.querySelectorAll('.nl-steps .nl-card').forEach(card => {
      const pieces = card.querySelectorAll('.nl-step-piece');
      const rotations = Array.from(pieces, piece => Number(gsap.getProperty(piece, 'rotation')) || 0);
      const enter = safe(() => gsap.to(pieces, {
        x: index => index % 2 === 0 ? -8 : 11,
        y: index => index % 2 === 0 ? -7 : 7,
        rotation: index => index % 2 === 0 ? -3 : 4,
        duration: .65, stagger: .045, ease: 'power3.out', overwrite: 'auto'
      }));
      const leave = safe(() => gsap.to(pieces, {
        x: 0, y: 0, rotation: index => rotations[index], duration: .85, stagger: .035,
        ease: 'power3.out', overwrite: 'auto', clearProps: 'transform'
      })) as EventListener;
      add(card, 'pointerenter', enter);
      add(card, 'pointerleave', leave);
    });

    const showcase = root.querySelector<HTMLElement>('.nl-showcase');
    if (showcase) {
      const cards = showcase.querySelectorAll('.nl-floating');
      const move = safe((event: PointerEvent) => {
        const bounds = showcase.getBoundingClientRect();
        const progress = (event.clientX - bounds.left) / bounds.width - .5;
        gsap.to(cards, { x: index => progress * (index === 1 ? 7 : 14), duration: .9, ease: 'power2.out', overwrite: 'auto' });
      });
      const leave = safe(() => gsap.to(cards, { x: 0, duration: 1, ease: 'power3.out', overwrite: 'auto' }));
      add(showcase, 'pointermove', move);
      add(showcase, 'pointerleave', leave);
      gsap.to(root.querySelectorAll('.nl-contours i'), { x: 24, y: -8, stagger: .2, duration: 1,
        scrollTrigger: { trigger: showcase, start: 'top 80%', end: 'bottom top', scrub: 1.5 } });
    }
    return () => listeners.forEach(remove => remove());
  }, root);
  return () => {
    media.revert();
    ambientLayers.forEach(remove => remove());
    nav?.removeEventListener('click', onNavClick);
    root.querySelectorAll('.nl-faq details, .nl-sample-letter').forEach(item => item.removeEventListener('toggle', refreshLayout));
  };
}
