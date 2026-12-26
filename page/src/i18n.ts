/** The page's words, in the reader's language (English otherwise). */
const en = {
  title: "Answers",
  ask: "What do you want to know?",
  askHint: "Office answers first, from what you may open. Then your team can.",
  askButton: "Ask",
  asking: "Office is looking for an answer beside this page…",
  helped: "Did the answer help? If not, your team can answer.",
  noAnswer: "Office found no answer in what you may open.",
  cannot: (why: string) => `${why} Your team can still answer.`,
  closed: "You closed the answer. Your team can still answer.",
  askTeam: "Ask the team",
  enough: "It helped",
  asked: "Your question is on the team's board.",
  boardOnly:
    "You may read this board, not add to it: ask somebody of the team to put your question there.",
  lists: "Questions",
  tab: { waiting: "Waiting", yours: "Yours", answered: "Answered" },
  list: {
    waiting: "Waiting for an answer",
    yours: "Yours",
    answered: "Answered",
  },
  empty: {
    waiting: "No question waits for an answer. Ask one above.",
    yours: "You asked nothing yet. Write your question above.",
    answered:
      "Nothing is answered yet. Open a question that waits, and answer it.",
  },
  emptyRead: "Nothing is here yet. Questions of the team will show here.",
  you: "you",
  left: "somebody who left the team",
  askedBy: (who: string) => `Asked by ${who}`,
  has: (who: string) => `${who} is on it`,
  waits: "Waiting",
  answered: "Answered",
  truncated:
    "This board has more than 5,000 cards. You see the questions among the 5,000 changed last.",
  loading: "Loading the questions…",
  failed: "The questions could not be read.",
  retry: "Try again",
  question: "Question",
  none: "Select a question to read or answer it.",
  gone: "This question is no longer on the board.",
  openCard: "Open the card",
  openCardHint: "The details and the comments are on the card.",
  answer: "Your answer",
  answerHint: "It becomes a page of a notebook. You choose which one next.",
  save: "Save as a page",
  saving: "Saving…",
  existing: "A page answers it already",
  address: "Address of the page",
  addressHint:
    "Open the page in Office, and copy its address from the browser.",
  notAPage: "This is not the address of a page of Office.",
  link: "Link this page",
  noPage: "Mark as answered, without a page",
  noPageHint: "For a short answer that you gave in a comment.",
  toAnswer: "You may read this question, not answer it.",
  withPage:
    "The answer is a page. Open the card, and select the page under Answer.",
  mayNot:
    "When the page is in a notebook that you may not open, the card says so in place of its title.",
  withoutPage: "It was answered without a page. The card has the comments.",
  done: "Answered.",
  doneFor: (who: string) => `Answered. ${who} finds it under Yours.`,
  meanwhile: "Somebody answered it before you. Your text is kept below.",
  meanwhilePage: (page: string) =>
    `Somebody answered it before you. Your page “${page}” is in its notebook, and is not linked to the question.`,
  meanwhileNone: "Somebody answered it before you.",
  kept: "Your text, not saved",
  discard: "Remove my text",
  notLinked: (page: string) =>
    `Your page “${page}” is made, but the question still waits.`,
  linkAgain: "Link it again",
  undone: "The question waits for an answer again.",
  undonePage:
    "The question waits for an answer again. The page stays in its notebook.",
};

const fr: typeof en = {
  title: "Réponses",
  ask: "Que voulez-vous savoir ?",
  askHint:
    "Office répond d'abord, avec ce que vous pouvez ouvrir. Votre équipe ensuite.",
  askButton: "Demander",
  asking: "Office cherche une réponse à côté de cette page…",
  helped: "Cette réponse vous aide ? Sinon, votre équipe peut répondre.",
  noAnswer: "Office n'a trouvé aucune réponse dans ce que vous pouvez ouvrir.",
  cannot: (why) => `${why} Votre équipe peut quand même répondre.`,
  closed: "Vous avez fermé la réponse. Votre équipe peut quand même répondre.",
  askTeam: "Demander à l'équipe",
  enough: "Elle m'aide",
  asked: "Votre question est sur le tableau de l'équipe.",
  boardOnly:
    "Vous pouvez lire ce tableau, pas y ajouter : demandez à quelqu'un de l'équipe d'y mettre votre question.",
  lists: "Questions",
  tab: { waiting: "En attente", yours: "Les vôtres", answered: "Avec réponse" },
  list: {
    waiting: "En attente d'une réponse",
    yours: "Les vôtres",
    answered: "Avec réponse",
  },
  empty: {
    waiting: "Aucune question n'attend de réponse. Posez-en une ci-dessus.",
    yours: "Vous n'avez encore rien demandé. Écrivez votre question ci-dessus.",
    answered:
      "Aucune réponse pour l'instant. Ouvrez une question en attente, et répondez.",
  },
  emptyRead:
    "Rien ici pour l'instant. Les questions de l'équipe s'afficheront ici.",
  you: "vous",
  left: "une personne qui a quitté l'équipe",
  askedBy: (who) => `Posée par ${who}`,
  has: (who) => `${who} s'en occupe`,
  waits: "En attente",
  answered: "Avec réponse",
  truncated:
    "Ce tableau a plus de 5 000 cartes. Vous voyez les questions parmi les 5 000 modifiées en dernier.",
  loading: "Chargement des questions…",
  failed: "Les questions n'ont pas pu être lues.",
  retry: "Réessayer",
  question: "Question",
  none: "Sélectionnez une question pour la lire ou y répondre.",
  gone: "Cette question n'est plus sur le tableau.",
  openCard: "Ouvrir la carte",
  openCardHint: "Les détails et les commentaires sont sur la carte.",
  answer: "Votre réponse",
  answerHint: "Elle devient une page d'un carnet, que vous choisissez ensuite.",
  save: "Enregistrer comme page",
  saving: "Enregistrement…",
  existing: "Une page y répond déjà",
  address: "Adresse de la page",
  addressHint:
    "Ouvrez la page dans Office, et copiez son adresse depuis le navigateur.",
  notAPage: "Ce n'est pas l'adresse d'une page d'Office.",
  link: "Lier cette page",
  noPage: "Clore la question, sans page",
  noPageHint: "Pour une réponse courte, donnée en commentaire.",
  toAnswer: "Vous pouvez lire cette question, pas y répondre.",
  withPage:
    "La réponse est une page. Ouvrez la carte, et sélectionnez la page sous Réponse.",
  mayNot:
    "Si la page est dans un carnet que vous ne pouvez pas ouvrir, la carte le dit à la place de son titre.",
  withoutPage:
    "Une réponse a été donnée sans page. Les commentaires sont sur la carte.",
  done: "Réponse donnée.",
  doneFor: (who) => `Réponse donnée. ${who} la trouve sous Les vôtres.`,
  meanwhile:
    "Quelqu'un a répondu avant vous. Votre texte est gardé ci-dessous.",
  meanwhilePage: (page) =>
    `Quelqu'un a répondu avant vous. Votre page « ${page} » est dans son carnet, sans lien avec la question.`,
  meanwhileNone: "Quelqu'un a répondu avant vous.",
  kept: "Votre texte, non enregistré",
  discard: "Retirer mon texte",
  notLinked: (page) =>
    `Votre page « ${page} » est créée, mais la question attend toujours.`,
  linkAgain: "La lier à nouveau",
  undone: "La question attend de nouveau une réponse.",
  undonePage:
    "La question attend de nouveau une réponse. La page reste dans son carnet.",
};

export type Words = typeof en;
export const wordsFor = (locale: string): Words =>
  locale.toLowerCase().startsWith("fr") ? fr : en;
