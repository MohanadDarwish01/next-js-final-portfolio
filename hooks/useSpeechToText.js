'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export function useSpeechToText({ lang = 'en-US', onResult } = {}) {
    const recognitionRef = useRef(null);
    const onResultRef = useRef(onResult);
    const [isListening, setIsListening] = useState(false);
    const [isSupported, setIsSupported] = useState(false);

    // Always keep the latest callback without restarting recognition
    useEffect(() => {
        onResultRef.current = onResult;
    }, [onResult]);

    useEffect(() => {
        const SpeechRecognition =
            typeof window !== 'undefined' &&
            (window.SpeechRecognition || window.webkitSpeechRecognition);

        setIsSupported(Boolean(SpeechRecognition));
        if (!SpeechRecognition) return;

        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = lang;

        recognition.onresult = (event) => {
            let finalChunk = '';

            for (let i = event.resultIndex; i < event.results.length; i += 1) {
                if (event.results[i].isFinal) {
                    finalChunk += event.results[i][0].transcript;
                }
            }

            if (finalChunk.trim()) {
                onResultRef.current?.(finalChunk.trim());
            }
        };

        recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            setIsListening(false);
        };

        recognition.onend = () => {
            setIsListening(false);
        };

        recognitionRef.current = recognition;

        return () => {
            try {
                recognition.stop();
            } catch {
                // Ignore if already stopped
            }
        };
    }, [lang]);

    const toggle = useCallback(() => {
        const recognition = recognitionRef.current;
        if (!recognition) return;

        if (isListening) {
            recognition.stop();
            setIsListening(false);
        } else {
            try {
                recognition.lang = lang;
                recognition.start();
                setIsListening(true);
            } catch (err) {
                console.error('Could not start speech recognition:', err);
            }
        }
    }, [isListening, lang]);

    return { isListening, isSupported, toggle };
}
