import { supabase } from "@/integrations/supabase/client";

const TEN_YEARS = 60 * 60 * 24 * 365 * 10;

/** Uploads to the private media bucket and returns a long-lived link that the public site can use. */
export async function uploadMedia(file: File, folder: string): Promise<string> {
  if (file.size > 50 * 1024 * 1024) throw new Error("Plik jest większy niż 50 MB.");
  const safe = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
  const path = `${folder}/${crypto.randomUUID()}-${safe}`;
  const { error } = await supabase.storage.from("media").upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw error;
  const { data, error: e2 } = await supabase.storage.from("media").createSignedUrl(path, TEN_YEARS);
  if (e2 || !data) throw e2 ?? new Error("Brak linku");
  return data.signedUrl;
}
