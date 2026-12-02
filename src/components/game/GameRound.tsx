import { cn } from '@/lib/utils';

interface GameRoundProps {
  formula: string;
  options: string[];
  myAnswer: string | null;
  correctAnswer: string;
  roundNumber: number;
  onAnswer: (answer: string) => void;
}

export function GameRound({ formula, options, myAnswer, correctAnswer, roundNumber, onAnswer }: GameRoundProps) {
  const answered = myAnswer !== null;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-8">
      <p className="mb-2 font-display text-sm uppercase tracking-widest text-muted-foreground">
        Round {roundNumber} of 3
      </p>

      <div className="mb-8 rounded-xl border-2 border-primary bg-muted/30 px-8 py-4 neon-box-blue">
        <p className="font-display text-5xl font-black text-primary neon-glow-blue sm:text-7xl">
          {formula}
        </p>
      </div>

      <p className="mb-6 text-sm text-muted-foreground">
        {answered ? 'Answer locked! Waiting for opponent...' : 'Tap the correct compound name!'}
      </p>

      <div className="grid w-full max-w-lg grid-cols-3 gap-3">
        {options.map((option, i) => {
          const isMyAnswer = myAnswer === option;
          return (
            <button
              key={i}
              onClick={() => !answered && onAnswer(option)}
              disabled={answered}
              className={cn(
                'rounded-lg border-2 px-2 py-4 font-body text-sm font-semibold transition-all sm:text-base',
                !answered && 'border-muted-foreground/30 bg-muted/50 text-foreground hover:border-primary hover:bg-primary/10 hover:neon-box-blue active:scale-95',
                answered && !isMyAnswer && 'border-muted/30 bg-muted/20 text-muted-foreground opacity-50',
                isMyAnswer && 'border-neon-yellow bg-neon-yellow/10 text-neon-yellow neon-box-blue scale-95',
              )}
            >
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
}
