import { Button } from '@/components/ui/button';
import { Zap, Trophy } from 'lucide-react';

interface FinalScoreboardProps {
  player1Score: number;
  player2Score: number;
  playerRole: string;
  onPlayAgain: () => void;
  loading: boolean;
}

export function FinalScoreboard({ player1Score, player2Score, playerRole, onPlayAgain, loading }: FinalScoreboardProps) {
  const myScore = playerRole === 'player1' ? player1Score : player2Score;
  const opponentScore = playerRole === 'player1' ? player2Score : player1Score;
  const iWon = myScore > opponentScore;
  const tie = myScore === opponentScore;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4">
      <div className="mb-6 flex items-center gap-2">
        <Zap className="h-8 w-8 text-neon-yellow" />
        <h1 className="font-display text-3xl font-bold text-primary neon-glow-blue sm:text-4xl">GAME OVER</h1>
        <Zap className="h-8 w-8 text-neon-yellow" />
      </div>

      {tie ? (
        <h2 className="mb-6 font-display text-2xl text-neon-yellow">It's a Tie!</h2>
      ) : iWon ? (
        <div className="mb-6 flex items-center gap-2">
          <Trophy className="h-10 w-10 text-accent" />
          <h2 className="font-display text-3xl font-bold text-accent neon-glow-green">YOU WIN!</h2>
          <Trophy className="h-10 w-10 text-accent" />
        </div>
      ) : (
        <h2 className="mb-6 font-display text-2xl text-secondary neon-glow-pink">You Lost — Better Luck Next Time!</h2>
      )}

      <div className="mb-8 grid grid-cols-3 items-center gap-6 rounded-xl border-2 border-muted bg-card p-6">
        <div className="text-center">
          <p className="text-sm text-muted-foreground">You</p>
          <p className="font-display text-5xl font-black text-primary">{myScore}</p>
        </div>
        <div className="font-display text-2xl text-muted-foreground">vs</div>
        <div className="text-center">
          <p className="text-sm text-muted-foreground">Opponent</p>
          <p className="font-display text-5xl font-black text-secondary">{opponentScore}</p>
        </div>
      </div>

      <Button
        onClick={onPlayAgain}
        disabled={loading}
        className="h-14 px-8 text-lg font-bold border-2 border-accent bg-accent/10 text-accent hover:bg-accent/20 neon-box-green"
      >
        {loading ? 'Restarting...' : '⚡ Play Again'}
      </Button>
    </div>
  );
}
