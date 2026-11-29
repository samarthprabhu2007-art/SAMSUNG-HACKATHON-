import { useEffect, useState } from "react";

export default function GuestDemo({ setPage }) {
  const [stage, setStage] = useState("study");
  const [feedback, setFeedback] = useState("");
  const [breakEndsAt, setBreakEndsAt] = useState(null);
  const [seconds, setSeconds] = useState(60);

  useEffect(() => {
    if (breakEndsAt === null) return;
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((breakEndsAt - Date.now()) / 1000));
      setSeconds(remaining);
      if (remaining === 0) {
        setBreakEndsAt(null);
        setStage("done");
      }
    };
    const timer = window.setInterval(tick, 250);
    return () => window.clearInterval(timer);
  }, [breakEndsAt]);

  return (
    <main className="guest-demo">
      <section className="demo-card page-enter">
        <header><span>GrindGuard demo</span><button onClick={() => setPage("auth")}>Exit demo</button></header>
        {stage === "study" && <>
          <h1>Study note</h1>
          <p>Active recall means retrieving information from memory. After reading a chapter, close the book and explain the idea in your own words.</p>
          <button onClick={() => setStage("quiz")}>Take the one-question quiz</button>
        </>}
        {stage === "quiz" && <>
          <h1>Which activity uses active recall?</h1>
          <button onClick={() => setFeedback("Rereading shows you the answer again. Try the activity that asks you to remember it.")}>Reread a highlighted paragraph</button>
          <button onClick={() => setStage("reward")}>Explain the idea with the book closed</button>
          <p role="status">{feedback}</p>
        </>}
        {stage === "reward" && <>
          <h1>You earned 1 EP</h1>
          <p>Correct! Explaining the idea from memory is active recall. Your point buys one minute of break time.</p>
          <button onClick={() => {
            setBreakEndsAt(Date.now() + 60_000);
            setStage("break");
          }}>Spend 1 EP on a break</button>
        </>}
        {stage === "break" && <>
          <h1>Enjoy your break</h1>
          <p role="timer" aria-label="Break time remaining">{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}</p>
          <button onClick={() => {
            setBreakEndsAt(null);
            setStage("done");
          }}>Finish break early</button>
        </>}
        {stage === "done" && <>
          <h1>Break complete</h1>
          <p>Create an account to study with your own notes and save your progress.</p>
          <button onClick={() => setPage("signup")}>Create account</button>
        </>}
      </section>
    </main>
  );
}
