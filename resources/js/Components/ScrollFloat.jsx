import { Children, isValidElement, useEffect, useMemo, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const ScrollFloat = ({
    children,
    scrollContainerRef,
    containerClassName = '',
    textClassName = '',
    animationDuration = 1,
    ease = 'back.inOut(2)',
    scrollStart = 'center bottom+=50%',
    scrollEnd = 'bottom bottom-=40%',
    stagger = 0.03,
    as: Tag = 'h2',
    style,
}) => {
    const containerRef = useRef(null);

    /* Split text into chars; preserve React element children as single animated blocks */
    const splitChildren = useMemo(() => {
        if (typeof children === 'string') {
            return children.split('').map((char, i) => (
                <span className="sf-char" key={i} style={{ display: 'inline-block' }}>
                    {char === ' ' ? ' ' : char}
                </span>
            ));
        }
        const result = [];
        let idx = 0;
        Children.forEach(children, child => {
            if (typeof child === 'string') {
                child.split('').forEach(char => {
                    result.push(
                        <span className="sf-char" key={idx++} style={{ display: 'inline-block' }}>
                            {char === ' ' ? ' ' : char}
                        </span>
                    );
                });
            } else if (isValidElement(child)) {
                result.push(
                    <span className="sf-char" key={idx++} style={{ display: 'inline-block' }}>
                        {child}
                    </span>
                );
            }
        });
        return result;
    }, [children]);

    useEffect(() => {
        const el = containerRef.current;
        if (!el) return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        const scroller =
            scrollContainerRef?.current ? scrollContainerRef.current : window;

        const chars = el.querySelectorAll('.sf-char');

        const ctx = gsap.context(() => {
            gsap.fromTo(
                chars,
                { willChange: 'opacity, transform', opacity: 0, yPercent: 120, scaleY: 2.3, scaleX: 0.7, transformOrigin: '50% 0%' },
                {
                    duration: animationDuration, ease, opacity: 1, yPercent: 0, scaleY: 1, scaleX: 1, stagger,
                    scrollTrigger: { trigger: el, scroller, start: scrollStart, end: scrollEnd, scrub: true },
                }
            );
        }, el);

        return () => ctx.revert();
    }, [scrollContainerRef, animationDuration, ease, scrollStart, scrollEnd, stagger]);

    return (
        <Tag ref={containerRef} className={`sf-container ${containerClassName}`} style={{ overflow: 'hidden', ...style }}>
            <span className={`sf-text ${textClassName}`} style={{ display: 'inline-block' }}>
                {splitChildren}
            </span>
        </Tag>
    );
};

export default ScrollFloat;
