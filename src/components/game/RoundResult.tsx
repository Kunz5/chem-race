import { Button } from '@/components/ui/button';

interface RoundResultProps {
  winner: string | null;
  correctAnswer: string;
  playerRole: string;
  onNext: () => void;
  roundNumber: number;
  isLastRound: boolean;
}

export function RoundResult({ winner, correctAnswer, playerRole, onNext, roundNumber, isLastRound }: RoundResultProps) {
  const iWon = winner === playerRole;
  const noWinner = winner === 'none';

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4">
      <p className="mb-2 font-display text-sm uppercase tracking-widest text-muted-foreground">
        Round {roundNumber} Result
      </p>

      {noWinner ? (
        <h2 className="mb-4 font-display text-3xl font-bold text-neon-yellow">No Winner This Round!</h2>
      ) : iWon ? (
        <h2 className="mb-4 font-display text-3xl font-bold text-accent neon-glow-green">🏆 You Won!</h2>
      ) : (
        <h2 className="mb-4 font-display text-3xl font-bold text-secondary neon-glow-pink">Opponent Was Faster!</h2>
      )}

      <div className="mb-8 rounded-xl border-2 border-accent bg-accent/10 px-8 py-4 neon-box-green">
        <p className="text-sm text-muted-foreground">Correct Answer</p>
        <p className="font-display text-2xl font-bold text-accent">{correctAnswer}</p>
      </div>

      {playerRole === 'player1' && !isLastRound && (
        <Button
          onClick={onNext}
          className="h-14 px-8 text-lg font-bold border-2 border-primary bg-primary/10 text-primary hover:bg-primary/20 neon-box-blue"
        >
          Next Round →
        </Button>
      )}

      {playerRole !== 'player1' && !isLastRound && (
        <p className="text-muted-foreground animate-pulse-neon">Waiting for next round...</p>
      )}
    </div>
  );
}
