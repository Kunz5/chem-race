interface CountdownProps {
  count: number;
}

export function Countdown({ count }: CountdownProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4">
      <p className="mb-4 font-display text-xl text-accent neon-glow-green">Both players connected! ✅</p>
      <div className="animate-scale-in" key={count}>
        <p className="font-display text-[10rem] font-black leading-none text-primary neon-glow-blue sm:text-[14rem]">
          {count === 0 ? 'GO!' : count}
        </p>
      </div>
    </div>
  );
}
