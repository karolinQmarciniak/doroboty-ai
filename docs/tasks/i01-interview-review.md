# I01 — Review a project before the conversation

## Intent

Add a local employer exercise for the approved I01 direction. A recruiter reviews the same fictional project facts once as a free-text paragraph and once as answers to prompts, records whether they would invite the candidate and what they would ask, then completes a sample conversation and records a next-step decision.

## Acceptance criteria

- The exercise is available from the employer workspace as `Eksperyment I01` and has a direct hash route.
- Only the prepared BrightLabs employer can use the experiment.
- One role brief and one fictional deployment are shown in two variants. The four underlying facts are shared data and render verbatim in both variants.
- The fact key makes candidate contribution, team contribution, reported result and missing information explicit. The demo clearly identifies all candidate and outcome data as fictional.
- Each variant has its own human review: invite / unsure / decline, clarity of the candidate's contribution, and one conversation topic. No score or automated ranking is introduced.
- A conversation is available after both reviews are saved and the selected variant says invite. A sample answer makes the missing information discussable. The recruiter can save an optional note and decide to continue or stop only after completing the conversation.
- I01 data is stored in the existing versioned, validated local scenario and survives reload/export/import. Older version-1 state without I01 data still loads. Reset clears the exercise through the existing scenario reset.
- I01 exercise records stay separate from actual candidate applications and historical evidence.
- The screen uses existing Poster People host tokens, Base UI controls and record-surface recipes. Desktop, narrow layout, role gating, keyboard operation and saved state are reviewed.

## Prepared demo fixture

Role: AI Operations Specialist at BrightLabs, based on the existing Apply role. Candidate: Iga Wysocka (fictional). Project: an assistant that searches a support knowledge base. Both format variants use four exact facts: problem, candidate contribution, team contribution and reported outcome. The answer key adds the interpretation limits: no comparison group, unclear baseline, missing participant/shift count and no post-launch error rate. The reported response-time change is not proof of causality.

## Product placement and boundaries

Place the route under the employer workspace beside candidate review. Persist only exercise answers in the app's existing local scenario store. The exercise is a manual prototype task, not a live A/B assignment, an AI evaluation or a recruiting decision attached to a real application. Keep the Poster People reference kit immutable.

## Materiał do drugiej rundy E01

Oba fikcyjne zgłoszenia dotyczą tej samej roli AI Operations Specialist w BrightLabs. Pierwszy zestaw dotyczy Igi Wysockiej i asystenta zespołu wsparcia. Jego pełna treść i klucz są w [danych ekranu I01](../../src/features/prototype/i01-data.ts). Drugi zestaw poniżej jest przygotowany dla prowadzącej badanie.

### Zestaw 2 · Ewa Kania · Kierowanie zgłoszeń do zespołu serwisu

| Pytanie                            | Odpowiedź kandydatki                                                                                                                      |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Jaki był problem?                  | Dyspozytorzy czytali każde zgłoszenie serwisowe, żeby wybrać jeden z czterech zespołów.                                                   |
| Jaki był Twój wkład?               | Przejrzałam 80 zamkniętych zgłoszeń, opisałam cztery kategorie i przygotowałam prototyp podpowiadający kategorię z krótkim uzasadnieniem. |
| Co zrobił zespół?                  | Inżynierka połączyła prototyp z kolejką serwisową, a dyspozytorzy zatwierdzali lub poprawiali każdą podpowiedź.                           |
| Co udało się sprawdzić w pilotażu? | Przez dwa tygodnie dyspozytorzy zaakceptowali bez poprawki 45 z 60 podpowiedzi.                                                           |

W wersji akapitowej należy połączyć cztery odpowiedzi w tej samej kolejności, pomijając nagłówki. W obu wersjach uczestnik podejmuje decyzję o zaproszeniu, wskazuje fragment uzasadniający wybór i zapisuje jedno pytanie.

**Klucz prowadzącej.** Ewa przeanalizowała archiwalne sprawy, zdefiniowała kategorie i stworzyła prototyp. Integrację wykonała inżynierka. Ostateczne przypisanie należało do dyspozytorów. Wynik mówi o liczbie zaakceptowanych podpowiedzi. Brakuje niezależnej weryfikacji poprawności, czasu obsługi przed i po pilotażu oraz informacji o doborze 60 spraw.

Na kolejne sesje przygotuj cztery kolejności: Iga w akapicie → Ewa w pytaniach, Ewa w pytaniach → Iga w akapicie, Iga w pytaniach → Ewa w akapicie, Ewa w akapicie → Iga w pytaniach. Każda osoba ocenia dany profil raz.
