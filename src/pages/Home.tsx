import { About } from "../components/home/About";
import { ContactBlock } from "../components/home/ContactBlock";
import { ExperienceSummary } from "../components/home/ExperienceSummary";
import { Hero } from "../components/home/Hero";
import { MobileHero, MobileIntroduction } from "../components/home/MobileHero";
import { ProjectStream } from "../components/home/ProjectStream";
import { SectionBackdrop } from "../components/home/SectionBackdrop";
import { SceneBackground } from "../components/three/SceneBackground";
import { MOBILE_QUERY, useMediaQuery } from "../utils/motion";

export function Home() {
  const mobile = useMediaQuery(MOBILE_QUERY);
  return (
    <>
      <SceneBackground mobile={mobile} />
      {mobile ? <MobileHero /> : <Hero />}
      <div className="page-body page-body--backdrop">
        <SectionBackdrop />
        {mobile && <MobileIntroduction />}
        <ProjectStream />
        <ExperienceSummary />
        <About />
        <section className="section" id="contact" data-scroll-section="Contact" aria-labelledby="contact-title">
          <ContactBlock />
        </section>
      </div>
    </>
  );
}
