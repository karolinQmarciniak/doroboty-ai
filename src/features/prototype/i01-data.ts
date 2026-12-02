import type { I01Format, I01Topic } from "./model";

export const i01Role = {
  title: "AI Operations Specialist",
  company: "BrightLabs",
  category: "Apply",
  location: "Warszawa · stacjonarnie",
  contract: "Umowa o pracę · 11 000–16 000 zł brutto / mies.",
  summary:
    "Usprawnij powtarzalny proces z użyciem AI: rozpoznaj problem, przygotuj rozwiązanie, sprawdź wyniki z zespołem i opisz bezpieczną ścieżkę na wypadek błędu.",
  responsibilities: [
    "Rozpisanie procesu i wyjątków razem z osobami, które wykonują tę pracę.",
    "Przygotowanie małej automatyzacji lub prototypu AI oraz sprawdzenie jego odpowiedzi.",
    "Zmierzony pilotaż, instrukcja dla zespołu i ręczny sposób obsługi błędów.",
  ],
  interviewFocus: "Własny wkład, praca zespołu, sposób pomiaru i ograniczenia wdrożenia.",
};

export const i01Candidate = {
  id: "I01-01",
  name: "Iga Wysocka",
  label: "Zgłoszenie demonstracyjne · dane fikcyjne",
  project: "Asystent wyszukiwania odpowiedzi dla zespołu wsparcia",
};

export const i01Facts = [
  {
    id: "problem",
    question: "Jaki problem miało rozwiązać wdrożenie?",
    text: "Zespół obsługi klienta korzystał z sześciu osobnych źródeł wiedzy, a mediana pierwszej odpowiedzi wynosiła osiem godzin.",
  },
  {
    id: "contribution",
    question: "Jaki był Twój własny wkład?",
    text: "Iga Wysocka przeprowadziła pięć rozmów z konsultantami, pogrupowała 14 powtarzających się tematów, przygotowała prototyp asystenta wyszukującego odpowiedzi w bazie wiedzy i oceniła go na 120 testowych pytaniach.",
  },
  {
    id: "teamwork",
    question: "Co zrobił zespół?",
    text: "Zespół danych podłączył trzy źródła, product manager ustalił zakres pilotażu, a liderka obsługi sprawdzała jakość odpowiedzi. Iga nie odpowiadała za wdrożenie produkcyjne ani uprawnienia do danych.",
  },
  {
    id: "outcome",
    question: "Jaki był rezultat?",
    text: "W trzytygodniowym pilotażu 73 ze 120 pytań uzyskały odpowiedź zaakceptowaną bez edycji, a mediana pierwszej odpowiedzi spadła z ośmiu do pięciu godzin.",
  },
] as const;

export const i01Paragraph = i01Facts.map((fact) => fact.text).join(" ");

export const i01VariantLabels: Record<I01Format, { short: string; label: string }> = {
  paragraph: { short: "A", label: "Opis swobodny" },
  questions: { short: "B", label: "Pytania i odpowiedzi" },
};

export const i01Topics: Record<
  I01Topic,
  { label: string; question: string; exampleAnswer: string }
> = {
  contribution: {
    label: "Własny wkład",
    question: "Które elementy przygotowałaś samodzielnie, a co należało do zespołu?",
    exampleAnswer:
      "Sama przeprowadziłam rozmowy, uporządkowałam tematy, przygotowałam prototyp i oceniłam 120 pytań. Zespół danych podłączył źródła, a wdrożenie produkcyjne i uprawnienia były poza moją odpowiedzialnością.",
  },
  teamwork: {
    label: "Praca zespołu",
    question: "Jak podzieliliście pracę podczas pilotażu?",
    exampleAnswer:
      "Product manager ustalił jego zakres, zespół danych podłączył trzy źródła, a liderka obsługi sprawdzała jakość odpowiedzi. Ja prowadziłam rozmowy i przygotowałam prototyp.",
  },
  measurement: {
    label: "Pomiar rezultatu",
    question: "Z jakim okresem porównaliście czas odpowiedzi i kogo obejmował pilotaż?",
    exampleAnswer:
      "Opis mówi o trzytygodniowym pilotażu i zmianie mediany z ośmiu do pięciu godzin. Nie podaje porównywalnego okresu bazowego ani liczby osób i zmian.",
  },
  limitations: {
    label: "Ograniczenia",
    question: "Jakie wyniki lub informacje mogłyby zmienić interpretację pilotażu?",
    exampleAnswer:
      "Nie mamy grupy porównawczej ani wskaźnika błędnych odpowiedzi po wdrożeniu. Sama zmiana czasu nie pozwala przypisać efektu wyłącznie asystentowi.",
  },
};

export const i01FactKey = [
  {
    title: "Wkład kandydatki",
    text: "Pięć rozmów z konsultantami, grupowanie 14 tematów, prototyp wyszukiwania w bazie wiedzy oraz ocena 120 pytań.",
  },
  {
    title: "Praca zespołu",
    text: "Zespół danych podłączył źródła, product manager określił zakres, liderka obsługi weryfikowała odpowiedzi. Kandydatka nie odpowiadała za produkcyjne wdrożenie ani uprawnienia.",
  },
  {
    title: "Wynik",
    text: "73/120 zaakceptowanych odpowiedzi bez edycji; mediana pierwszej odpowiedzi 8 h → 5 h w trzytygodniowym pilotażu.",
  },
  {
    title: "Braki informacji",
    text: "Brak porównywalnego okresu bazowego, liczby konsultantów i zmian, opisu doboru 120 pytań oraz wskaźnika błędnych odpowiedzi po wdrożeniu. Nie wiadomo też, kto odpowiadał za wdrożenie produkcyjne i dostępy.",
  },
];
