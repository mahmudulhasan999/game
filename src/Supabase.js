import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

export class SupabaseManager {
    static async signUp(email, password, username) {
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: { username: username }
            }
        });
        return { data, error };
    }

    static async signIn(email, password) {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        });
        return { data, error };
    }

    static async signOut() {
        return await supabase.auth.signOut();
    }

    static async getUser() {
        const { data: { user } } = await supabase.auth.getUser();
        return user;
    }

    static async submitScore(score) {
        const user = await this.getUser();
        if (!user) return null;

        const { error } = await supabase
            .from('leaderboard')
            .insert({ user_id: user.id, score: Math.floor(score) });

        return error;
    }

    static async getLeaderboard(limit = 10) {
        const { data, error } = await supabase
            .from('leaderboard')
            .select(`
                score,
                profiles ( username )
            `)
            .order('score', { ascending: false })
            .limit(limit);

        if (error) return [];
        return data.map(entry => ({
            username: entry.profiles.username,
            score: entry.score
        }));
    }
}
