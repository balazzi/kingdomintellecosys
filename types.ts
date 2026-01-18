
export enum SpiritualCategory {
  HEALING = 'healing',
  PROSPERITY = 'prosperity',
  MIND_BODY = 'mind_body',
  DEEP_SCROLLS = 'deep_scrolls',
  INVOCATION = 'invocation',
  HOLY_SPIRIT = 'holy_spirit',
  CAREER_BREAKTHROUGH = 'career_breakthrough'
}

export interface PrayerResponse {
  scripture: string;
  prayer: string;
  interpretation: string;
  action_steps: string[];
}

export interface SpiritualMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface Language {
  code: string;
  name: string;
  flag: string;
}

export const LANGUAGES: Language[] = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'fr', name: 'French', flag: '🇫🇷' },
  { code: 'es', name: 'Spanish', flag: '🇪🇸' },
  { code: 'de', name: 'German', flag: '🇩🇪' },
  { code: 'it', name: 'Italian', flag: '🇮🇹' },
  { code: 'pt', name: 'Portuguese', flag: '🇵🇹' },
  { code: 'ru', name: 'Russian', flag: '🇷🇺' },
  { code: 'ja', name: 'Japanese', flag: '🇯🇵' },
  { code: 'ko', name: 'Korean', flag: '🇰🇷' },
  { code: 'zh', name: 'Chinese', flag: '🇨🇳' },
  { code: 'ewe', name: 'Ewe', flag: '🇬🇭' }
];
