import { PlanType, SubscriptionStatus, UserProfile } from '../types';
import { ENABLE_SUBSCRIPTIONS, isCEO } from '../config';

export const isPlanActive = (profile: UserProfile | null): boolean => {
  if (profile && isCEO(profile.email)) return true;
  if (!ENABLE_SUBSCRIPTIONS) return true;
  if (!profile) return false;
  // lifetime ignores expiration completely
  if (profile.subscription_status === 'lifetime') return true;
  // If no expiration date, or status is active/trialing, treat as active
  if (profile.subscription_status === 'active' || profile.subscription_status === 'trialing') {
    // Optional: check plan_expires_at if exists
    if (profile.plan_expires_at) {
       return new Date(profile.plan_expires_at).getTime() > new Date().getTime();
    }
    return true;
  }
  // Free plan has no expiration fundamentally based on the simple model
  if (profile.active_plan === 'free') return true;
  
  return false;
};

export const canAccessPremium = (profile: UserProfile | null): boolean => {
  if (profile && isCEO(profile.email)) return true;
  if (!ENABLE_SUBSCRIPTIONS) return true;
  if (!profile || !isPlanActive(profile)) return false;
  return profile.active_plan === 'premium';
};

export const canAccessFeature = (profile: UserProfile | null, featureGroup: 'projections' | 'simulator' | 'pdf' | 'export' | 'ai'): boolean => {
  if (profile && isCEO(profile.email)) return true;
  if (!ENABLE_SUBSCRIPTIONS) return true;
  switch (featureGroup) {
    case 'projections':
    case 'simulator':
    case 'pdf':
    case 'export':
    case 'ai':
      return canAccessPremium(profile);
    default:
      return true;
  }
};

