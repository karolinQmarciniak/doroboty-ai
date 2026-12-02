import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router";
import { ArrowRight, Check, CircleHelp, MessageSquareText } from "lucide-react";
import { PaperMotif } from "@/features/public/brand-mark";
import { BackLink } from "@/components/back-link";
import { Button, buttonVariants } from "@/components/ui/button";
import { FormSelect, type FormSelectOption } from "@/components/ui/form-select";
import { Textarea } from "@/components/ui/textarea";
import { enableI01Analytics } from "./i01-analytics";
import { usePrototype } from "./store";
import { currentPerson, i01Formats, type I01Format, type I01Topic } from "./model";
import {
  i01Candidate,
  i01FactKey,
  i01Facts,
  i01Paragraph,
  i01Role,
  i01Topics,
  i01VariantLabels,
} from "./i01-data";

type InviteChoice = "yes" | "unsure" | "no";
type ClarityChoice = "clear" | "partial" | "unclear";
type DecisionChoice = "continue" | "stop";
type ReviewDraft = {
  invite: InviteChoice | null;
  clarity: ClarityChoice | null;
  topic: I01Topic | null;
};

const topicOptions: FormSelectOption[] = Object.entries(i01Topics).map(([value, topic]) => ({
  value,
  label: topic.label,
}));

function reviewDraft(review: ReviewDraft): ReviewDraft {
  return { invite: review.invite, clarity: review.clarity, topic: review.topic };
}

function ChoiceGroup<T extends string>({
  name,
  legend,
  value,
  options,
  onChange,
}: {
  name: string;
  legend: string;
  value: T | null;
  options: { value: T; label: string; description?: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="i01-choice-group">
      <legend>{legend}</legend>
      <div className="i01-choice-list">
        {options.map((option) => (
          <label
            className={`i01-choice ${value === option.value ? "is-selected" : ""}`}
            key={option.value}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            <span>
              <strong>{option.label}</strong>
              {option.description && <small>{option.description}</small>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function ProgressSteps({
  reviewsComplete,
  conversationComplete,
  decisionComplete,
}: {
  reviewsComplete: boolean;
  conversationComplete: boolean;
  decisionComplete: boolean;
}) {
  const current = decisionComplete ? 3 : conversationComplete ? 3 : reviewsComplete ? 2 : 1;
  const steps = ["Oceń zgłoszenie", "Przeprowadź rozmowę", "Zdecyduj o kolejnym kroku"];
  return (
    <ol className="i01-progress" aria-label="Etapy ćwiczenia">
      {steps.map((label, index) => {
        const number = index + 1;
        const complete =
          (number === 1 && reviewsComplete) ||
          (number === 2 && conversationComplete) ||
          (number === 3 && decisionComplete);
        return (
          <li
            className={`i01-progress-step ${complete ? "is-complete" : ""}`}
            aria-current={current === number ? "step" : undefined}
            key={label}
          >
            <span className="i01-progress-number" aria-hidden="true">
              {complete ? <Check size={15} /> : String(number).padStart(2, "0")}
            </span>
            <span>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}

function VariantContent({ format }: { format: I01Format }) {
  if (format === "paragraph")
    return (
      <div className="i01-variant-copy">
        <h3>Opis wdrożenia</h3>
        <p>{i01Paragraph}</p>
      </div>
    );

  return (
    <div className="i01-qa-list" aria-label="Odpowiedzi na pytania o wdrożenie">
      {i01Facts.map((fact) => (
        <section className="i01-qa-item" key={fact.id}>
          <h3>{fact.question}</h3>
          <p>{fact.text}</p>
        </section>
      ))}
    </div>
  );
}

export function I01Prototype() {
  useEffect(enableI01Analytics, []);
  const { state, run } = usePrototype();
  const person = currentPerson(state);
  const brightLabsId = state.companies.find((company) => company.slug === "brightlabs")?.id;
  const [activeFormat, setActiveFormat] = useState<I01Format>("paragraph");
  const [drafts, setDrafts] = useState<Record<I01Format, ReviewDraft>>(() => ({
    paragraph: reviewDraft(state.i01.reviews.paragraph),
    questions: reviewDraft(state.i01.reviews.questions),
  }));
  const [conversationFormat, setConversationFormat] = useState<I01Format>(
    state.i01.conversation.format ?? "paragraph",
  );
  const [conversationNote, setConversationNote] = useState(state.i01.conversation.note);
  const [decision, setDecision] = useState<DecisionChoice | null>(state.i01.decision.outcome);
  const [decisionNote, setDecisionNote] = useState(state.i01.decision.note);
  const [message, setMessage] = useState("");

  useEffect(() => setConversationNote(state.i01.conversation.note), [state.i01.conversation.note]);
  useEffect(() => {
    setDecision(state.i01.decision.outcome);
    setDecisionNote(state.i01.decision.note);
  }, [state.i01.decision]);

  if (person?.role !== "employer" || person.companyId !== brightLabsId) {
    return (
      <section className="prototype-section i01-gate">
        <BackLink to="/app/kandydaci">Wróć do kandydatów</BackLink>
        <h1>Eksperyment I01</h1>
        <div className="i01-surface">
          <p className="i01-eyebrow">Dostęp dla BrightLabs</p>
          <h2>Wybierz profil rekruterki</h2>
          <p>
            To ćwiczenie korzysta z fikcyjnego briefu BrightLabs. Wybierz Karolinę Wiśniewską, aby
            przejść do oceny zgłoszenia.
          </p>
          <Link
            className={buttonVariants({ variant: "default", className: "i01-test-link" })}
            to="/auth/sign-in?audience=employer&next=/app/eksperyment/i01"
          >
            Wybierz osobę <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </section>
    );
  }

  const reviews = state.i01.reviews;
  const reviewsComplete = i01Formats.every((format) => Boolean(reviews[format].savedAt));
  const availableFormats = i01Formats.filter(
    (format) => reviews[format].invite === "yes" && Boolean(reviews[format].topic),
  );
  const canStartConversation = reviewsComplete && availableFormats.length > 0;
  const selectedConversationFormat = availableFormats.includes(conversationFormat)
    ? conversationFormat
    : availableFormats[0];
  const conversation = state.i01.conversation;
  const topicId = conversation.format ? reviews[conversation.format].topic : null;
  const interviewTopic = topicId ? i01Topics[topicId] : null;
  const decisionComplete = Boolean(state.i01.decision.outcome);

  function changeReview<K extends keyof ReviewDraft>(
    format: I01Format,
    key: K,
    value: ReviewDraft[K],
  ) {
    setDrafts((current) => ({
      ...current,
      [format]: { ...current[format], [key]: value },
    }));
    setMessage("");
  }

  async function saveReview(event: FormEvent<HTMLFormElement>, format: I01Format) {
    event.preventDefault();
    const review = drafts[format];
    if (!review.invite || !review.clarity || !review.topic) {
      setMessage("Wybierz odpowiedź na wszystkie trzy pytania przed zapisaniem oceny.");
      return;
    }
    if (await run({ type: "i01_review", format, review }))
      setMessage(`Zapisano ocenę wariantu ${i01VariantLabels[format].short}.`);
  }

  async function startConversation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      selectedConversationFormat &&
      (await run({ type: "i01_start_conversation", format: selectedConversationFormat }))
    )
      setMessage("Rozmowa rozpoczęta. Przeczytaj pytanie i przykładową odpowiedź.");
  }

  async function completeConversation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (await run({ type: "i01_complete_conversation", note: conversationNote }))
      setMessage("Rozmowa została zapisana. Możesz podjąć decyzję o kolejnym kroku.");
  }

  async function saveDecision(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!decision) {
      setMessage("Wybierz decyzję o kolejnym kroku.");
      return;
    }
    if (await run({ type: "i01_decision", outcome: decision, note: decisionNote }))
      setMessage("Decyzja została zapisana w lokalnym scenariuszu.");
  }

  const activeReview = drafts[activeFormat];
  const savedActiveReview = reviews[activeFormat];

  return (
    <section className="prototype-section i01-page">
      <BackLink to="/app/kandydaci">Wróć do kandydatów</BackLink>
      <header className="i01-heading">
        <div>
          <p className="i01-eyebrow">
            I01 · {i01Role.company} ·{" "}
            <button
              className="i01-role-shortcut"
              type="button"
              onClick={() => document.getElementById("i01-role-title")?.focus()}
            >
              {i01Role.title}
            </button>
          </p>
          <h1>
            Rozmowa <span>po konkretach</span>
          </h1>
          <p>Porównaj dwa opisy tego samego wdrożenia i wybierz, o co zapytasz kandydatkę.</p>
        </div>
        <PaperMotif />
      </header>

      <ProgressSteps
        reviewsComplete={reviewsComplete}
        conversationComplete={conversation.completed}
        decisionComplete={decisionComplete}
      />

      <div className="i01-layout">
        <div className="i01-main">
          <section className="record-sheet i01-submission" aria-labelledby="i01-submission-title">
            <header className="i01-submission-heading">
              <p className="i01-eyebrow">{i01Candidate.label}</p>
              <h2 id="i01-submission-title">{i01Candidate.name}</h2>
              <p>{i01Candidate.project}</p>
            </header>

            <div className="i01-format-picker" role="group" aria-label="Format zgłoszenia">
              {i01Formats.map((format) => (
                <Button
                  key={format}
                  id={`i01-format-${format}`}
                  type="button"
                  variant="outline"
                  aria-pressed={activeFormat === format}
                  aria-controls="i01-variant-content"
                  onClick={() => {
                    setActiveFormat(format);
                    setMessage("");
                  }}
                >
                  <span className="i01-format-letter">{i01VariantLabels[format].short}</span>
                  {i01VariantLabels[format].label}
                  {reviews[format].savedAt && <Check aria-label="Ocena zapisana" />}
                </Button>
              ))}
            </div>

            <div className="i01-variant-content" id="i01-variant-content" aria-live="polite">
              <VariantContent format={activeFormat} />
            </div>

            <form
              className="i01-review-form"
              onSubmit={(event) => saveReview(event, activeFormat)}
              aria-label={`Ocena: ${i01VariantLabels[activeFormat].label}`}
            >
              <h3>Twoja ocena po lekturze</h3>
              <ChoiceGroup
                name={`i01-invite-${activeFormat}`}
                legend="Czy zaprosiłabyś tę osobę na rozmowę?"
                value={activeReview.invite}
                onChange={(value) => changeReview(activeFormat, "invite", value)}
                options={[
                  { value: "yes", label: "Tak, zapraszam" },
                  { value: "unsure", label: "Nie mam pewności" },
                  { value: "no", label: "Nie zapraszam" },
                ]}
              />
              <ChoiceGroup
                name={`i01-clarity-${activeFormat}`}
                legend="Czy potrafisz wskazać własny wkład kandydatki?"
                value={activeReview.clarity}
                onChange={(value) => changeReview(activeFormat, "clarity", value)}
                options={[
                  { value: "clear", label: "Tak" },
                  { value: "partial", label: "Częściowo" },
                  { value: "unclear", label: "Nie" },
                ]}
              />
              <div className="i01-topic-field">
                <span>O co dopytasz na rozmowie?</span>
                <FormSelect
                  ariaLabel={`Temat do rozmowy na podstawie wariantu ${i01VariantLabels[activeFormat].short}`}
                  value={activeReview.topic ?? ""}
                  placeholder="Wybierz temat"
                  options={topicOptions}
                  onValueChange={(value) =>
                    changeReview(activeFormat, "topic", value ? (value as I01Topic) : null)
                  }
                />
              </div>
              <div className="i01-form-actions">
                <Button type="submit">
                  {savedActiveReview.savedAt ? "Zapisz zmiany oceny" : "Zapisz ocenę"}
                </Button>
                {savedActiveReview.savedAt && (
                  <span className="i01-saved-label">
                    <Check aria-hidden="true" /> Ocena zapisana
                  </span>
                )}
              </div>
            </form>
          </section>

          <section className="i01-stage-section" aria-labelledby="i01-conversation-title">
            <div className="i01-stage-heading">
              <span className="i01-step-icon" aria-hidden="true">
                <MessageSquareText />
              </span>
              <div>
                <p className="i01-eyebrow">Krok 2</p>
                <h2 id="i01-conversation-title">Rozmowa</h2>
              </div>
            </div>
            {!reviewsComplete ? (
              <p className="i01-locked-message">
                Zapisz ocenę obu formatów, żeby przejść do rozmowy.
              </p>
            ) : !canStartConversation ? (
              <p className="i01-locked-message">
                W żadnym wariancie nie wybrałaś zaproszenia. Zmień jedną ocenę, jeśli chcesz
                przeprowadzić tę fikcyjną rozmowę.
              </p>
            ) : !conversation.started ? (
              <form className="i01-conversation-start" onSubmit={startConversation}>
                <p>
                  Wybierz wariant, z którego zaczerpniesz pytanie. Temat został wskazany przez
                  Ciebie podczas oceny zgłoszenia.
                </p>
                <ChoiceGroup
                  name="i01-conversation-format"
                  legend="Który wariant wykorzystasz w rozmowie?"
                  value={selectedConversationFormat ?? null}
                  onChange={setConversationFormat}
                  options={availableFormats.map((format) => ({
                    value: format,
                    label: `${i01VariantLabels[format].short} · ${i01VariantLabels[format].label}`,
                    description: i01Topics[reviews[format].topic!].label,
                  }))}
                />
                <Button type="submit">Rozpocznij fikcyjną rozmowę</Button>
              </form>
            ) : interviewTopic ? (
              <>
                <div className="i01-interview-question">
                  <p className="i01-eyebrow">
                    Temat z wariantu {i01VariantLabels[conversation.format!].short} ·{" "}
                    {interviewTopic.label}
                  </p>
                  <h3>{interviewTopic.question}</h3>
                  <details className="i01-sample-reply">
                    <summary>Pokaż przykładową odpowiedź kandydatki</summary>
                    <p>{interviewTopic.exampleAnswer}</p>
                    <small>Odpowiedź fikcyjna przygotowana do tego ćwiczenia.</small>
                  </details>
                </div>
                {!conversation.completed && (
                  <form className="i01-interview-notes" onSubmit={completeConversation}>
                    <label className="i01-notes-label" htmlFor="i01-conversation-note">
                      Notatka z rozmowy <span>(opcjonalnie)</span>
                    </label>
                    <Textarea
                      id="i01-conversation-note"
                      maxLength={2000}
                      value={conversationNote}
                      onChange={(event) => setConversationNote(event.target.value)}
                    />
                    <Button type="submit">Zapisz przebieg i zakończ rozmowę</Button>
                  </form>
                )}
                {conversation.completed && (
                  <p className="i01-locked-message" role="status">
                    Rozmowa zakończona. Zapisana notatka: {conversation.note || "brak"}
                  </p>
                )}
              </>
            ) : null}
          </section>

          <section className="i01-stage-section" aria-labelledby="i01-decision-title">
            <div className="i01-stage-heading">
              <span className="i01-step-icon" aria-hidden="true">
                <CircleHelp />
              </span>
              <div>
                <p className="i01-eyebrow">Krok 3</p>
                <h2 id="i01-decision-title">Decyzja po rozmowie</h2>
              </div>
            </div>
            {!conversation.completed ? (
              <p className="i01-locked-message">
                Decyzję zapiszesz po zakończeniu przykładowej rozmowy.
              </p>
            ) : (
              <form className="i01-decision-form" onSubmit={saveDecision}>
                <ChoiceGroup
                  name="i01-next-step"
                  legend="Z kim iść dalej?"
                  value={decision}
                  onChange={setDecision}
                  options={[
                    { value: "continue", label: "Kontynuuję do kolejnego etapu" },
                    { value: "stop", label: "Kończę proces" },
                  ]}
                />
                <label className="i01-notes-label" htmlFor="i01-decision-note">
                  Uzasadnienie <span>(opcjonalnie)</span>
                </label>
                <Textarea
                  id="i01-decision-note"
                  maxLength={2000}
                  value={decisionNote}
                  onChange={(event) => setDecisionNote(event.target.value)}
                />
                <div className="i01-form-actions">
                  <Button type="submit">
                    {decisionComplete ? "Zaktualizuj decyzję" : "Zapisz decyzję"}
                  </Button>
                  {decisionComplete && (
                    <span className="i01-saved-label" role="status">
                      <Check aria-hidden="true" />
                      {state.i01.decision.outcome === "continue"
                        ? "Kolejny etap zapisany"
                        : "Zakończenie procesu zapisane"}
                    </span>
                  )}
                </div>
              </form>
            )}
          </section>

          <details className="i01-fact-key">
            <summary>Klucz faktów dla osoby prowadzącej</summary>
            <p className="i01-key-intro">
              Otwórz po zebraniu ocen. Wynik 8 h → 5 h jest opisem fikcyjnego pilotażu, a nie
              dowodem wpływu samego asystenta.
            </p>
            <dl>
              {i01FactKey.map((fact) => (
                <div key={fact.title}>
                  <dt>{fact.title}</dt>
                  <dd>{fact.text}</dd>
                </div>
              ))}
            </dl>
          </details>
        </div>

        <aside className="i01-side" aria-label="Postęp i kontekst ćwiczenia">
          <section className="i01-role-brief" aria-labelledby="i01-role-title">
            <div className="i01-role-heading">
              <div>
                <p className="i01-eyebrow">Brief roli · {i01Role.company}</p>
                <h2 id="i01-role-title" tabIndex={-1}>
                  {i01Role.title}
                </h2>
              </div>
              <span className="i01-category">{i01Role.category}</span>
            </div>
            <p>{i01Role.summary}</p>
            <ul className="i01-role-facts">
              <li>{i01Role.location}</li>
              <li>{i01Role.contract}</li>
            </ul>
            <details className="i01-role-details">
              <summary>Zakres roli</summary>
              <p>{i01Role.interviewFocus}</p>
              <ul className="i01-responsibilities">
                {i01Role.responsibilities.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </details>
          </section>

          <section className="i01-side-sheet">
            <h2>Postęp oceny</h2>
            {i01Formats.map((format) => {
              const review = reviews[format];
              return (
                <div className="i01-review-summary" key={format}>
                  <div>
                    <strong>
                      {i01VariantLabels[format].short} · {i01VariantLabels[format].label}
                    </strong>
                    <span>
                      {review.savedAt
                        ? review.invite === "yes"
                          ? "Zapraszam"
                          : review.invite === "no"
                            ? "Nie zapraszam"
                            : "Bez decyzji o zaproszeniu"
                        : "Brak oceny"}
                    </span>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    aria-label={`Otwórz wariant ${i01VariantLabels[format].short}`}
                    onClick={() => {
                      setActiveFormat(format);
                      setMessage("");
                      document.getElementById(`i01-format-${format}`)?.focus();
                    }}
                  >
                    Otwórz
                  </Button>
                </div>
              );
            })}
            <p className="i01-local-note">
              Oceny i decyzja zapisują się w lokalnym scenariuszu tej przeglądarki.
            </p>
          </section>
        </aside>
      </div>

      {message && (
        <p className="i01-live-status" role="status">
          {message}
        </p>
      )}
      {state.i01.decision.outcome && (
        <p className="i01-final-status" role="status">
          Decyzja po rozmowie:{" "}
          {state.i01.decision.outcome === "continue" ? "kontynuuję" : "kończę proces"}.
        </p>
      )}
    </section>
  );
}
