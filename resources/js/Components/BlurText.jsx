import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';

const buildKeyframes = (from, steps) => {
    const keys = new Set([...Object.keys(from), ...steps.flatMap(s => Object.keys(s))]);
    const keyframes = {};
    keys.forEach(k => {
        keyframes[k] = [from[k], ...steps.map(s => s[k])];
    });
    return keyframes;
};

const BlurText = ({
    text = '',
    as: Tag = 'p',
    delay = 200,
    baseDelay = 0,
    className = '',
    style,
    animateBy = 'words',
    direction = 'top',
    threshold = 0.1,
    rootMargin = '0px',
    animationFrom,
    animationTo,
    easing = t => t,
    onAnimationComplete,
    stepDuration = 0.35,
}) => {
    const elements = animateBy === 'words' ? text.split(' ') : text.split('');
    const [inView, setInView] = useState(false);
    const ref = useRef(null);
    const reduceMotion = useReducedMotion();

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setInView(true);
                    observer.unobserve(el);
                }
            },
            { threshold, rootMargin }
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, [threshold, rootMargin]);

    const defaultFrom = useMemo(
        () => (direction === 'top'
            ? { filter: 'blur(10px)', opacity: 0, y: -50 }
            : { filter: 'blur(10px)', opacity: 0, y: 50 }),
        [direction]
    );

    const defaultTo = useMemo(
        () => [
            { filter: 'blur(5px)', opacity: 0.5, y: direction === 'top' ? 5 : -5 },
            { filter: 'blur(0px)', opacity: 1, y: 0 },
        ],
        [direction]
    );

    // El texto se divide en spans: los lectores de pantalla leen el aria-label completo
    if (reduceMotion) {
        return <Tag ref={ref} className={className} style={style}>{text}</Tag>;
    }

    const fromSnapshot = animationFrom ?? defaultFrom;
    const toSnapshots = animationTo ?? defaultTo;
    const animateKeyframes = buildKeyframes(fromSnapshot, toSnapshots);

    const stepCount = toSnapshots.length + 1;
    const totalDuration = stepDuration * (stepCount - 1);
    const times = Array.from({ length: stepCount }, (_, i) => (stepCount === 1 ? 0 : i / (stepCount - 1)));

    return (
        <Tag ref={ref} className={className} aria-label={text} style={{ display: 'flex', flexWrap: 'wrap', ...style }}>
            {elements.map((segment, index) => (
                <motion.span
                    aria-hidden="true"
                    className="inline-block will-change-[transform,filter,opacity]"
                    key={index}
                    initial={fromSnapshot}
                    animate={inView ? animateKeyframes : fromSnapshot}
                    transition={{
                        duration: totalDuration,
                        times,
                        delay: (baseDelay + index * delay) / 1000,
                        ease: easing,
                    }}
                    onAnimationComplete={index === elements.length - 1 ? onAnimationComplete : undefined}
                >
                    {segment === ' ' ? ' ' : segment}
                    {animateBy === 'words' && index < elements.length - 1 && ' '}
                </motion.span>
            ))}
        </Tag>
    );
};

export default BlurText;
