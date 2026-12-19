import {
    Activity,
    Gem,
    Handshake,
    HeartPulse,
    Scale,
    Sparkles,
    Stethoscope,
} from 'lucide-react';

export const ICON_MAP = {
    'heart-pulse': HeartPulse,
    stethoscope: Stethoscope,
    handshake: Handshake,
    gem: Gem,
    activity: Activity,
    scale: Scale,
};

export function getClientIcon(iconKey) {
    return ICON_MAP[iconKey] || Sparkles;
}
