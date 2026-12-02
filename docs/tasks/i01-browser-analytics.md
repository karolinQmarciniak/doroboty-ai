# I01 browser analytics

Enable browser analytics in the teaching prototype when
`VITE_POSTHOG_PROJECT_TOKEN` and `VITE_POSTHOG_HOST` are configured. The settings
apply to the prototype only.

- Autocapture accepts clicks on the role-picker link and the two format buttons.
- Replay is limited to I01. Mask text and inputs, block forms and private UI, and
  drop network request details.
- In a configured deployment, open I01 and click **Wybierz osobę**. In the
  BrightLabs view, click **B · Pytania i odpowiedzi**. Check PostHog Activity for
  `$autocapture` and confirm the replay contains masked text and no form contents.
