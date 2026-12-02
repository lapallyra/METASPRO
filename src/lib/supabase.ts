import { createClient } from '@supabase/supabase-js';

const env = (import.meta as any).env || {};

// Helpers to sanitize and auto-heal environment variable values
const sanitizeEnvVar = (val: any): string => {
  if (typeof val !== 'string') return '';
  let cleaned = val.trim();
  
  // Remove wrapping double or single quotes
  if ((cleaned.startsWith('"') && cleaned.endsWith('"')) || (cleaned.startsWith("'") && cleaned.endsWith("'"))) {
    cleaned = cleaned.substring(1, cleaned.length - 1).trim();
  }
  
  // Clean surrounding brackets or carats sometimes copied
  if (cleaned.startsWith('<') && cleaned.endsWith('>')) {
    cleaned = cleaned.substring(1, cleaned.length - 1).trim();
  }
  if (cleaned.startsWith('[') && cleaned.endsWith(']')) {
    cleaned = cleaned.substring(1, cleaned.length - 1).trim();
  }
  
  return cleaned;
};

const sanitizeSupabaseUrl = (url: string): string => {
  let cleaned = sanitizeEnvVar(url);
  if (!cleaned) return '';

  // Ensure it has a protocol. If not, default to https://
  if (!cleaned.startsWith('http://') && !cleaned.startsWith('https://')) {
    cleaned = 'https://' + cleaned;
  }

  // Remove trailing slashes
  while (cleaned.endsWith('/')) {
    cleaned = cleaned.slice(0, -1);
  }

  // If the user mistakenly appended /rest/v1 or /auth/v1, remove them
  const suffixesToRemove = ['/rest/v1', '/auth/v1', '/rest', '/auth'];
  for (const suffix of suffixesToRemove) {
    if (cleaned.endsWith(suffix)) {
      cleaned = cleaned.substring(0, cleaned.length - suffix.length);
    }
  }

  // Double check trailing slashes after suffix extraction
  while (cleaned.endsWith('/')) {
    cleaned = cleaned.slice(0, -1);
  }

  return cleaned;
};

const rawUrl = env.VITE_SUPABASE_URL;
const rawAnonKey = env.VITE_SUPABASE_ANON_KEY;

const supabaseUrl = sanitizeSupabaseUrl(rawUrl);
const supabaseAnonKey = sanitizeEnvVar(rawAnonKey);

// Real-time checks and initialization logs for VITE_SUPABASE_URL
console.group('🔍 Supabase Initialization Check & Auto-Healing');
console.log('Valor bruto de VITE_SUPABASE_URL:', rawUrl);
console.log('Valor sanitizado de VITE_SUPABASE_URL:', supabaseUrl);

let isUrlPatternValid = false;
if (supabaseUrl) {
  // Validates if the URL ends with .supabase.co or its trailing slash counterpart
  const endsWithDomain = supabaseUrl.endsWith('.supabase.co') || supabaseUrl.endsWith('.supabase.co/');
  // Checks for invalid multiple slashes (excluding protocol ://)
  const hasExtraSlashes = supabaseUrl.replace(/^https?:\/\//, '').includes('//');
  // Checks for query parameters or temporary brackets/carats sometimes copy-pasted
  const hasInvalidChars = /[^a-zA-Z0-9-.:_/]/.test(supabaseUrl);

  console.log('- Termina com ".supabase.co":', endsWithDomain ? '✅ Sim' : '⚠️ Não (Pode ser self-hosted ou domínio customizado)');
  console.log('- Sem barras extras ou duplicadas no caminho:', !hasExtraSlashes ? '✅ Sim' : '❌ Não (Contém slashes duplicados)');
  console.log('- Sem caracteres inválidos ou especiais:', !hasInvalidChars ? '✅ Sim' : '❌ Não (Contém símbolos inválidos)');

  // We are generous with "isUrlPatternValid" to support custom domains, as long as there are no obvious slash or char violations
  isUrlPatternValid = !hasExtraSlashes && !hasInvalidChars;
  
  if (isUrlPatternValid) {
    console.log('🎉 URL do Supabase validada e higienizada com sucesso!');
  } else {
    console.error('⚠️ Detetados problemas de formatação na URL do Supabase!');
  }
} else {
  console.warn('⚠️ VITE_SUPABASE_URL não foi encontrado ou está vazio nas variáveis de ambiente.');
}
console.groupEnd();

const isValidUrl = (url: string): boolean => {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch (e) {
    return false;
  }
};

export const isSupabaseConfigured = !!(
  supabaseUrl &&
  supabaseAnonKey &&
  supabaseUrl !== 'undefined' &&
  supabaseAnonKey !== 'undefined' &&
  !supabaseUrl.includes('%') &&
  !supabaseAnonKey.includes('%') &&
  !supabaseUrl.toUpperCase().includes('PLACEHOLDER') &&
  !supabaseUrl.toUpperCase().includes('YOUR_') &&
  isValidUrl(supabaseUrl) &&
  isUrlPatternValid
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

/**
 * Supabase client schemas details:
 * - profiles (id, email, name, phone, photo, currency, payday, primary_goal, active_plan)
 * - transactions (id, type, date, description, category, amount, is_recurring, family_scope, privacy, created_by)
 * - commitments (id, name, monthly_amount, due_date, is_recurring, status, created_by)
 * - goals (id, name, target_amount, current_amount, deadline, category, family_scope, created_by)
 * - family_members (id, name, email, role)
 */
