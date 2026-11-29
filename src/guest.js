import { calculateRewards, gradeQuiz } from "../backend/src/services/scoring.ts";

export const sampleNotes = "Active recall means retrieving information from memory. Close your notes, explain an idea, then check what you missed. Spaced practice means revisiting material across several days. Combine the two by testing yourself again tomorrow.";

export const sampleQuiz = {
  topic: "Active recall and spaced practice",
  questions: [
    {
      id: 1, tier: "memory", question: "What does active recall involve?",
      options: { A: "Highlighting a definition", B: "Retrieving an idea from memory", C: "Copying a page", D: "Rereading your notes" },
      correct: "B", explanation: "Active recall asks you to retrieve information from memory.",
      points: { correct: 1, wrong: -0.5 },
    },
    {
      id: 2, tier: "application", question: "Which plan combines recall with spaced practice?",
      options: { A: "Reread the chapter twice today", B: "Copy today's notes tomorrow", C: "Explain the idea from memory today and again tomorrow", D: "Highlight each definition" },
      correct: "C", explanation: "Both sessions use retrieval and the day between them spaces the practice.",
      points: { correct: 2, wrong: -1 },
    },
  ],
};

// Each visit owns its own ledger. Guest requests never fall through to the network.
export function createGuestApi() {
  let balance = 0;
  const history = [];
  const sessions = [];
  async function request(path, options = {}) {
    const body = options.body ? JSON.parse(options.body) : {};
    switch (path) {
      case "/quiz/generate":
        return Response.json({ quiz: sampleQuiz });
      case "/quiz/grade":
        return Response.json({ gradeResult: gradeQuiz(body.userAnswers, body.quiz) });
      case "/rewards/calculate":
        return Response.json({ rewardResult: calculateRewards(body) });
      case "/progress/guest": {
        if (options.method !== "POST") return Response.json({ history });
        balance += body.epEarned;
        const entry = { ...body, id: crypto.randomUUID(), completedAt: new Date().toISOString(), epBalance: balance };
        history.unshift(entry);
        return Response.json({ entry });
      }
      case "/ep/guest":
        return Response.json({ epBalance: balance });
      case "/rewards/spend":
        if (!Number.isInteger(body.minutes) || body.minutes <= 0 || body.minutes > balance) {
          return Response.json({ error: "Choose a duration within your EP balance." }, { status: 400 });
        }
        balance -= body.minutes;
        return Response.json({ updatedBalance: balance });
      case "/sessions": {
        const session = { ...body, id: crypto.randomUUID() };
        sessions.unshift(session);
        return Response.json({ session });
      }
      case "/sessions/guest/pending":
        return Response.json({ sessions: sessions.filter(s => s.status === "pending_quiz") });
      default: {
        const session = sessions.find(s => path === `/sessions/${s.id}`);
        if (session && options.method === "PATCH") {
          session.status = body.status;
          return Response.json({ session });
        }
        return Response.json({ error: "Sign in to use this feature." }, { status: 403 });
      }
    }
  }
  return { guest: true, request, notify() {} };
}
