
-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- App role enum
CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');

-- Supported languages
CREATE TYPE public.app_language AS ENUM ('en', 'hi', 'ta', 'te');

-- Quest difficulty
CREATE TYPE public.quest_difficulty AS ENUM ('easy', 'medium', 'hard');

-- Quest status
CREATE TYPE public.quest_status AS ENUM ('available', 'in_progress', 'completed', 'expired');

-- ===================== PROFILES =====================
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  display_name TEXT NOT NULL DEFAULT '',
  avatar_url TEXT,
  grade TEXT,
  preferred_language app_language NOT NULL DEFAULT 'en',
  xp INTEGER NOT NULL DEFAULT 0,
  level INTEGER NOT NULL DEFAULT 1,
  streak_days INTEGER NOT NULL DEFAULT 0,
  last_active_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', ''));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ===================== USER ROLES =====================
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  role app_role NOT NULL DEFAULT 'user',
  UNIQUE (user_id, role)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE POLICY "Users can view own roles" ON public.user_roles FOR SELECT USING (auth.uid() = user_id);

-- ===================== QUESTS =====================
CREATE TABLE public.quests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  sdg_number INTEGER NOT NULL CHECK (sdg_number BETWEEN 1 AND 17),
  sdg_name TEXT NOT NULL,
  difficulty quest_difficulty NOT NULL DEFAULT 'easy',
  xp_reward INTEGER NOT NULL DEFAULT 10,
  quest_type TEXT NOT NULL DEFAULT 'daily',
  requires_photo BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.quests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Quests are viewable by authenticated users" ON public.quests FOR SELECT TO authenticated USING (true);

-- ===================== QUEST LOGS =====================
CREATE TABLE public.quest_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  quest_id UUID NOT NULL REFERENCES public.quests(id) ON DELETE CASCADE,
  status quest_status NOT NULL DEFAULT 'in_progress',
  photo_url TEXT,
  ai_analysis TEXT,
  xp_earned INTEGER NOT NULL DEFAULT 0,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.quest_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own quest logs" ON public.quest_logs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own quest logs" ON public.quest_logs FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own quest logs" ON public.quest_logs FOR UPDATE USING (auth.uid() = user_id);

-- ===================== BADGES =====================
CREATE TABLE public.badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT '🏆',
  sdg_number INTEGER CHECK (sdg_number BETWEEN 1 AND 17),
  required_xp INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.badges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Badges are viewable by authenticated users" ON public.badges FOR SELECT TO authenticated USING (true);

-- ===================== USER BADGES =====================
CREATE TABLE public.user_badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  badge_id UUID NOT NULL REFERENCES public.badges(id) ON DELETE CASCADE,
  earned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, badge_id)
);
ALTER TABLE public.user_badges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own badges" ON public.user_badges FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own badges" ON public.user_badges FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ===================== CHATBOT LOGS =====================
CREATE TABLE public.chatbot_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  message TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  session_id UUID NOT NULL DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.chatbot_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own chat logs" ON public.chatbot_logs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own chat logs" ON public.chatbot_logs FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ===================== NEWS ARTICLES =====================
CREATE TABLE public.news_articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  sdg_number INTEGER NOT NULL CHECK (sdg_number BETWEEN 1 AND 17),
  sdg_name TEXT NOT NULL,
  source_url TEXT,
  image_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.news_articles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "News viewable by authenticated users" ON public.news_articles FOR SELECT TO authenticated USING (true);

-- ===================== SEED DATA: QUESTS =====================
INSERT INTO public.quests (title, description, sdg_number, sdg_name, difficulty, xp_reward, quest_type, requires_photo) VALUES
('Plant a Sapling', 'Plant a tree sapling in your neighborhood and capture a photo.', 15, 'Life on Land', 'easy', 50, 'daily', true),
('Clean Water Survey', 'Survey a local water source and report its cleanliness.', 6, 'Clean Water and Sanitation', 'medium', 75, 'daily', true),
('Energy Audit', 'Perform an energy audit of your home. List 5 ways to save energy.', 7, 'Affordable and Clean Energy', 'medium', 60, 'weekly', false),
('Plastic Cleanup', 'Collect and dispose of plastic waste in your area.', 14, 'Life Below Water', 'easy', 40, 'daily', true),
('Urban Garden', 'Start a small urban garden with at least 3 plants.', 11, 'Sustainable Cities', 'hard', 100, 'weekly', true),
('Air Quality Check', 'Observe and document air quality in your neighborhood.', 13, 'Climate Action', 'medium', 65, 'daily', true),
('Food Waste Tracker', 'Track food waste in your household for a day.', 12, 'Responsible Consumption', 'easy', 35, 'daily', false),
('Teach a Friend', 'Teach a peer about any SDG and share what they learned.', 4, 'Quality Education', 'easy', 45, 'daily', false);

-- ===================== SEED DATA: BADGES =====================
INSERT INTO public.badges (name, description, icon, sdg_number, required_xp) VALUES
('Green Starter', 'Completed your first quest!', '🌱', NULL, 0),
('Water Guardian', 'Completed 3 water-related quests.', '💧', 6, 150),
('Climate Champion', 'Earned 500 XP on climate quests.', '🌍', 13, 500),
('Education Hero', 'Helped 5 peers learn about SDGs.', '📚', 4, 250),
('Eco Warrior', 'Reached Level 5.', '⚔️', NULL, 1000),
('Tree Hugger', 'Planted 5 trees.', '🌳', 15, 250),
('Clean City Star', 'Completed 10 urban improvement quests.', '🏙️', 11, 500);

-- ===================== SEED DATA: NEWS =====================
INSERT INTO public.news_articles (title, summary, sdg_number, sdg_name, source_url) VALUES
('Global Tree Planting Initiative Reaches 1 Billion Mark', 'A worldwide effort to plant trees has surpassed one billion new trees, contributing to carbon capture and biodiversity.', 15, 'Life on Land', 'https://example.com/tree-planting'),
('Clean Water Access Improves in Rural India', 'New solar-powered filtration systems bring clean water to 500 villages across rural India.', 6, 'Clean Water and Sanitation', 'https://example.com/clean-water'),
('Youth Climate Strikes Drive Policy Changes', 'Student-led climate movements result in new renewable energy policies across 15 countries.', 13, 'Climate Action', 'https://example.com/climate-strikes'),
('AI Helps Track Ocean Plastic Pollution', 'Machine learning algorithms now detect plastic debris in oceans with 95% accuracy using satellite imagery.', 14, 'Life Below Water', 'https://example.com/ocean-plastic'),
('Solar Energy Costs Drop to Historic Lows', 'The cost of solar energy has dropped 89% in the last decade, making it the cheapest energy source globally.', 7, 'Affordable and Clean Energy', 'https://example.com/solar-energy');
