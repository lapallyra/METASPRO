import { GoogleAuthProvider, signInWithCredential } from 'firebase/auth';
import { auth, firebaseConfig } from './firebase';

export type PrewarmStatus = 'idle' | 'loading' | 'ready' | 'failed';

declare global {
  interface Window {
    gapi?: {
      load?: (
        modules: string,
        options: {
          callback?: () => void;
          ontimeout?: () => void;
          onerror?: () => void;
          timeout?: number;
        }
      ) => void;
      iframes?: {
        Iframe?: unknown;
      };
    };
    google?: {
      accounts?: {
        oauth2?: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (response: {
              access_token?: string;
              error?: string;
              error_description?: string;
            }) => void;
            error_callback?: (error: { type?: string; message?: string }) => void;
          }) => {
            requestAccessToken: (overrideConfig?: { prompt?: string }) => void;
          };
        };
      };
    };
    __metasProGapiInit?: () => void;
  }
}

let gapiStatus: PrewarmStatus = 'idle';
let gisStatus: PrewarmStatus = 'idle';
let gisLoadPromise: Promise<void> | null = null;
let tokenClient: {
  requestAccessToken: (overrideConfig?: { prompt?: string }) => void;
} | null = null;

let pendingResolve: ((accessToken: string) => void) | null = null;
let pendingReject: ((err: Error & { code?: string }) => void) | null = null;

const createAuthError = (code: string, message: string): Error & { code: string } => {
  const err = new Error(message) as Error & { code: string };
  err.code = code;
  return err;
};

function initGisTokenClient() {
  if (tokenClient || !window.google?.accounts?.oauth2 || !firebaseConfig.oAuthClientId) {
    return;
  }

  tokenClient = window.google.accounts.oauth2.initTokenClient({
    client_id: firebaseConfig.oAuthClientId,
    scope: 'openid email profile',
    callback: (response) => {
      const resolve = pendingResolve;
      const reject = pendingReject;
      pendingResolve = null;
      pendingReject = null;

      if (response?.access_token) {
        resolve?.(response.access_token);
        return;
      }

      const code =
        response?.error === 'access_denied' || response?.error === 'popup_closed'
          ? 'auth/popup-closed-by-user'
          : 'auth/network-request-failed';
      reject?.(
        createAuthError(
          code,
          response?.error_description || response?.error || 'Falha na autenticação Google.'
        )
      );
    },
    error_callback: (error) => {
      const reject = pendingReject;
      pendingResolve = null;
      pendingReject = null;

      if (error?.type === 'popup_closed') {
        reject?.(createAuthError('auth/popup-closed-by-user', 'Login cancelado pelo usuário.'));
      } else if (error?.type === 'popup_failed_to_open') {
        reject?.(
          createAuthError('auth/popup-blocked', 'O pop-up de login foi bloqueado pelo navegador.')
        );
      } else {
        reject?.(
          createAuthError(
            'auth/network-request-failed',
            error?.message || 'Não foi possível abrir o login Google.'
          )
        );
      }
    },
  });
}

function prewarmGapi() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (gapiStatus === 'ready' || gapiStatus === 'loading' || gapiStatus === 'failed') return;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    gapiStatus = 'failed';
    return;
  }

  if (window.gapi?.iframes?.Iframe) {
    gapiStatus = 'ready';
    return;
  }

  gapiStatus = 'loading';

  const loadIframesModule = () => {
    if (window.gapi?.iframes?.Iframe) {
      gapiStatus = 'ready';
      return;
    }
    if (!window.gapi?.load) {
      gapiStatus = 'failed';
      return;
    }
    try {
      window.gapi.load('gapi.iframes', {
        callback: () => {
          gapiStatus = 'ready';
        },
        ontimeout: () => {
          gapiStatus = 'failed';
        },
        onerror: () => {
          gapiStatus = 'failed';
        },
        timeout: 6000,
      });
    } catch {
      gapiStatus = 'failed';
    }
  };

  if (window.gapi?.load) {
    loadIframesModule();
    return;
  }

  const existing = document.querySelector<HTMLScriptElement>(
    'script[src*="apis.google.com/js/api.js"]'
  );
  if (existing) {
    window.setTimeout(() => {
      if (window.gapi?.iframes?.Iframe) {
        gapiStatus = 'ready';
      } else if (window.gapi?.load) {
        loadIframesModule();
      }
    }, 1500);
    return;
  }

  window.__metasProGapiInit = () => {
    loadIframesModule();
  };

  const script = document.createElement('script');
  script.src = 'https://apis.google.com/js/api.js?onload=__metasProGapiInit';
  script.async = true;
  script.defer = true;
  script.onerror = () => {
    gapiStatus = 'failed';
  };
  document.head.appendChild(script);
}

export function ensureGisLoaded(): Promise<void> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.reject(createAuthError('auth/network-request-failed', 'Ambiente indisponível.'));
  }

  if (!firebaseConfig.oAuthClientId) {
    gisStatus = 'failed';
    return Promise.reject(
      createAuthError('auth/operation-not-allowed', 'OAuth Client ID não configurado.')
    );
  }

  if (window.google?.accounts?.oauth2) {
    gisStatus = 'ready';
    initGisTokenClient();
    return Promise.resolve();
  }

  if (gisLoadPromise) return gisLoadPromise;

  gisStatus = 'loading';
  gisLoadPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]'
    );

    const onReady = () => {
      if (window.google?.accounts?.oauth2) {
        gisStatus = 'ready';
        initGisTokenClient();
        resolve();
      } else {
        gisStatus = 'failed';
        gisLoadPromise = null;
        reject(
          createAuthError(
            'auth/network-request-failed',
            'Falha ao inicializar Google Identity Services.'
          )
        );
      }
    };

    if (existing) {
      if (window.google?.accounts?.oauth2) {
        onReady();
        return;
      }
      existing.addEventListener('load', onReady, { once: true });
      existing.addEventListener(
        'error',
        () => {
          gisStatus = 'failed';
          gisLoadPromise = null;
          reject(
            createAuthError(
              'auth/network-request-failed',
              'Não foi possível carregar o login Google.'
            )
          );
        },
        { once: true }
      );
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = onReady;
    script.onerror = () => {
      gisStatus = 'failed';
      gisLoadPromise = null;
      reject(
        createAuthError('auth/network-request-failed', 'Não foi possível carregar o login Google.')
      );
    };
    document.head.appendChild(script);
  });

  return gisLoadPromise;
}

export function prewarmGoogleAuth(): void {
  prewarmGapi();
  void ensureGisLoaded().catch(() => {
    // Silent prewarm failure; handled explicitly on sign-in click
  });
}

export function getGapiPrewarmStatus(): PrewarmStatus {
  if (typeof window !== 'undefined' && window.gapi?.iframes?.Iframe) {
    gapiStatus = 'ready';
  }
  return gapiStatus;
}

export function markGapiFailed(): void {
  gapiStatus = 'failed';
}

export function isGisReady(): boolean {
  if (typeof window !== 'undefined' && window.google?.accounts?.oauth2 && firebaseConfig.oAuthClientId) {
    initGisTokenClient();
    return Boolean(tokenClient);
  }
  return gisStatus === 'ready' && Boolean(tokenClient);
}

export async function signInWithGoogleGIS(): Promise<void> {
  if (!isGisReady()) {
    await ensureGisLoaded();
    initGisTokenClient();
  }

  if (!tokenClient) {
    throw createAuthError(
      'auth/network-request-failed',
      'Não foi possível inicializar o login alternativo do Google.'
    );
  }

  if (pendingReject) {
    pendingReject(createAuthError('auth/cancelled-popup-request', 'Solicitação substituída.'));
    pendingResolve = null;
    pendingReject = null;
  }

  const accessToken = await new Promise<string>((resolve, reject) => {
    pendingResolve = resolve;
    pendingReject = reject;
    tokenClient!.requestAccessToken({ prompt: 'select_account' });
  });

  const credential = GoogleAuthProvider.credential(null, accessToken);
  await signInWithCredential(auth, credential);
}
