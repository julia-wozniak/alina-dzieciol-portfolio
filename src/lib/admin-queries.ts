import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

/** Unread contact messages; lives under the "admin" key so inbox changes refresh every badge. */
export const unreadMessagesQuery = queryOptions({
  queryKey: ["admin", "unread-messages"],
  queryFn: async () => (await supabase.from("contact_messages").select("*", { count: "exact", head: true }).eq("read", false)).count ?? 0,
});
