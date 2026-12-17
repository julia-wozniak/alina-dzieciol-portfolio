ALTER TABLE public.works ADD COLUMN catalog_only boolean NOT NULL DEFAULT false;
ALTER TABLE public.works ADD COLUMN year_label text;

ALTER TABLE public.recordings DROP CONSTRAINT recordings_kind_check;
ALTER TABLE public.recordings ADD CONSTRAINT recordings_kind_check CHECK (kind = ANY (ARRAY['audio'::text, 'video'::text, 'radio'::text]));

CREATE TABLE public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quote_pl text NOT NULL,
  quote_en text,
  author text,
  source text NOT NULL,
  title text,
  published_on date,
  url text,
  work_id uuid REFERENCES public.works(id) ON DELETE SET NULL,
  published boolean NOT NULL DEFAULT true,
  sort integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX reviews_work_id_idx ON public.reviews (work_id);
GRANT SELECT ON public.reviews TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.reviews TO authenticated;
GRANT ALL ON public.reviews TO service_role;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public reads published" ON public.reviews FOR SELECT TO anon, authenticated USING (published OR public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "admin writes" ON public.reviews FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE TRIGGER touch_reviews BEFORE UPDATE ON public.reviews FOR EACH ROW EXECUTE FUNCTION public.touch();

CREATE TABLE public.theatre (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  year integer,
  title text NOT NULL,
  director text,
  description_pl text,
  description_en text,
  role_pl text,
  role_en text,
  poster_url text,
  audio_url text,
  audio2_url text,
  link text,
  published boolean NOT NULL DEFAULT true,
  sort integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.theatre TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.theatre TO authenticated;
GRANT ALL ON public.theatre TO service_role;
ALTER TABLE public.theatre ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public reads published" ON public.theatre FOR SELECT TO anon, authenticated USING (published OR public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "admin writes" ON public.theatre FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE TRIGGER touch_theatre BEFORE UPDATE ON public.theatre FOR EACH ROW EXECUTE FUNCTION public.touch();