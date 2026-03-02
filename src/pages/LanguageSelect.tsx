import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Language, LANGUAGE_LABELS } from '@/lib/i18n';
import { useLanguage } from '@/contexts/LanguageContext';
import { Globe } from 'lucide-react';

const LANGUAGES: Language[] = ['en', 'hi', 'ta', 'te'];
const FLAGS: Record<Language, string> = { en: '🇬🇧', hi: '🇮🇳', ta: '🇮🇳', te: '🇮🇳' };

export default function LanguageSelect({ onComplete }: { onComplete: () => void }) {
  const { setLang } = useLanguage();
  const [selected, setSelected] = useState<Language | null>(null);

  const handleSelect = (lang: Language) => {
    setSelected(lang);
    setLang(lang);
    setTimeout(onComplete, 400);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10"
      >
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-primary/10 flex items-center justify-center">
          <Globe className="w-10 h-10 text-primary" />
        </div>
        <h1 className="text-3xl font-display font-bold text-foreground mb-2">EarthMind AI</h1>
        <p className="text-muted-foreground text-lg">Choose your language</p>
      </motion.div>

      <div className="grid grid-cols-2 gap-4 w-full max-w-sm">
        {LANGUAGES.map((lang, i) => (
          <motion.button
            key={lang}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            onClick={() => handleSelect(lang)}
            className={`p-5 rounded-xl border-2 transition-all text-center ${
              selected === lang
                ? 'border-primary bg-primary/10 scale-105'
                : 'border-border bg-card hover:border-primary/50'
            }`}
          >
            <span className="text-3xl mb-2 block">{FLAGS[lang]}</span>
            <span className="font-display font-semibold text-foreground">{LANGUAGE_LABELS[lang]}</span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
