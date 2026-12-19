'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
    FileText,
    Mic,
    Pause,
    Play,
    Square,
    Trash2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { FieldWrapper, TextArea } from './FormField';

function formatDuration(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function VoiceMessageField({
    label,
    required = false,
    error,
    hint,
    name = 'message',
    placeholder,
    rows = 4,
    textValue = '',
    onTextChange,
    audioFile = null,
    onAudioChange,
    mode = 'text', // 'text' | 'voice'
    onModeChange,
    labels = {
        textTab: 'Write Text',
        voiceTab: 'Voice Note',
        startRecording: 'Tap to record voice message',
        recording: 'Recording...',
        stop: 'Stop',
        ready: 'Voice note ready',
        remove: 'Delete recording',
        micError: 'Microphone access denied. Please allow permission.',
        maxReached: 'Max duration (2:00) reached',
    },
    maxDuration = 120,
    className = '',
}) {
    const mediaRecorderRef = useRef(null);
    const streamRef = useRef(null);
    const chunksRef = useRef([]);
    const timerRef = useRef(null);
    const audioRef = useRef(null);

    const [isRecording, setIsRecording] = useState(false);
    const [elapsed, setElapsed] = useState(0);
    const [audioUrl, setAudioUrl] = useState(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [micError, setMicError] = useState('');

    // Create/revoke object URL whenever audioFile changes
    useEffect(() => {
        if (!audioFile) {
            setAudioUrl(null);
            setIsPlaying(false);
            return;
        }
        const url = URL.createObjectURL(audioFile);
        setAudioUrl(url);
        return () => URL.revokeObjectURL(url);
    }, [audioFile]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            window.clearInterval(timerRef.current);
            if (streamRef.current) {
                streamRef.current.getTracks().forEach((t) => t.stop());
            }
        };
    }, []);

    const stopRecording = () => {
        window.clearInterval(timerRef.current);
        if (
            mediaRecorderRef.current &&
            mediaRecorderRef.current.state !== 'inactive'
        ) {
            mediaRecorderRef.current.stop();
        }
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((t) => t.stop());
            streamRef.current = null;
        }
        setIsRecording(false);
    };

    const startRecording = async () => {
        setMicError('');
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;

            const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
                ? 'audio/webm;codecs=opus'
                : MediaRecorder.isTypeSupported('audio/webm')
                    ? 'audio/webm'
                    : 'audio/mp4';

            const recorder = new MediaRecorder(stream, { mimeType });
            chunksRef.current = [];

            recorder.ondataavailable = (e) => {
                if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
            };

            recorder.onstop = () => {
                const blob = new Blob(chunksRef.current, { type: mimeType });
                const ext = mimeType.includes('mp4') ? 'm4a' : 'webm';
                const file = new File([blob], `voice-note-${Date.now()}.${ext}`, {
                    type: mimeType,
                });
                onAudioChange?.(file);
            };

            recorder.start();
            mediaRecorderRef.current = recorder;
            setElapsed(0);
            setIsRecording(true);

            timerRef.current = window.setInterval(() => {
                setElapsed((prev) => {
                    if (prev + 1 >= maxDuration) {
                        stopRecording();
                        return maxDuration;
                    }
                    return prev + 1;
                });
            }, 1000);
        } catch {
            setMicError(labels.micError);
            setIsRecording(false);
        }
    };

    const handleTogglePlay = () => {
        if (!audioRef.current) return;
        if (isPlaying) {
            audioRef.current.pause();
            setIsPlaying(false);
        } else {
            audioRef.current.play();
            setIsPlaying(true);
        }
    };

    const handleDelete = () => {
        if (audioRef.current) {
            audioRef.current.pause();
        }
        setIsPlaying(false);
        setElapsed(0);
        onAudioChange?.(null);
    };

    const handleSwitchMode = (nextMode) => {
        if (isRecording) stopRecording();
        onModeChange?.(nextMode);
    };

    return (
        <FieldWrapper
            label={label}
            htmlFor={name}
            error={error || micError}
            hint={hint}
            required={required}
            className={className}
        >
            {/* Mode Switcher: Text vs Voice Note */}
            <div className="mb-2 inline-flex rounded-xl border border-white/10 bg-white/[0.03] p-1">
                <button
                    type="button"
                    onClick={() => handleSwitchMode('text')}
                    className={cn(
                        'inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all',
                        mode === 'text'
                            ? 'bg-[#a9f542] text-[#0b0d0a] shadow-[0_0_16px_-4px_rgba(169,245,66,0.5)]'
                            : 'text-zinc-400 hover:text-white'
                    )}
                >
                    <FileText className="h-3.5 w-3.5" />
                    {labels.textTab}
                </button>

                <button
                    type="button"
                    onClick={() => handleSwitchMode('voice')}
                    className={cn(
                        'inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all',
                        mode === 'voice'
                            ? 'bg-[#a9f542] text-[#0b0d0a] shadow-[0_0_16px_-4px_rgba(169,245,66,0.5)]'
                            : 'text-zinc-400 hover:text-white'
                    )}
                >
                    <Mic className="h-3.5 w-3.5" />
                    {labels.voiceTab}
                </button>
            </div>

            {/* Mode Content */}
            <AnimatePresence mode="wait">
                {mode === 'text' ? (
                    <motion.div
                        key="text-mode"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.18 }}
                    >
                        <TextArea
                            id={name}
                            name={name}
                            rows={rows}
                            required={required && mode === 'text'}
                            placeholder={placeholder}
                            value={textValue}
                            onChange={onTextChange}
                        />
                    </motion.div>
                ) : (
                    <motion.div
                        key="voice-mode"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.18 }}
                        className="flex min-h-[120px] flex-col items-center justify-center gap-4 rounded-xl border border-white/12 bg-white/[0.03] p-5 backdrop-blur-sm"
                    >
                        {/* 1. Idle (no recording yet) */}
                        {!isRecording && !audioUrl && (
                            <button
                                type="button"
                                onClick={startRecording}
                                className="group flex cursor-pointer flex-col items-center gap-3 text-center"
                            >
                                <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#a9f542]/40 bg-[#a9f542]/10 text-[#a9f542] transition-all duration-200 group-hover:scale-105 group-hover:bg-[#a9f542]/20 group-hover:shadow-[0_0_24px_-4px_rgba(169,245,66,0.6)]">
                                    <Mic className="h-5 w-5" />
                                </span>
                                <span className="text-xs font-medium text-zinc-300 group-hover:text-white">
                                    {labels.startRecording}
                                </span>
                            </button>
                        )}

                        {/* 2. Recording in progress */}
                        {isRecording && (
                            <div className="flex w-full items-center justify-between gap-4">
                                <div className="flex items-center gap-3">
                                    <span className="relative flex h-3 w-3">
                                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75" />
                                        <span className="relative inline-flex h-3 w-3 rounded-full bg-red-500" />
                                    </span>
                                    <div className="flex flex-col">
                                        <span className="text-xs font-medium text-white">
                                            {labels.recording}
                                        </span>
                                        <span className="font-mono text-[11px] text-[#a9f542] tabular-nums">
                                            {formatDuration(elapsed)} / {formatDuration(maxDuration)}
                                        </span>
                                    </div>
                                </div>

                                {/* Live animated equalizer bars */}
                                <div className="hidden items-center gap-1 sm:flex">
                                    {Array.from({ length: 12 }).map((_, i) => (
                                        <motion.span
                                            key={i}
                                            animate={{ height: ['8px', '22px', '10px'] }}
                                            transition={{
                                                duration: 0.65,
                                                repeat: Infinity,
                                                delay: i * 0.06,
                                                ease: 'easeInOut',
                                            }}
                                            className="w-1 rounded-full bg-[#a9f542]"
                                        />
                                    ))}
                                </div>

                                <button
                                    type="button"
                                    onClick={stopRecording}
                                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-red-500/40 bg-red-500/15 px-3 py-2 text-xs font-medium text-red-300 transition-colors hover:bg-red-500/25"
                                >
                                    <Square className="h-3 w-3 fill-current" />
                                    {labels.stop}
                                </button>
                            </div>
                        )}

                        {/* 3. Recorded preview */}
                        {!isRecording && audioUrl && (
                            <div className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#a9f542]/25 bg-[#a9f542]/[0.05] px-4 py-3">
                                <audio
                                    ref={audioRef}
                                    src={audioUrl}
                                    onEnded={() => setIsPlaying(false)}
                                    className="hidden"
                                />

                                <div className="flex items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={handleTogglePlay}
                                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#a9f542] text-[#0b0d0a] transition-transform hover:scale-105"
                                    >
                                        {isPlaying ? (
                                            <Pause className="h-4 w-4 fill-current" />
                                        ) : (
                                            <Play className="ms-0.5 h-4 w-4 fill-current" />
                                        )}
                                    </button>

                                    <div>
                                        <div className="text-xs font-medium text-white">
                                            {labels.ready}
                                        </div>
                                        <div className="font-mono text-[11px] text-zinc-400 tabular-nums">
                                            {formatDuration(elapsed)}
                                        </div>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleDelete}
                                    aria-label={labels.remove}
                                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/10 text-zinc-400 transition-colors hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-400"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </FieldWrapper>
    );
}

export default VoiceMessageField;
