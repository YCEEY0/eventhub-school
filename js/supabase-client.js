// js/supabase-client.js
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://lzkbonxbraqfpmfzbftl.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_CeqkU3BCFKzE_-S7xzzdWQ_EUe-YDCd";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
