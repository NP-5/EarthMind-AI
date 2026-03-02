import React from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { LogOut, Star, Trophy, Target, Zap } from 'lucide-react';
import { getLevelName, xpForNextLevel, getSDGIcon } from '@/lib/sdg';

export default function ProfilePage() {
  const { profile, signOut } = useAuth();
  const { t } = useLanguage();

  const { data: badges } = useQuery({
    queryKey: ['user-badges'],
    queryFn: async () => {
      if (!profile) return [];
      const { data } = await supabase
        .from('user_badges')
        .select('*, badges(*)')
        .eq('user_id', profile.user_id);
      return data || [];
    },
    enabled: !!profile,
  });

  const { data: allBadges } = useQuery({
    queryKey: ['all-badges'],
    queryFn: async () => {
      const { data } = await supabase.from('badges').select('*');
      return data || [];
    },
  });

  const { data: completedQuests } = useQuery({
    queryKey: ['completed-quests'],
    queryFn: async () => {
      if (!profile) return [];
      const { data } = await supabase
        .from('quest_logs')
        .select('*, quests(*)')
        .eq('user_id', profile.user_id)
        .eq('status', 'completed')
        .order('completed_at', { ascending: false })
        .limit(10);
      return data || [];
    },
    enabled: !!profile,
  });

  const xpNeeded = xpForNextLevel(profile?.level || 1);
  const earnedBadgeIds = new Set(badges?.map((b: any) => b.badge_id));

  return (
    <div className="pb-24 px-4 pt-6 safe-top">
      {/* Profile Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="p-6 text-center mb-6 bg-card">
          <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-primary/10 flex items-center justify-center">
            <span className="text-3xl">🌱</span>
          </div>
          <h2 className="text-xl font-display font-bold">{profile?.display_name || 'Explorer'}</h2>
          <p className="text-sm text-muted-foreground">{getLevelName(profile?.level || 1)}</p>

          <div className="grid grid-cols-3 gap-4 mt-4">
            <div className="text-center">
              <Zap className="w-4 h-4 text-primary mx-auto mb-1" />
              <p className="font-bold">{profile?.xp || 0}</p>
              <p className="text-xs text-muted-foreground">{t('home.xp')}</p>
            </div>
            <div className="text-center">
              <Star className="w-4 h-4 text-earth-amber mx-auto mb-1" />
              <p className="font-bold">{profile?.level || 1}</p>
              <p className="text-xs text-muted-foreground">{t('home.level')}</p>
            </div>
            <div className="text-center">
              <Target className="w-4 h-4 text-earth-coral mx-auto mb-1" />
              <p className="font-bold">{profile?.streak_days || 0}</p>
              <p className="text-xs text-muted-foreground">{t('home.streak')}</p>
            </div>
          </div>

          <div className="mt-4">
            <div className="flex justify-between text-xs text-muted-foreground mb-1">
              <span>{t('home.level')} {profile?.level || 1}</span>
              <span>{profile?.xp || 0} / {xpNeeded} XP</span>
            </div>
            <Progress value={Math.min(((profile?.xp || 0) / xpNeeded) * 100, 100)} className="h-2" />
          </div>
        </Card>
      </motion.div>

      {/* Badges */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
        <h3 className="font-display font-semibold text-lg mb-3 flex items-center gap-2">
          <Trophy className="w-5 h-5 text-earth-amber" />
          {t('profile.badges')}
        </h3>
        <div className="grid grid-cols-4 gap-3 mb-6">
          {allBadges?.map((badge) => {
            const earned = earnedBadgeIds.has(badge.id);
            return (
              <div
                key={badge.id}
                className={`text-center p-2 rounded-xl ${earned ? 'bg-primary/10' : 'bg-muted opacity-40'}`}
              >
                <span className="text-2xl block mb-1">{badge.icon}</span>
                <p className="text-xs font-medium truncate">{badge.name}</p>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* Quest History */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
        <h3 className="font-display font-semibold text-lg mb-3">{t('profile.history')}</h3>
        {completedQuests && completedQuests.length > 0 ? (
          <div className="space-y-2 mb-6">
            {completedQuests.map((log: any) => (
              <Card key={log.id} className="p-3 flex items-center gap-3 bg-card">
                <span className="text-xl">{getSDGIcon(log.quests?.sdg_number || 1)}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{log.quests?.title || 'Quest'}</p>
                  <p className="text-xs text-muted-foreground">+{log.xp_earned} XP</p>
                </div>
                <Badge variant="secondary" className="text-xs">✓</Badge>
              </Card>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground mb-6">No completed quests yet. Start your journey!</p>
        )}
      </motion.div>

      {/* Logout */}
      <Button variant="outline" onClick={signOut} className="w-full gap-2">
        <LogOut className="w-4 h-4" />
        {t('profile.logout')}
      </Button>
    </div>
  );
}
