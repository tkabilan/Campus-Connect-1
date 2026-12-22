import { useState } from 'react';
import { CheckCircle2, RotateCcw, ArrowRight, XCircle } from 'lucide-react';
import type { QuizQuestion } from '../../types';
import { Button, Card, ProgressBar } from '../ui/Primitives';

export function QuizWidget({
  title,
  subtitle,
  questions,
  onComplete,
}: {
  title: string;
  subtitle: string;
  questions: QuizQuestion[];
  onComplete?: (score: number, total: number) => void;
}) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [finished, setFinished] = useState(false);

  const current = questions[index];
  const score = questions.reduce(
    (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
    0
  );

  const handleSelect = (optIndex: number) => {
    if (selected !== null) return;
    setSelected(optIndex);
    setAnswers((prev) => ({ ...prev, [current.id]: optIndex }));
  };

  const handleNext = () => {
    if (index + 1 < questions.length) {
      setIndex((i) => i + 1);
      setSelected(null);
    } else {
      setFinished(true);
      const finalScore = questions.reduce(
        (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
        0
      );
      onComplete?.(finalScore, questions.length);
    }
  };

  const handleReset = () => {
    setIndex(0);
    setSelected(null);
    setAnswers({});
    setFinished(false);
  };

  if (finished) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <Card className="p-6 sm:p-8 max-w-2xl">
        <div className="space-y-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Assessment Complete · {title}
          </p>
          <div className="flex items-baseline gap-3">
            <h3 className="text-4xl font-bold text-slate-900 dark:text-white tabular-nums">
              {score} / {questions.length}
            </h3>
            <span className="text-sm text-slate-500 dark:text-slate-400 tabular-nums">
              {pct}% accuracy
            </span>
          </div>
          <ProgressBar
            value={pct}
            color={pct >= 75 ? 'emerald' : pct >= 50 ? 'blue' : 'amber'}
          />
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {pct >= 80
              ? 'Strong mastery across this set. Review any missed explanations and move to the next module.'
              : pct >= 60
              ? 'Good foundation. Revisit the explanations below to lock in the remaining concepts.'
              : 'Keep practicing. Retry this quiz after reviewing your subject notes.'}
          </p>
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
            {questions.map((q, qi) => {
              const userAns = answers[q.id];
              const isCorrect = userAns === q.correctIndex;
              return (
                <div key={q.id} className="flex items-start gap-2.5 text-xs">
                  {isCorrect ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-0.5">
                    <p className="font-medium text-slate-800 dark:text-slate-100">
                      {qi + 1}. {q.question}
                    </p>
                    <p className="text-slate-500 dark:text-slate-400">
                      Correct: {q.options[q.correctIndex]} — {q.explanation}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="pt-2">
            <Button variant="secondary" onClick={handleReset}>
              <RotateCcw className="w-4 h-4" />
              Retake Quiz
            </Button>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6 max-w-2xl space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>
        </div>
        <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
          {index + 1} / {questions.length}
        </span>
      </div>
      <ProgressBar value={((index + 1) / questions.length) * 100} color="violet" />
      <div className="space-y-4 pt-1">
        <p className="text-xs text-slate-500 dark:text-slate-400">{current.category}</p>
        <p className="text-base font-medium text-slate-900 dark:text-white leading-snug">
          {current.question}
        </p>
        <div className="space-y-2.5">
          {current.options.map((option, optIdx) => {
            const isPicked = selected === optIdx;
            const isRight = optIdx === current.correctIndex;
            let styles =
              'border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 text-slate-800 dark:text-slate-200';
            if (selected !== null) {
              if (isRight) {
                styles =
                  'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200';
              } else if (isPicked && !isRight) {
                styles =
                  'border-red-500 bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-200';
              } else {
                styles =
                  'border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500';
              }
            }
            return (
              <button
                key={option}
                type="button"
                onClick={() => handleSelect(optIdx)}
                disabled={selected !== null}
                className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-colors flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default ${styles}`}
              >
                <span>{option}</span>
                {selected !== null && isRight && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                )}
                {selected !== null && isPicked && !isRight && (
                  <XCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
                )}
              </button>
            );
          })}
        </div>
        {selected !== null && (
          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#0B132B] border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
            <span className="font-semibold text-slate-900 dark:text-white">Explanation: </span>
            {current.explanation}
          </div>
        )}
      </div>
      <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
        <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          Score so far: {score} / {index + (selected !== null ? 1 : 0)}
        </span>
        <Button onClick={handleNext} disabled={selected === null}>
          {index + 1 === questions.length ? 'Finish Quiz' : 'Next Question'}
          <ArrowRight className="w-4 h-4" />
        </Button>
      </div>
    </Card>
  );
}
