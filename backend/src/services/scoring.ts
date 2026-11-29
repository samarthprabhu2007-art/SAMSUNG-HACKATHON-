export type AnswerOption = "A" | "B" | "C" | "D";
export type QuestionTier = "memory" | "application" | "hard";

export interface Question {
  id: number;
  tier: QuestionTier;
  question: string;
  options: { A: string; B: string; C: string; D: string };
  correct: AnswerOption;
  explanation: string;
  points: { correct: number; wrong: number };
}

export interface Quiz {
  questions: Question[];
  generatedAt: string;
  topic: string;
}

export interface UserAnswers {
  [questionId: number]: AnswerOption;
}

export interface GradeResult {
  totalScore: number;
  maxPossibleScore: number;
  accuracy: number;
  breakdown: {
    memory: { correct: number; wrong: number; score: number };
    application: { correct: number; wrong: number; score: number };
    hard: { correct: number; wrong: number; score: number };
  };
  questionResults: {
    id: number;
    tier: QuestionTier;
    userAnswer: AnswerOption | "unanswered";
    correct: boolean;
    explanation: string;
    pointsAwarded: number;
  }[];
}

export function gradeQuiz(userAnswers: UserAnswers, quiz: Quiz): GradeResult {
  const breakdown: GradeResult["breakdown"] = {
    memory: { correct: 0, wrong: 0, score: 0 },
    application: { correct: 0, wrong: 0, score: 0 },
    hard: { correct: 0, wrong: 0, score: 0 },
  };

  let totalScore = 0;
  let maxPossibleScore = 0;
  let totalWeight = 0;
  let weightedCorrect = 0;
  const questionResults: GradeResult["questionResults"] = [];

  for (const question of quiz.questions) {
    const userAnswer = userAnswers[question.id] ?? "unanswered";
    const isCorrect = userAnswer === question.correct;
    const pointsAwarded = isCorrect
      ? question.points.correct
      : question.points.wrong;

    totalScore += pointsAwarded;
    maxPossibleScore += question.points.correct;

    const questionWeight = question.points.correct;
    totalWeight += questionWeight;
    if (isCorrect) {
      weightedCorrect += questionWeight;
    }

    breakdown[question.tier].score += pointsAwarded;
    if (isCorrect) {
      breakdown[question.tier].correct += 1;
    } else {
      breakdown[question.tier].wrong += 1;
    }

    questionResults.push({
      id: question.id,
      tier: question.tier,
      userAnswer,
      correct: isCorrect,
      explanation: question.explanation,
      pointsAwarded,
    });
  }

  totalScore = Math.max(0, totalScore);

  // Weighted accuracy: harder questions count more because they have higher correct points.
  const accuracy = totalWeight === 0 ? 0 : weightedCorrect / totalWeight;

  return {
    totalScore,
    maxPossibleScore,
    accuracy,
    breakdown,
    questionResults,
  };
}

export interface SessionMetrics {
  sessionTimeMinutes: number;
  accuracy: number;
  streakMultiplier: number;
  gradeResult: GradeResult;
}

export interface RewardResult {
  epEarned: number;
  epBreakdown: {
    baseEP: number;
    accuracyMultiplier: number;
    streakMultiplier: number;
    bonusEP: number;
  };
  wardenMessage: string;
  passed: boolean;
  tier: "failed" | "bronze" | "silver" | "gold" | "perfect";
}

export function calculateRewards(session: SessionMetrics): RewardResult {
  const BASE_RATE = 0.5;
  const { sessionTimeMinutes, accuracy, streakMultiplier, gradeResult } =
    session;

  // Core EP formula: (T * B) * (A^2) * S
  const baseEP = sessionTimeMinutes * BASE_RATE;
  const accuracyMultiplier = Math.pow(accuracy, 2);
  const epEarned = Math.round(baseEP * accuracyMultiplier * streakMultiplier);

  const hardCorrect = gradeResult.breakdown.hard.correct;
  const bonusEP = hardCorrect * 5;
  const totalEP = epEarned + bonusEP;

  const passed = accuracy >= 0.6;
  let tier: RewardResult["tier"];

  if (accuracy < 0.6) tier = "failed";
  else if (accuracy < 0.7) tier = "bronze";
  else if (accuracy < 0.8) tier = "silver";
  else if (accuracy < 0.95) tier = "gold";
  else tier = "perfect";

  const wardenMessages = {
    failed: `UNACCEPTABLE. You scored ${Math.round(accuracy * 100)}%. That is not studying, that is wasting time. No rewards. Come back when you are serious.`,
    bronze: `Barely passing. ${Math.round(accuracy * 100)}% is the minimum. You earned ${totalEP} EP. Do not celebrate.`,
    silver: `Adequate. ${Math.round(accuracy * 100)}% shows you were present. ${totalEP} EP granted. You can do better.`,
    gold: `Good. ${Math.round(accuracy * 100)}% - you earned your leisure. ${totalEP} EP deposited. Do not waste it.`,
    perfect: `Exceptional. ${Math.round(accuracy * 100)}% - perfect execution. ${totalEP} EP granted. This is the standard.`,
  };

  return {
    epEarned: totalEP,
    epBreakdown: {
      baseEP,
      accuracyMultiplier,
      streakMultiplier,
      bonusEP,
    },
    wardenMessage: wardenMessages[tier],
    passed,
    tier,
  };
}
