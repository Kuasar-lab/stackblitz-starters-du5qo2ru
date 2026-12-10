import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://szjxywswmssidzncskog.supabase.co';

const supabaseKey = 'sb_publishable_b8Ziq2hZD4HZhP07oga2cg_2g4DTkrK';

export const supabase = createClient(supabaseUrl, supabaseKey);
