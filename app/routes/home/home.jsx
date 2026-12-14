import { Footer } from "~/components/footer";
import { Intro } from "./intro";
import { Profile } from "./profile";
import { TechStack } from "./tech-stack";
import { Education } from "./education";
import { Experience } from "./experience";
import { ContactSection } from "./contact-section";
import { useEffect, useRef, useState } from "react";
import styles from "./home.module.css";

export const Home = () => {
  const [visibleSections, setVisibleSections] = useState([]);
  const [scrollIndicatorHidden, setScrollIndicatorHidden] = useState(false);
  const intro = useRef(null);
  const details = useRef(null);
  const stack = useRef(null);
  const education = useRef(null);
  const experience = useRef(null);
  const homeContact = useRef(null);

  useEffect(() => {
    const sections = [intro, details, stack, education, experience, homeContact];

    const sectionObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const section = entry.target;
            observer.unobserve(section);
            if (section.id) {
              setVisibleSections((prevSections) =>
                prevSections.includes(section.id) ? prevSections : [...prevSections, section.id],
              );
            }
          }
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.1 },
    );

    const indicatorObserver = new IntersectionObserver(
      ([entry]) => {
        setScrollIndicatorHidden(!entry.isIntersecting);
      },
      { rootMargin: "-100% 0px 0px 0px" },
    );

    sections.forEach((section) => {
      if (section.current) sectionObserver.observe(section.current);
    });

    if (intro.current) indicatorObserver.observe(intro.current);

    return () => {
      sectionObserver.disconnect();
      indicatorObserver.disconnect();
    };
  }, []);

  return (
    <div className={styles.home}>
      <div aria-hidden="true" className={styles.pageBackground} />
      <Intro id="intro" sectionRef={intro} scrollIndicatorHidden={scrollIndicatorHidden} />
      <Profile sectionRef={details} visible={visibleSections.includes("about")} id="about" />
      <TechStack sectionRef={stack} visible={visibleSections.includes("stack")} id="stack" />
      <Education
        sectionRef={education}
        visible={visibleSections.includes("education")}
        id="education"
      />
      <Experience
        sectionRef={experience}
        visible={visibleSections.includes("experience")}
        id="experience"
      />
      <ContactSection
        sectionRef={homeContact}
        visible={visibleSections.includes("home-contact")}
        id="home-contact"
      />
      <Footer />
    </div>
  );
};
