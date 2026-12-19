'use client';

import * as React from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'framer-motion';

// import { Check, ChevronDown, Search } from 'lucide-react';



const baseControlClass = [
    'w-full rounded-xl border border-white/12 bg-white/[0.03] px-4 py-3 text-sm text-white',
    'placeholder:text-zinc-500 ',
    'transition-all duration-200',
    'hover:border-white/25 hover:bg-white/[0.05]',
    'focus:border-[#a9f542]/70 focus:bg-[#a9f542]/[0.03] focus:outline-none focus:ring-2 focus:ring-[#a9f542]/15',
    'disabled:cursor-not-allowed disabled:opacity-50',
].join(' ');

export function FieldWrapper({
    label,
    htmlFor,
    error,
    hint,
    required = false,
    className = '',
    children,
}) {
    return (
        <div className={cn('space-y-2', className)}>
            {label && (
                <label
                    htmlFor={htmlFor}
                    className="flex items-center gap-1 text-xs font-medium tracking-wide text-zinc-200"
                >
                    <span>{label}</span>
                    {required && <span className="text-[#a9f542]">*</span>}
                </label>
            )}
            {children}
            {error ? (
                <p className="text-[11px] text-red-400">{error}</p>
            ) : (
                hint && <p className="text-[11px] text-zinc-500">{hint}</p>
            )}
        </div>
    );
}

export const TextInput = React.forwardRef(function TextInput(
    {
        label,
        id,
        name,
        error,
        hint,
        required,
        leftIcon: LeftIcon = null,
        className = '',
        wrapperClassName = '',
        ...props
    },
    ref
) {
    const inputId = id || name;

    return (
        <FieldWrapper
            label={label}
            htmlFor={inputId}
            error={error}
            hint={hint}
            required={required}
            className={wrapperClassName}
        >
            <div className="relative flex items-center">
                {LeftIcon && (
                    <LeftIcon className="pointer-events-none absolute start-3.5 h-4 w-4 text-zinc-500 transition-colors" />
                )}
                <input
                    ref={ref}
                    id={inputId}
                    name={name}
                    required={required}
                    className={cn(
                        baseControlClass,
                        LeftIcon && 'ps-10',
                        error && 'border-red-500/60 focus:border-red-400 focus:ring-red-500/15',
                        className
                    )}
                    {...props}
                />
            </div>
        </FieldWrapper>
    );
});

export const TextArea = React.forwardRef(function TextArea(
    {
        label,
        id,
        name,
        error,
        hint,
        required,
        rows = 4,
        className = '',
        wrapperClassName = '',
        ...props
    },
    ref
) {
    const inputId = id || name;

    return (
        <FieldWrapper
            label={label}
            htmlFor={inputId}
            error={error}
            hint={hint}
            required={required}
            className={wrapperClassName}
        >
            <textarea
                ref={ref}
                id={inputId}
                name={name}
                rows={rows}
                required={required}
                className={cn(
                    baseControlClass,
                    'resize-none leading-relaxed',
                    error && 'border-red-500/60 focus:border-red-400 focus:ring-red-500/15',
                    className
                )}
                {...props}
            />
        </FieldWrapper>
    );
});


export function SelectInput({
    label,
    id,
    name,
    error,
    hint,
    required = false,
    placeholder = 'Select an option',
    options = [],
    value,
    onChange,
    leftIcon: LeftIcon = null,
    searchable = false,
    disabled = false,
    className = '',
    wrapperClassName = '',
}) {
    const inputId = id || name;
    const [open, setOpen] = React.useState(false);
    const [query, setQuery] = React.useState('');
    const containerRef = React.useRef(null);

    // Normalize string options into { value, label, description?, icon? }
    const normalized = React.useMemo(
        () =>
            options.map((opt) =>
                typeof opt === 'string' ? { value: opt, label: opt } : opt
            ),
        [options]
    );

    const selected = normalized.find((opt) => opt.value === value) || null;

    const filtered = React.useMemo(() => {
        if (!searchable || !query.trim()) return normalized;
        const q = query.toLowerCase();
        return normalized.filter(
            (opt) =>
                opt.label.toLowerCase().includes(q) ||
                opt.description?.toLowerCase().includes(q)
        );
    }, [normalized, query, searchable]);

    // Close on outside click or Escape
    React.useEffect(() => {
        if (!open) return;

        const handleClickOutside = (e) => {
            if (containerRef.current && !containerRef.current.contains(e.target)) {
                setOpen(false);
            }
        };

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') setOpen(false);
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [open]);

    const handleSelect = (optValue) => {
        onChange?.({ target: { name, value: optValue, type: 'select-one' } });
        setOpen(false);
        setQuery('');
    };

    return (
        <FieldWrapper
            label={label}
            htmlFor={inputId}
            error={error}
            hint={hint}
            required={required}
            className={wrapperClassName}
        >
            <div ref={containerRef} className="relative">
                {/* Hidden native input for required form validation */}
                <input type="hidden" name={name} value={value || ''} required={required} />

                {/* Trigger Button */}
                <button
                    id={inputId}
                    type="button"
                    disabled={disabled}
                    aria-haspopup="listbox"
                    aria-expanded={open}
                    onClick={() => !disabled && setOpen((prev) => !prev)}
                    className={cn(
                        baseControlClass,
                        'flex cursor-pointer items-center justify-between gap-2 text-start',
                        LeftIcon && 'ps-10',
                        open && 'border-[#a9f542]/70 bg-[#a9f542]/[0.04] ring-2 ring-[#a9f542]/15',
                        error && 'border-red-500/60 focus:border-red-400 focus:ring-red-500/15',
                        className
                    )}
                >
                    {LeftIcon && (
                        <LeftIcon className="pointer-events-none absolute start-3.5 h-4 w-4 text-zinc-500" />
                    )}

                    <span
                        className={cn(
                            'truncate',
                            selected ? 'text-white' : 'text-zinc-500'
                        )}
                    >
                        {selected ? selected.label : placeholder}
                    </span>

                    <ChevronDown
                        className={cn(
                            'h-4 w-4 shrink-0 text-zinc-500 transition-transform duration-200',
                            open && 'rotate-180 text-[#a9f542]'
                        )}
                    />
                </button>

                {/* Animated Dropdown Menu */}
                <AnimatePresence>
                    {open && (
                        <motion.div
                            role="listbox"
                            initial={{ opacity: 0, y: -6, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -6, scale: 0.98 }}
                            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                            className="absolute z-50 mt-2 w-full overflow-hidden rounded-xl border border-white/15 bg-[#0f130e]/95 p-1.5 shadow-[0_18px_45px_-12px_rgba(0,0,0,0.85)] backdrop-blur-xl"
                        >
                            {searchable && (
                                <div className="relative mb-1.5 border-b border-white/10 pb-1.5">
                                    <Search className="pointer-events-none absolute start-3 top-2.5 h-3.5 w-3.5 text-zinc-500" />
                                    <input
                                        type="text"
                                        value={query}
                                        onChange={(e) => setQuery(e.target.value)}
                                        placeholder="Search..."
                                        autoFocus
                                        className="w-full rounded-lg bg-white/[0.04] py-1.5 ps-8 pe-3 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-[#a9f542]/40"
                                    />
                                </div>
                            )}

                            <ul className="max-h-60 space-y-0.5 overflow-y-auto">
                                {filtered.length === 0 ? (
                                    <li className="px-3 py-2.5 text-center text-xs text-zinc-500">
                                        No options found
                                    </li>
                                ) : (
                                    filtered.map((opt) => {
                                        const isSelected = opt.value === value;
                                        const OptIcon = opt.icon || null;

                                        return (
                                            <li key={opt.value}>
                                                <button
                                                    type="button"
                                                    role="option"
                                                    aria-selected={isSelected}
                                                    onClick={() => handleSelect(opt.value)}
                                                    className={cn(
                                                        'flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-start text-sm transition-colors duration-150',
                                                        isSelected
                                                            ? 'bg-[#a9f542]/12 text-[#b8ff57]'
                                                            : 'text-zinc-200 hover:bg-white/[0.06] hover:text-white'
                                                    )}
                                                >
                                                    <span className="flex min-w-0 items-center gap-2.5">
                                                        {OptIcon && (
                                                            <OptIcon className="h-4 w-4 shrink-0 opacity-80" />
                                                        )}
                                                        <span className="flex flex-col truncate">
                                                            <span className="truncate font-medium">
                                                                {opt.label}
                                                            </span>
                                                            {opt.description && (
                                                                <span className="truncate text-[11px] text-zinc-500">
                                                                    {opt.description}
                                                                </span>
                                                            )}
                                                        </span>
                                                    </span>

                                                    {isSelected && (
                                                        <Check className="h-4 w-4 shrink-0 text-[#a9f542]" />
                                                    )}
                                                </button>
                                            </li>
                                        );
                                    })
                                )}
                            </ul>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </FieldWrapper>
    );
}


export function CheckboxField({
    label,
    id,
    name,
    className = '',
    ...props
}) {
    const inputId = id || name;

    return (
        <label
            htmlFor={inputId}
            className={cn(
                'inline-flex cursor-pointer items-center gap-2.5 text-xs text-zinc-400 transition-colors hover:text-zinc-200',
                className
            )}
        >
            <input
                id={inputId}
                name={name}
                type="checkbox"
                className="h-4 w-4 rounded border border-white/25 bg-white/[0.03] accent-[#a9f542]"
                {...props}
            />
            <span>{label}</span>
        </label>
    );
}
