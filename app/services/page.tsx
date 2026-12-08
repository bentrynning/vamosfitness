import AppFeature from "../components/app-feature";
import Download from "../components/download";

export const metadata = {
  title: "The app",
  description: "Meet your football training partner. Guided exercises, four-week training programs and progress tracking in the Vamos app.",
};

export default function AppPage() {
  return (
    <>
      <section className="wrap page-heading"><p className="eyebrow">VAMOS FOOTBALL FITNESS</p><h1>YOUR AMBITION.<br /><em className="accent">IN YOUR POCKET.</em></h1><p>Turn the will to improve into a plan you can follow. Football-specific training, right where you need it.</p></section>
      <AppFeature />
      <section className="wrap section">
        {[
          ["01", "A plan, not guesswork.", "Follow a four-week program, track your sessions and see the work add up. Build consistency one training day at a time."],
          ["02", "Know your next move.", "Clear, professional exercise instructions help you focus on how you move. Bring your training partner to the pitch or the gym."],
          ["03", "Make progress your own.", "Choose a difficulty that fits, adapt your program to your needs and collect awards as you complete your exercises."],
        ].map(([number, title, copy]) => <div className="training-detail" key={number}><span>{number}</span><h2>{title}</h2><div><p>{copy}</p></div></div>)}
      </section>
      <Download />
    </>
  );
}
