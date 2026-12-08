/** Loads Cloudflare's Turnstile script once per page. */
type RenderOptions = Record<string, unknown> & { sitekey: string };
export type TurnstileApi = { render: (el: HTMLElement, opts: RenderOptions) => string };

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let loading: Promise<TurnstileApi> | null = null;

export function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  loading ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    s.async = true;
    s.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("Turnstile missing")));
    s.onerror = () => reject(new Error("Turnstile blocked"));
    document.head.appendChild(s);
  });
  return loading;
}
