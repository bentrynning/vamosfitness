import Download from "../components/download";
import Training from "../components/training";
import { ButtonLink } from "../components/ui";
import { Arrow } from "../components/brand";

export const metadata = {
  title: "Training",
  description: "Football-specific fitness for players of every level. Discover your training focus with Vamos Football Fitness.",
};

export default function TrainingPage() {
  return (
    <>
      <section className="wrap page-heading"><p className="eyebrow">TRAIN WITH PURPOSE</p><h1>DON&apos;T JUST PLAY.<br /><em className="accent">PREPARE.</em></h1><p>Football asks you to sprint, turn, tackle and go again. Give your physical game the attention it deserves.</p></section>
      <section className="wrap section training-section"><Training /></section>
      <section className="wrap section training-section">
        {[
          { id: "football-fitness", number: "01", title: "Built for the pitch.", copy: "The way you train should reflect the way you play. Vamos focuses on the physical demands of football, with exercises designed to support explosive, high-quality movement throughout the match." },
          { id: "strength", number: "02", title: "Build your foundation.", copy: "Strength and agility are part of every football action. Follow guided exercises and develop the physical foundation behind sprinting, shooting and tackling." },
          { id: "your-level", number: "03", title: "Start where you are.", copy: "New to structured training or pushing towards elite level? Choose a difficulty that fits you. Adapt your program and work through four weeks of focused training, one session at a time." },
        ].map(item => <section id={item.id} className="training-detail" key={item.id}><span>{item.number}</span><h2>{item.title}</h2><div><p>{item.copy}</p><ButtonLink href="/#download" variant="text">Explore in the app <Arrow diagonal /></ButtonLink></div></section>)}
        <ButtonLink href="/news" variant="outline">See the latest program updates <Arrow /></ButtonLink>
      </section>
      <Download />
    </>
  );
}
