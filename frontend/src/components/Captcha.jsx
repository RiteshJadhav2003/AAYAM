import { useEffect, useRef } from "react";

const SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY || "";

/**
 * Renders Google's "I'm not a robot" checkbox widget.
 *
 * Loaded via the <script src="https://www.google.com/recaptcha/api.js">
 * tag in index.html, which exposes `window.grecaptcha`. This component
 * waits for that script to be ready, then renders the widget into a div
 * and reports the verified token (or null, on expiry/reset) up to the
 * parent form via onChange.
 *
 * If VITE_RECAPTCHA_SITE_KEY isn't set yet, it shows a friendly setup
 * hint instead of a broken widget - see .env.example.
 */
export default function Captcha({ onChange }) {
  const containerRef = useRef(null);
  const widgetIdRef = useRef(null);

  useEffect(() => {
    if (!SITE_KEY) return;

    let cancelled = false;

    const renderWidget = () => {
      if (cancelled || !containerRef.current) return;
      if (!window.grecaptcha || !window.grecaptcha.render) {
        // Script hasn't finished loading yet - poll briefly.
        setTimeout(renderWidget, 200);
        return;
      }
      if (widgetIdRef.current !== null) return; // already rendered

      widgetIdRef.current = window.grecaptcha.render(containerRef.current, {
        sitekey: SITE_KEY,
        callback: (token) => onChange?.(token),
        "expired-callback": () => onChange?.(null),
        "error-callback": () => onChange?.(null),
      });
    };

    renderWidget();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!SITE_KEY) {
    return (
      <p className="text-xs text-amber-200 bg-amber-500/10 border border-amber-500/20 px-3.5 py-2.5 rounded-lg leading-relaxed">
        CAPTCHA isn't configured yet. Set <code>VITE_RECAPTCHA_SITE_KEY</code> in the
        frontend <code>.env</code> file (see <code>.env.example</code>).
      </p>
    );
  }

  return <div ref={containerRef} className="g-recaptcha" />;
}
