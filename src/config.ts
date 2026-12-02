/**
 * Configurações globais do sistema de assinaturas e desenvolvimento interno.
 */

// MODO DO SISTEMA: 'DEVELOPMENT' para desenvolvimento e testes internos, 'PRODUCTION' para produção.
export const SYSTEM_MODE: 'DEVELOPMENT' | 'PRODUCTION' = 'DEVELOPMENT';

// ATIVAÇÃO DE COBRANÇAS E PLANOS: 
// Se false, impede exibições de preços, paywalls, upgrades, Stripe e libera acesso total.
// Se true, ativa o controle de acesso, upgrades, paywalls e fluxos Stripe normalmente.
export const ENABLE_SUBSCRIPTIONS = false;

// LISTA DE E-MAILS CEO COM ACESSO COMPLETO, IRRESTRITO E PERMANENTE (ADMIN & RECURSOS PREMIUM)
export const CEO_EMAILS = [
  'juualleixo@gmail.com',
  'lapallyra@gmail.com'
];

/**
 * Função utilitária para verificar se um email pertence a um CEO.
 */
export const isCEO = (email: string | null | undefined): boolean => {
  if (!email) return false;
  return CEO_EMAILS.includes(email.trim().toLowerCase());
};
