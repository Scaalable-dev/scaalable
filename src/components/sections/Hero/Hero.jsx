import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import useHeroSnap from "../../../hooks/useHeroSnap";
import useMediaQuery from "../../../hooks/useMediaQuery";
import Container from "../../ui/Container";
import AuroraBackdrop from "../../ui/AuroraBackdrop";
import HeroContent from "./HeroContent";
import AgencyWorkflowVisual from "./visual";

import "./Hero.css";

/* Matches the breakpoint where the hero splits into two stacked panels. */
const STACKED_QUERY = "(max-width: 1099px)";
const emptySubscribe = () => () => {};

const Hero = () => {
  const sectionRef = useRef(null);
  const visualRef = useRef(null);

  useHeroSnap(sectionRef, STACKED_QUERY);

  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const isStacked = useMediaQuery(STACKED_QUERY);
  const [mobileVisualNear, setMobileVisualNear] = useState(false);

  useEffect(() => {
    if (!isHydrated || !isStacked || mobileVisualNear) return;

    const el = visualRef.current;
    if (!el || typeof IntersectionObserver !== "function") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setMobileVisualNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [isHydrated, isStacked, mobileVisualNear]);

  const showVisual = isHydrated && (!isStacked || mobileVisualNear);

  return (
    <section className="hero hero-wash" ref={sectionRef}>
      <AuroraBackdrop targetRef={sectionRef} />

      <Container>
        <div className="hero__wrapper">
          <div className="hero__col hero__col--copy">
            <HeroContent />
          </div>

          <div className="hero__col hero__col--visual" ref={visualRef}>
            {showVisual && <AgencyWorkflowVisual />}
          </div>
        </div>
      </Container>
    </section>
  );
};

export default Hero;
