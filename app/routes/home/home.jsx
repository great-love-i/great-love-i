import { Footer } from "~/components/footer";
import { baseMeta } from "~/utils/meta";
import { Intro } from "./intro";
import { Profile } from "./profile";
import { TechStack } from "./tech-stack";
import { Education } from "./education";
import { Experience } from "./experience";
import { ContactSection } from "./contact-section";
import { useEffect, useRef, useState } from "react";
import config from "~/config.json";
import styles from "./home.module.css";

export const meta = () => {
  return baseMeta({
    title: "Cybersecurity + Networking",
    description: `Portfolio of ${config.name}, a Bachelor of Computer Science Cyber Security & Network Technology (Hons) student at Lincoln International College, Kathmandu. Focus areas: secure architectures, low-level systems, and network defense.`,
  });
};

export const Home = () => {
  const [visibleSections, setVisibleSections] = useState([]);
  const [scrollIndicatorHidden, setScrollIndicatorHidden] = useState(false);
  const intro = useRef();
  const details = useRef();
  const stack = useRef();
  const education = useRef();
  const experience = useRef();
  const homeContact = useRef();

  useEffect(() => {
    const sections = [intro, details, stack, education, experience, homeContact];

    const sectionObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const section = entry.target;
            observer.unobserve(section);
            setVisibleSections((prevSections) =>
              prevSections.includes(section) ? prevSections : [...prevSections, section],
            );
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
      <div aria-hidden="true" focusable="false" className={styles.pageBackground} />
      <Intro id="intro" sectionRef={intro} scrollIndicatorHidden={scrollIndicatorHidden} />
      <Profile
        sectionRef={details}
        visible={visibleSections.includes(details.current)}
        id="about"
      />
      <TechStack sectionRef={stack} visible={visibleSections.includes(stack.current)} id="stack" />
      <Education
        sectionRef={education}
        visible={visibleSections.includes(education.current)}
        id="education"
      />
      <Experience
        sectionRef={experience}
        visible={visibleSections.includes(experience.current)}
        id="experience"
      />
      <ContactSection
        sectionRef={homeContact}
        visible={visibleSections.includes(homeContact.current)}
        id="home-contact"
      />
      <Footer />
    </div>
  );
};
