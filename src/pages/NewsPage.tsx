import React from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getSDGIcon, getSDGColor } from '@/lib/sdg';
import { Newspaper, ExternalLink } from 'lucide-react';

export default function NewsPage() {
  const { t } = useLanguage();

  const { data: articles } = useQuery({
    queryKey: ['news'],
    queryFn: async () => {
      const { data } = await supabase
        .from('news_articles')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });
      return data || [];
    },
  });

  return (
    <div className="pb-24 px-4 pt-6 safe-top">
      <div className="flex items-center gap-2 mb-6">
        <Newspaper className="w-6 h-6 text-primary" />
        <h1 className="text-2xl font-display font-bold">{t('news.title')}</h1>
      </div>

      <div className="space-y-4">
        {articles?.map((article, i) => (
          <motion.div
            key={article.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Card className="p-4 bg-card">
              <div className="flex items-start gap-3">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center text-xl shrink-0"
                  style={{ backgroundColor: getSDGColor(article.sdg_number) + '20' }}
                >
                  {getSDGIcon(article.sdg_number)}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-foreground text-sm mb-1">{article.title}</h3>
                  <p className="text-xs text-muted-foreground mb-2 line-clamp-3">{article.summary}</p>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-xs">
                      SDG {article.sdg_number}
                    </Badge>
                    <span className="text-xs text-muted-foreground">{article.sdg_name}</span>
                  </div>
                </div>
              </div>
              {article.source_url && (
                <a
                  href={article.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 mt-3 text-xs text-primary hover:underline"
                >
                  <ExternalLink className="w-3 h-3" />
                  {t('news.read_more')}
                </a>
              )}
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
