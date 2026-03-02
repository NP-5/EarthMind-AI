import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Camera, CheckCircle2, Zap } from 'lucide-react';
import { getSDGIcon, getSDGColor } from '@/lib/sdg';

export default function QuestsPage() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<'daily' | 'weekly'>('daily');

  const { data: quests } = useQuery({
    queryKey: ['quests', filter],
    queryFn: async () => {
      const { data } = await supabase
        .from('quests')
        .select('*')
        .eq('is_active', true)
        .eq('quest_type', filter);
      return data || [];
    },
  });

  const { data: logs } = useQuery({
    queryKey: ['quest-logs'],
    queryFn: async () => {
      if (!user) return [];
      const { data } = await supabase
        .from('quest_logs')
        .select('*')
        .eq('user_id', user.id);
      return data || [];
    },
    enabled: !!user,
  });

  const startQuest = useMutation({
    mutationFn: async (questId: string) => {
      if (!user) throw new Error('Not authenticated');
      const { error } = await supabase.from('quest_logs').insert({
        user_id: user.id,
        quest_id: questId,
        status: 'in_progress' as const,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quest-logs'] });
      toast.success('Quest started! 🚀');
    },
    onError: (err: any) => toast.error(err.message),
  });

  const getQuestStatus = (questId: string) => {
    return logs?.find((l) => l.quest_id === questId)?.status;
  };

  return (
    <div className="pb-24 px-4 pt-6 safe-top">
      <h1 className="text-2xl font-display font-bold mb-4">{t('nav.quests')}</h1>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6">
        {(['daily', 'weekly'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              filter === f
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground'
            }`}
          >
            {t(`quest.${f}`)}
          </button>
        ))}
      </div>

      {/* Quest List */}
      <div className="space-y-4">
        <AnimatePresence mode="popLayout">
          {quests?.map((quest, i) => {
            const status = getQuestStatus(quest.id);
            const isCompleted = status === 'completed';
            const isInProgress = status === 'in_progress';

            return (
              <motion.div
                key={quest.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                layout
              >
                <Card className={`p-4 bg-card ${isCompleted ? 'opacity-60' : ''}`}>
                  <div className="flex items-start gap-3">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0"
                      style={{ backgroundColor: getSDGColor(quest.sdg_number) + '20' }}
                    >
                      {getSDGIcon(quest.sdg_number)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-foreground">{quest.title}</h3>
                        {isCompleted && <CheckCircle2 className="w-4 h-4 text-primary" />}
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{quest.description}</p>
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="secondary" className="text-xs">
                          SDG {quest.sdg_number}
                        </Badge>
                        <Badge variant="outline" className="text-xs capitalize">
                          {quest.difficulty}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          <Zap className="w-3 h-3 mr-1" /> {quest.xp_reward} XP
                        </Badge>
                        {quest.requires_photo && (
                          <Badge variant="outline" className="text-xs">
                            <Camera className="w-3 h-3 mr-1" /> {t('quest.photo_required')}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  {!isCompleted && !isInProgress && (
                    <Button
                      size="sm"
                      className="mt-3 w-full"
                      onClick={() => startQuest.mutate(quest.id)}
                      disabled={startQuest.isPending}
                    >
                      {t('quest.start')}
                    </Button>
                  )}
                  {isInProgress && (
                    <Badge className="mt-3 bg-earth-amber text-secondary-foreground">In Progress</Badge>
                  )}
                </Card>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
