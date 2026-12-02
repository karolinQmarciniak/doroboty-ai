import posthog from "posthog-js";

let initialized = false;

export function enableI01Analytics() {
  const token = import.meta.env.VITE_POSTHOG_PROJECT_TOKEN;
  const host = import.meta.env.VITE_POSTHOG_HOST;
  if (!token || !host) return;

  if (initialized) {
    posthog.set_config({ disable_session_recording: false });
  } else {
    posthog.init(token, {
      api_host: host,
      persistence: "memory",
      person_profiles: "never",
      capture_pageview: false,
      capture_pageleave: false,
      capture_performance: false,
      capture_exceptions: false,
      disable_surveys: true,
      disable_persistence: true,
      mask_all_element_attributes: true,
      mask_all_text: true,
      autocapture: {
        url_allowlist: [/#\/app\/eksperyment\/i01$/],
        dom_event_allowlist: ["click"],
        css_selector_allowlist: [".i01-format-picker button", ".i01-test-link"],
      },
      session_recording: {
        maskAllInputs: true,
        maskTextSelector: "*",
        blockSelector:
          "form, input, textarea, select, [contenteditable], [role='listbox'], .topbar, .sidebar, main:not(:has(.i01-page, .i01-gate)), img, iframe, canvas, video, audio",
        maskCapturedNetworkRequestFn: () => null,
        recordCrossOriginIframes: false,
      },
      sanitize_properties(properties) {
        delete properties.$referrer;
        delete properties.$initial_referrer;
        delete properties.$current_url;
        delete properties.$initial_current_url;
        return properties;
      },
    });
    initialized = true;
  }

  return () => posthog.set_config({ disable_session_recording: true });
}
