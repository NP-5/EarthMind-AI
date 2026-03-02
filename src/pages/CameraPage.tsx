import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Camera, Upload, Loader2, Leaf } from 'lucide-react';
import { toast } from 'sonner';
import ReactMarkdown from 'react-markdown';
import { getSDGIcon } from '@/lib/sdg';

interface AnalysisResult {
  issue: string;
  sdg_number: number;
  sdg_name: string;
  explanation: string;
  action: string;
}

export default function CameraPage() {
  const { t } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imageData, setImageData] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5MB');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = (reader.result as string).split(',')[1];
      setImageData(base64);
      setResult(null);
    };
    reader.readAsDataURL(file);
  };

  const analyzeImage = async () => {
    if (!imageData) return;
    setAnalyzing(true);
    try {
      const { data, error } = await supabase.functions.invoke('analyze-image', {
        body: { image: imageData },
      });
      if (error) throw error;
      setResult(data);
    } catch (err: any) {
      toast.error(err.message || 'Analysis failed');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="pb-24 px-4 pt-6 safe-top">
      <h1 className="text-2xl font-display font-bold mb-2">{t('camera.title')}</h1>
      <p className="text-muted-foreground text-sm mb-6">
        Capture or upload an environmental photo for AI analysis
      </p>

      {/* Upload area */}
      {!imageData ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="border-2 border-dashed border-border rounded-2xl p-12 text-center bg-card"
        >
          <Leaf className="w-12 h-12 text-primary mx-auto mb-4 animate-float" />
          <p className="text-muted-foreground mb-6">Take a photo of your surroundings</p>
          <div className="flex flex-col gap-3">
            <Button onClick={() => fileInputRef.current?.click()} className="gap-2">
              <Camera className="w-4 h-4" />
              {t('camera.capture')}
            </Button>
            <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="gap-2">
              <Upload className="w-4 h-4" />
              {t('camera.upload')}
            </Button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileSelect}
            className="hidden"
          />
        </motion.div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
          <Card className="overflow-hidden bg-card">
            <img
              src={`data:image/jpeg;base64,${imageData}`}
              alt="Captured environment"
              className="w-full h-48 object-cover"
            />
          </Card>

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => {
                setImageData(null);
                setResult(null);
              }}
              className="flex-1"
            >
              Retake
            </Button>
            <Button onClick={analyzeImage} disabled={analyzing} className="flex-1 gap-2">
              {analyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {t('camera.analyzing')}
                </>
              ) : (
                'Analyze 🔍'
              )}
            </Button>
          </div>

          {/* Analysis Result */}
          {result && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="p-5 bg-card">
                <h3 className="font-display font-bold text-lg mb-3">{t('camera.result')}</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{getSDGIcon(result.sdg_number)}</span>
                    <div>
                      <p className="font-semibold">SDG {result.sdg_number}: {result.sdg_name}</p>
                      <p className="text-sm text-muted-foreground">{result.issue}</p>
                    </div>
                  </div>
                  <div className="bg-muted p-3 rounded-lg text-sm">
                    <ReactMarkdown>{result.explanation}</ReactMarkdown>
                  </div>
                  <div className="bg-primary/10 p-3 rounded-lg text-sm">
                    <p className="font-medium text-primary mb-1">💡 Suggested Action:</p>
                    <p>{result.action}</p>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}
        </motion.div>
      )}
    </div>
  );
}
