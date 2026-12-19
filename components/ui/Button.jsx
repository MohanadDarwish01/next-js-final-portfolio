'use client';

import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva } from 'class-variance-authority';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export const buttonVariants = cva(
    [
        'group relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-full font-medium select-none',
        'transition-[color,background-color,border-color,box-shadow] duration-300 ease-out',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a9f542]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b0d0a]',
        'disabled:pointer-events-none disabled:opacity-50',
    ].join(' '),
    {
        variants: {
            variant: {
                // 1. Primary solid lime CTA
                primary:
                    'bg-[#a9f542] font-semibold text-[#0b0d0a] shadow-[0_0_20px_-6px_rgba(169,245,66,0.55)] hover:bg-[#b8ff57] hover:shadow-[0_0_32px_-4px_rgba(184,255,87,0.85)]',
                // 2. Intense neon glow CTA for hero / key actions
                glow:
                    'border border-[#b8ff57]/60 bg-[#a9f542] font-semibold text-[#0b0d0a] shadow-[0_0_28px_-4px_rgba(169,245,66,0.75),inset_0_1px_0_rgba(255,255,255,0.45)] hover:bg-[#c2ff66] hover:shadow-[0_0_40px_0px_rgba(169,245,66,0.9)]',
                // 3. Dark bordered secondary CTA
                secondary:
                    'border border-white/20 bg-white/[0.04] text-white hover:border-white/45 hover:bg-white/[0.1] hover:shadow-[0_8px_24px_-10px_rgba(255,255,255,0.18)]',
                // 4. Lime outline button
                outline:
                    'border border-[#a9f542]/45 bg-transparent text-[#b8ff57] hover:border-[#a9f542] hover:bg-[#a9f542]/12 hover:shadow-[0_0_22px_-6px_rgba(169,245,66,0.5)]',
                // 5. Frosted glass pill
                glass:
                    'border border-white/15 bg-white/[0.05] text-zinc-100 backdrop-blur-md hover:border-[#a9f542]/50 hover:bg-[#a9f542]/10 hover:text-white hover:shadow-[0_0_24px_-6px_rgba(169,245,66,0.4)]',
                // 6. Soft neutral surface pill
                subtle:
                    'border border-white/5 bg-zinc-900/90 text-zinc-200 hover:border-white/15 hover:bg-zinc-800 hover:text-white',
                // 7. Minimal ghost pill
                ghost:
                    'text-zinc-300 hover:bg-white/[0.07] hover:text-white',
                // 8. Destructive / delete (Dashboard modals)
                danger:
                    'border border-red-500/35 bg-red-500/10 text-red-300 hover:border-red-400/70 hover:bg-red-500/20 hover:text-red-100 hover:shadow-[0_0_24px_-6px_rgba(239,68,68,0.55)]',
                // 9. Success / confirm
                success:
                    'border border-emerald-400/35 bg-emerald-500/10 text-emerald-300 hover:border-emerald-400/70 hover:bg-emerald-500/20 hover:text-emerald-100 hover:shadow-[0_0_24px_-6px_rgba(16,185,129,0.5)]',
                // 10. Warning / draft status
                warning:
                    'border border-amber-400/35 bg-amber-500/10 text-amber-300 hover:border-amber-400/70 hover:bg-amber-500/20 hover:text-amber-100 hover:shadow-[0_0_24px_-6px_rgba(245,158,11,0.45)]',
                // 11. Inline text link
                link:
                    'h-auto rounded-none p-0 text-[#a9f542] underline-offset-4 hover:text-[#b8ff57] hover:underline',
            },
            size: {
                xs: 'h-7 px-3 text-[11px]',
                sm: 'h-8 px-4 text-xs',
                md: 'h-10 px-6 text-sm',
                lg: 'h-12 px-8 text-base',
                xl: 'h-14 px-10 text-lg',
                icon: 'h-10 w-10 p-0',
                'icon-sm': 'h-8 w-8 p-0',
                'icon-lg': 'h-12 w-12 p-0',
            },
            fullWidth: {
                true: 'w-full',
            },
        },
        defaultVariants: {
            variant: 'primary',
            size: 'md',
        },
    }
);

// Variants that get the diagonal shine sweep on hover
const SHINE_VARIANTS = new Set([
    'primary',
    'glow',
    'secondary',
    'glass',
    'danger',
    'success',
    'warning',
]);

const Button = React.forwardRef(function Button(
    {
        className,
        variant = 'primary',
        size = 'md',
        fullWidth,
        asChild = false,
        isLoading = false,
        leftIcon: LeftIcon = null,
        rightIcon: RightIcon = null,
        rtlFlipRightIcon = false,
        ripple = true,
        disabled,
        onClick,
        children,
        ...props
    },
    ref
) {
    const [ripples, setRipples] = React.useState([]);

    const handleClick = (event) => {
        if (disabled || isLoading) return;

        if (ripple && variant !== 'link') {
            const rect = event.currentTarget.getBoundingClientRect();
            const diameter = Math.max(rect.width, rect.height);
            const x = event.clientX - rect.left - diameter / 2;
            const y = event.clientY - rect.top - diameter / 2;
            const id = Date.now() + Math.random();

            setRipples((prev) => [...prev, { id, x, y, size: diameter }]);
            window.setTimeout(() => {
                setRipples((prev) => prev.filter((item) => item.id !== id));
            }, 600);
        }

        onClick?.(event);
    };

    // When wrapping a <Link> with asChild, keep Slot single-child compliant
    if (asChild) {
        return (
            <Slot
                ref={ref}
                className={cn(
                    buttonVariants({ variant, size, fullWidth }),
                    'hover:-translate-y-0.5 active:scale-[0.95]',
                    className
                )}
                {...props}
            >
                {children}
            </Slot>
        );
    }

    const showShine = SHINE_VARIANTS.has(variant) && !disabled && !isLoading;
    const isLightFill = variant === 'primary' || variant === 'glow';

    return (
        <motion.button
            ref={ref}
            type={props.type || 'button'}
            disabled={disabled || isLoading}
            onClick={handleClick}
            whileHover={disabled || isLoading || variant === 'link' ? undefined : { y: -2 }}
            whileTap={disabled || isLoading || variant === 'link' ? undefined : { scale: 0.94, y: 0 }}
            transition={{ type: 'spring', stiffness: 450, damping: 24 }}
            className={cn(buttonVariants({ variant, size, fullWidth }), className)}
            {...props}
        >
            {/* Diagonal light sweep on hover */}
            {showShine && (
                <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -translate-x-[120%] bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[120%] rtl:translate-x-[120%] rtl:group-hover:-translate-x-[120%]"
                />
            )}

            {/* Expanding click ripple */}
            {ripples.map((r) => (
                <span
                    key={r.id}
                    aria-hidden="true"
                    style={{
                        left: r.x,
                        top: r.y,
                        width: r.size,
                        height: r.size,
                    }}
                    className={cn(
                        'pointer-events-none absolute animate-ping rounded-full opacity-40',
                        isLightFill ? 'bg-black/30' : 'bg-[#a9f542]/45'
                    )}
                />
            ))}

            {/* Content */}
            <span className="relative z-10 inline-flex items-center justify-center gap-2">
                {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                    LeftIcon && (
                        <LeftIcon className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-110" />
                    )
                )}

                {children}

                {!isLoading && RightIcon && (
                    <RightIcon
                        className={cn(
                            'h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1',
                            rtlFlipRightIcon && 'rtl:rotate-180 rtl:group-hover:-translate-x-1'
                        )}
                    />
                )}
            </span>
        </motion.button>
    );
});

export { Button };
export default Button;
