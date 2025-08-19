import React, { useEffect, useState } from 'react';
import Script from 'next/script';

declare global {
  interface Window {
    google?: any;
    googleTranslateElementInit?: () => void;
    __gt_loaded__?: boolean;
  }
}

type Props = {
  enabled: boolean;
  position?: 'header-right' | 'inline';
  hidden?: boolean; // render container hidden but still initialize
  elementId?: string; // custom container id (default: google_translate_element)
};

export default function GoogleTranslate({ enabled, position = 'header-right', hidden = false, elementId = 'google_translate_element' }: Props) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    setShow(Boolean(enabled));
  }, [enabled]);

  // Define the callback for Google's script to call
  useEffect(() => {
    if (!show) return;
    window.googleTranslateElementInit = () => {
      try {
        if (window.__gt_loaded__) return; // avoid duplicate init
        // eslint-disable-next-line no-new
        new (window as any).google.translate.TranslateElement(
          { pageLanguage: 'en', autoDisplay: false },
          elementId
        );
        window.__gt_loaded__ = true;
      } catch {}
    };
    // If script already loaded and google is present, init immediately
    if ((window as any).google?.translate && !window.__gt_loaded__) {
      try { window.googleTranslateElementInit?.(); } catch {}
    }
  }, [show]);

  if (!show) return null;

  const container = (
    <div id={elementId} className="min-w-[180px]" style={hidden ? { display: 'none' } : undefined} />
  );

  return (
    <>
      {/* Google Translate script */}
      <Script
        id="gt-element"
        strategy="afterInteractive"
        src="https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit"
        onLoad={() => {
          try { window.googleTranslateElementInit?.(); } catch {}
        }}
      />
      {position === 'inline' ? (
        container
      ) : (
        <div className="w-full bg-transparent">
          <div className="max-w-5xl mx-auto px-6 pt-2 flex justify-end">
            {container}
          </div>
        </div>
      )}
    </>
  );
}
