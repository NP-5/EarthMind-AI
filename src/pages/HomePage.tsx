import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Flame, Star, TrendingUp, MessageCircle, Zap, WifiOff } from 'lucide-react';
import { getLevelName, xpForNextLevel, getSDGIcon } from '@/lib/sdg';

export default function HomePage() {
  const { profile } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const isOnline = navigator.onLine;

  const { data: quests } = useQuery({
    queryKey: ['daily-quests'],
    queryFn: async () => {
      const { data } = await supabase
        .from('quests')
        .select('*')
        .eq('is_active', true)
        .eq('quest_type', 'daily')
        .limit(3);
      return data || [];
    },
  });

  const xpNeeded = xpForNextLevel(profile?.level || 1);
  const xpProgress = ((profile?.xp || 0) / xpNeeded) * 100;

  return (
    <div className="pb-24 px-4 pt-6 safe-top">
      {/* Greeting */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-muted-foreground text-sm">{t('home.greeting')},</p>
            <h1 className="text-2xl font-display font-bold text-foreground">
              {profile?.display_name || 'Explorer'} 👋
            </h1>
          </div>
          {!isOnline && (
            <div className="flex items-center gap-1 bg-secondary/50 px-3 py-1 rounded-full text-xs">
              <WifiOff className="w-3 h-3" />
              {t('home.offline')}
            </div>
          )}
        </div>
      </motion.div>

      {/* Stats Row */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-3 gap-3 mb-6"
      >
        <Card className="p-3 text-center bg-card">
          <Flame className="w-5 h-5 text-earth-coral mx-auto mb-1" />
          <p className="text-xl font-bold font-display">{profile?.streak_days || 0}</p>
          <p className="text-xs text-muted-foreground">{t('home.streak')}</p>
        </Card>
        <Card className="p-3 text-center bg-card">
          <Star className="w-5 h-5 text-earth-amber mx-auto mb-1" />
          <p className="text-xl font-bold font-display">{t('home.level')} {profile?.level || 1}</p>
          <p className="text-xs text-muted-foreground">{getLevelName(profile?.level || 1)}</p>
        </Card>
        <Card className="p-3 text-center bg-card">
          <Zap className="w-5 h-5 text-primary mx-auto mb-1" />
          <p className="text-xl font-bold font-display">{profile?.xp || 0}</p>
          <p className="text-xs text-muted-foreground">{t('home.xp')}</p>
        </Card>
      </motion.div>

      {/* XP Progress */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
        <Card className="p-4 mb-6 bg-card">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-muted-foreground">{t('home.level')} {profile?.level || 1}</span>
            <span className="text-muted-foreground">{profile?.xp || 0} / {xpNeeded} XP</span>
          </div>
          <Progress value={Math.min(xpProgress, 100)} className="h-2" />
        </Card>
      </motion.div>

      {/* Talk to Eco Guy */}
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }}>
        <Button
          onClick={() => navigate('/chat')}
          className="w-full mb-6 h-14 text-base font-display bg-primary hover:bg-primary/90"
        >
          <MessageCircle className="w-5 h-5 mr-2" />
          {t('home.talk_eco')}
        </Button>
      </motion.div>

      {/* Daily Quests */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-display font-semibold">{t('home.daily_quests')}</h2>
          <button onClick={() => navigate('/quests')} className="text-sm text-primary font-medium">
            See all →
          </button>
        </div>
        <div className="space-y-3">
          {quests?.map((quest, i) => (
            <motion.div
              key={quest.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + i * 0.1 }}
            >
              <Card
                className="p-4 flex items-center gap-3 cursor-pointer hover:border-primary/30 transition-colors bg-card"
                onClick={() => navigate('/quests')}
              >
                <span className="text-2xl">{getSDGIcon(quest.sdg_number)}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-foreground truncate">{quest.title}</p>
                  <p className="text-xs text-muted-foreground">SDG {quest.sdg_number} · +{quest.xp_reward} XP</p>
                </div>
                <TrendingUp className="w-4 h-4 text-muted-foreground" />
              </Card>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
