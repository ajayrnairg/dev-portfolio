import Head from "next/head";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { fadeIn } from "../../variants";

import Circles from "../../components/Circles";
import { aboutService } from "../../services";
import { fetchPortfolioEndpoint } from "../../lib/serverFetch";
import { SKILL_ICON_MAP } from "../../lib/icons";

const fallbackAboutData = {
  leftSection: {
    title: "Robust architecture drives scalable systems.",
    description:
      "Over the past 2.8+ years, my focus has been on engineering enterprise-grade solutions. At ISS-STOXX, I specialize in modernizing legacy architectures, optimizing high-volume data pipelines, and building seamless React interfaces for complex financial applications.",
    yearsExperience: "2.8+",
    projectsCompleted: "10+",
    techDebtReduced: "40%",
  },
  tabs: [
    {
      title: "skills",
      info: [
        {
          title: "Frontend & UI",
          icons: [
            { title: "JavaScript", icon: "FaJs" },
            { title: "React", icon: "FaReact" },
            { title: "Next.js", icon: "SiNextdotjs" },
            { title: "CSS3", icon: "FaCss3" },
          ],
        },
        {
          title: "Backend & APIs",
          icons: [
            { title: "Java", icon: "FaJava" },
            { title: "Spring Boot", icon: "SiSpringboot" },
            { title: "Python", icon: "FaPython" },
            { title: "Node.js", icon: "FaNodeJs" },
            { title: "PHP", icon: "FaPhp" },
          ],
        },
        {
          title: "Data & Cloud",
          icons: [
            { title: "SQL Server", icon: "SiMicrosoftsqlserver" },
            { title: "MySQL", icon: "SiMysql" },
            { title: "MongoDB", icon: "SiMongodb" },
            { title: "RabbitMQ", icon: "SiRabbitmq" },
            { title: "Azure", icon: "SiMicrosoftazure" },
          ],
        },
      ],
    },
    {
      title: "experience",
      info: [
        {
          title: "Full Stack Software Developer | ISS-STOXX",
          stage: "July 2023 - Present",
          description:
            "Engineered the modernization of legacy Spring Boot and React architectures for enterprise climate applications.",
        },
      ],
    },
    {
      title: "awards",
      info: [
        {
          title: "Microsoft AI for Earth Grant ($15,000 USD)",
          stage: "2022 - 2023",
          description:
            "Awarded for an AI-based statistical analysis project on land-use plastic pollution.",
        },
      ],
    },
    {
      title: "education & certs",
      info: [
        {
          title: "B.E. Computer Engineering",
          stage: "University of Mumbai",
          description:
            "Secured a First Class with Distinction, graduating in 2023 with a CGPA of 9.7/10.0.",
        },
      ],
    },
  ],
};

function formatCounter(rawValue, fallback, defaultSuffix) {
  if (rawValue === null || rawValue === undefined) return fallback;
  const trimmed = String(rawValue).trim();
  if (!trimmed) return fallback;
  // Normalize spacing like "3 +" -> "3+" or "40 %" -> "40%"
  const compact = trimmed.replace(/\s+/g, "");
  if (/^\d+(\.\d+)?$/.test(compact)) {
    return `${compact}${defaultSuffix}`;
  }
  return compact;
}

const About = ({ initialAboutData }) => {
  const [index, setIndex] = useState(0);
  const [aboutData, setAboutData] = useState(initialAboutData || fallbackAboutData);

  useEffect(() => {
    let active = true;
    const refreshAbout = async () => {
      try {
        const data = await aboutService.getAbout({ skipGlobalLoading: true });
        if (active && data) {
          setAboutData(data);
        }
      } catch (err) {
        console.error("Background about refresh failed:", err);
      }
    };
    refreshAbout();
    return () => {
      active = false;
    };
  }, []);

  const data = aboutData || fallbackAboutData;
  const leftSection = data.leftSection || fallbackAboutData.leftSection;
  const tabs = data.tabs || fallbackAboutData.tabs;

  const yearsDisplay = formatCounter(leftSection.yearsExperience, "2.8+", "+");
  const projectsDisplay = formatCounter(leftSection.projectsCompleted, "10+", "+");
  const techDebtDisplay = formatCounter(leftSection.techDebtReduced, "40%", "%");

  const rawTitle = (leftSection.title || "").trim();
  const effectiveTitle =
    !rawTitle || rawTitle.toLowerCase() === "about me"
      ? fallbackAboutData.leftSection.title
      : rawTitle;
  const titleWords = effectiveTitle.split(/\s+/).filter(Boolean);
  const accentCount = titleWords.length > 3 ? 2 : 1;
  const titleAccentPart = titleWords.slice(0, accentCount).join(" ");
  const titleRestPart = titleWords.slice(accentCount).join(" ");

  return (
    <div className="min-h-screen xl:h-full bg-primary/30 py-4 xl:py-20 pb-28 xl:pb-8 text-center xl:text-left relative">
      <Head>
        <title>About | Ajay Nair</title>
        <meta
          name="description"
          content="Engineering experience at ISS-STOXX, technical skills in Java, Spring Boot, React, and Microsoft AI for Earth Grant."
        />
      </Head>
      <Circles />
      <div className="container mx-auto h-full flex flex-col items-center xl:flex-row gap-5 xl:gap-x-10 xl:pr-20 relative z-10">
        {/* text */}
        <div className="flex-1 flex flex-col justify-center pt-0 xl:pt-6">
          <motion.h2
            variants={fadeIn("right", 0.08)}
            initial="hidden"
            animate="show"
            className="h2"
          >
            <span className="text-accent">{titleAccentPart}</span>{" "}
            {titleRestPart}
          </motion.h2>

          <motion.p
            variants={fadeIn("right", 0.14)}
            initial="hidden"
            animate="show"
            className="max-w-[520px] mx-auto xl:mx-0 mb-5 xl:mb-10 px-2 xl:px-0 text-muted font-medium"
          >
            {leftSection.description}
          </motion.p>

          {/* counters */}
          <motion.div
            variants={fadeIn("right", 0.2)}
            initial="hidden"
            animate="show"
            className="md:max-w-xl xl:max-w-none mx-auto xl:mx-0 mb-4 xl:mb-0 w-full"
          >
            <div className="flex flex-1 xl:gap-x-6 justify-center xl:justify-start">
              <div className="relative flex-1 after:w-[1px] after:h-full after:bg-line/15 after:absolute after:top-0 after:right-0 pr-3">
                <div className="text-2xl xl:text-4xl font-extrabold text-accent mb-1">
                  {yearsDisplay}
                </div>
                <div className="text-xs uppercase tracking-[1px] leading-[1.4] text-muted max-w-[110px] mx-auto xl:mx-0">
                  Years of experience
                </div>
              </div>
              <div className="relative flex-1 after:w-[1px] after:h-full after:bg-line/15 after:absolute after:top-0 after:right-0 px-3">
                <div className="text-2xl xl:text-4xl font-extrabold text-accent mb-1">
                  {projectsDisplay}
                </div>
                <div className="text-xs uppercase tracking-[1px] leading-[1.4] text-muted max-w-[110px] mx-auto xl:mx-0">
                  Projects
                </div>
              </div>
              <div className="relative flex-1 pl-3">
                <div className="text-2xl xl:text-4xl font-extrabold text-accent mb-1">
                  {techDebtDisplay}
                </div>
                <div className="text-xs uppercase tracking-[1px] leading-[1.4] text-muted max-w-[110px] mx-auto xl:mx-0">
                  Tech Debt Reduced
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* info tabs */}
        <motion.div
          variants={fadeIn("left", 0.14)}
          initial="hidden"
          animate="show"
          className="flex flex-col w-full xl:max-w-[48%] xl:max-h-[calc(100vh-140px)] xl:pt-6"
        >
          <div
            role="tablist"
            aria-label="About details"
            className="flex flex-wrap justify-center xl:justify-start gap-x-5 gap-y-3 xl:gap-x-8 mx-auto xl:mx-0 mb-4"
          >
            {tabs.map((item, itemIndex) => {
              const isSelected = index === itemIndex;
              const label =
                item.title?.toLowerCase() === "certifications"
                  ? "education & certs"
                  : item.title;
              return (
                <button
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  key={itemIndex}
                  className={`${
                    isSelected
                      ? "text-accent after:w-full after:bg-accent"
                      : "text-ink/80 hover:text-accent after:w-8 after:bg-line/30"
                  } cursor-pointer capitalize text-base xl:text-lg font-medium relative pb-1 after:transition-all after:duration-300 after:h-[2px] after:absolute after:bottom-0 after:left-0`}
                  onClick={() => setIndex(itemIndex)}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <div className="py-2 flex flex-col gap-y-3.5 items-center xl:items-start xl:overflow-y-auto xl:max-h-[calc(100vh-210px)] custom-scrollbar pr-2">
            {tabs[index]?.info.map((item, itemIndex) => {
              return (
                <div
                  key={itemIndex}
                  className="flex flex-col gap-y-1.5 text-muted w-full text-left bg-secondary/45 border border-line/10 rounded-xl p-3.5"
                >
                  <div className="font-bold text-ink text-base md:text-lg">
                    {item.title}
                  </div>

                  {item.stage && (
                    <div className="text-sm font-medium text-accent">
                      {item.stage}
                    </div>
                  )}

                  {item.description ? (
                    <div className="text-sm leading-relaxed text-muted">
                      {item.description}
                    </div>
                  ) : item.icons ? (
                    <div className="flex flex-wrap gap-4 mt-2">
                      {item.icons.map((iconObj, idx) => {
                        const IconComponent =
                          typeof iconObj.icon === "string"
                            ? SKILL_ICON_MAP[iconObj.icon]
                            : iconObj.icon;

                        return (
                          <div
                            key={idx}
                            className="flex flex-col items-center gap-y-1.5 min-w-[54px]"
                          >
                            <div className="text-2xl text-ink">
                              {IconComponent ? <IconComponent /> : null}
                            </div>
                            <span className="text-[10px] font-medium text-accent uppercase tracking-wider">
                              {iconObj.title}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export async function getStaticProps() {
  const initialAboutData = await fetchPortfolioEndpoint("/api/v1/about");
  return {
    props: {
      initialAboutData: initialAboutData || null,
    },
    revalidate: 60,
  };
}

export default About;
