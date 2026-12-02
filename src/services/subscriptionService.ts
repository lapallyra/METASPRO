import { supabase } from '../lib/supabase';
import { PlanType, SubscriptionStatus, UserProfile } from '../types';

export const subscriptionService = {
  checkSubscription: async (userId: string): Promise<UserProfile | null> => {
    if (!supabase) return null;
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();
      
      if (error) throw error;
      return data;
    } catch (err) {
      console.error('Error checking subscription:', err);
      return null;
    }
  },
  
  updatePlan: async (userId: string, newPlan: PlanType): Promise<boolean> => {
    if (!supabase) {
      console.warn("Supabase not defined, skipping plan upgrade.");
      return false; // Standalone mock handled via context usually
    }
    
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
           active_plan: newPlan,
           subscription_status: 'active',
           plan_expires_at: new Date(Date.now() + 30*24*60*60*1000).toISOString() // Fake 30 days
        })
        .eq('id', userId);
        
      if (error) throw error;
      return true;
    } catch (err) {
      console.error('Error updating plan:', err);
      return false;
    }
  },
  
  cancelSubscription: async (userId: string): Promise<boolean> => {
    if (!supabase) return false;
    try {
       const { error } = await supabase
         .from('profiles')
         .update({
           subscription_status: 'canceled'
         })
         .eq('id', userId);
         
       if (error) throw error;
       return true;
    } catch (err) {
      console.error('Error canceling plan:', err);
      return false;
    }
  }
};
