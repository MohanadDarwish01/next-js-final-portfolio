'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

const ALIGN_MAP = {
    left: 'from-[#a9f542] via-[#a9f542]/45 to-transparent bg-gradient-to-r',
    center: 'from-transparent via-[#a9f542] to-transparent bg-gradient-to-r',
    right: 'from-transparent via-[#a9f542]/45 to-[#a9f542] bg-gradient-to-r',
};

const GLOW_POSITION_MAP = {
    left: 'left-[15%]',
    center: 'left-1/2 -translate-x-1/2',
    right: 'right-[15%]',
};

export function GlowDivider({
    align = 'center',
    intensity = 'md',
    animated = true,
    className = '',
}) {
    const glowHeight =
        intensity === 'lg' ? 'h-10' : intensity === 'sm' ? 'h-4' : 'h-7';
    const glowOpacity =
        intensity === 'lg'
            ? 'opacity-85'
            : intensity === 'sm'
                ? 'opacity-45'
                : 'opacity-65';

    return (
        <div
            aria-hidden="true"
            className={cn(
                'pointer-events-none relative w-full overflow-x-clip py-0',
                className
            )}
        >
            {/* Crisp core laser line */}
            <motion.div
                initial={animated ? { scaleX: 0, opacity: 0 } : false}
                whileInView={animated ? { scaleX: 1, opacity: 1 } : undefined}
                viewport={{ once: false, amount: 0.5 }}
                transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                className={cn(
                    'relative z-10 h-px w-full',
                    align === 'left'
                        ? 'origin-left'
                        : align === 'right'
                            ? 'origin-right'
                            : 'origin-center',
                    ALIGN_MAP[align] || ALIGN_MAP.center
                )}
            />

            {/* Secondary soft bloom directly hugging the line */}
            <div
                className={cn(
                    'absolute inset-x-0 top-1/2 -translate-y-1/2 h-[3px] blur-[2px]',
                    ALIGN_MAP[align] || ALIGN_MAP.center,
                    glowOpacity
                )}
            />

            {/* Wide atmospheric lime glow */}
            <div
                className={cn(
                    'absolute top-1/2 w-[55%] max-w-3xl -translate-y-1/2 rounded-full bg-[#a9f542]/45 blur-xl',
                    glowHeight,
                    glowOpacity,
                    GLOW_POSITION_MAP[align] || GLOW_POSITION_MAP.center
                )}
            />
        </div>
    );
}

export default GlowDivider;
