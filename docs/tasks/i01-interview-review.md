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
