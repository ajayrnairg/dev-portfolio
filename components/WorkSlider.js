import React from "react";
import { Pagination } from "swiper";
import { Swiper, SwiperSlide } from "swiper/react";

import "swiper/css";
import "swiper/css/free-mode";
import "swiper/css/pagination";

import { Dialog, Flex, Button } from "@radix-ui/themes";
import Image from "next/image";
import { BsArrowRight } from "react-icons/bs";
import { HiXMark } from "react-icons/hi2";

import { FaGithub, FaJava, FaVideo } from "react-icons/fa";
import { IoNewspaperOutline } from "react-icons/io5";
import {
  SiCss3,
  SiExpress,
  SiGithubactions,
  SiGooglechrome,
  SiGooglecolab,
  SiHtml5,
  SiKeras,
  SiMicrosoftazure,
  SiMicrosoftteams,
  SiMongodb,
  SiMysql,
  SiNextdotjs,
  SiNodedotjs,
  SiPandas,
  SiPhp,
  SiPostgresql,
  SiPowerbi,
  SiPython,
  SiReact,
  SiSpringboot,
  SiStmicroelectronics,
} from "react-icons/si";
import { VscLiveShare } from "react-icons/vsc";

const techStackMeta = {
  SiNextdotjs: { icon: SiNextdotjs, label: "Next.js" },
  SiReact: { icon: SiReact, label: "React" },
  FaJava: { icon: FaJava, label: "Java" },
  SiSpringboot: { icon: SiSpringboot, label: "Spring Boot" },
  SiPostgresql: { icon: SiPostgresql, label: "PostgreSQL" },
  SiPython: { icon: SiPython, label: "Python" },
  SiMicrosoftazure: { icon: SiMicrosoftazure, label: "Azure" },
  SiPandas: { icon: SiPandas, label: "Pandas" },
  SiGooglecolab: { icon: SiGooglecolab, label: "Colab" },
  SiPowerbi: { icon: SiPowerbi, label: "Power BI" },
  SiMicrosoftteams: { icon: SiMicrosoftteams, label: "MS Teams" },
  SiGooglechrome: { icon: SiGooglechrome, label: "Chrome" },
  SiMongodb: { icon: SiMongodb, label: "MongoDB" },
  SiExpress: { icon: SiExpress, label: "Express" },
  SiNodedotjs: { icon: SiNodedotjs, label: "Node.js" },
  SiHtml5: { icon: SiHtml5, label: "HTML5" },
  SiCss3: { icon: SiCss3, label: "CSS3" },
  SiPhp: { icon: SiPhp, label: "PHP" },
  SiMysql: { icon: SiMysql, label: "MySQL" },
  SiKeras: { icon: SiKeras, label: "Keras" },
  SiGithubactions: { icon: SiGithubactions, label: "GitHub Actions" },
  SiStmicroelectronics: { icon: SiStmicroelectronics, label: "Embedded" },
};

const getLinkIcon = (title) => {
  switch ((title || "").toLowerCase()) {
    case "view code":
      return FaGithub;
    case "live demo":
      return VscLiveShare;
    case "video demo":
      return FaVideo;
    case "research paper":
      return IoNewspaperOutline;
    default:
      return FaGithub;
  }
};

const getTechStackItems = (techStackArray) => {
  if (!Array.isArray(techStackArray)) return [];
  return techStackArray
    .map((tech) => {
      if (typeof tech === "function") {
        const entry = Object.values(techStackMeta).find((m) => m.icon === tech);
        return { icon: tech, label: entry?.label || "Tech" };
      }
      const meta = techStackMeta[tech];
      return meta ? { icon: meta.icon, label: meta.label } : null;
    })
    .filter(Boolean);
};

const workSlides = {
  slides: [
    {
      images: [
        {
          title: "High-Performance Developer Portfolio",
          path: "/thumb1.jpg",
          techStack: [SiNextdotjs, SiReact, FaJava, SiSpringboot, SiPostgresql],
          description:
            "Engineered a custom, responsive portfolio application utilizing SSR/ISR for optimal SEO and fast initial load. Implemented automated CI/CD deployment pipelines.",
          ctaLinks: [
            { title: "View Code", icon: FaGithub, url: "https://github.com/ajayrnairg" },
          ],
        },
        {
          title: "Predictive Plastic Footprint Analysis (Microsoft AI Grant)",
          path: "/thumb2.jpg",
          techStack: [SiMicrosoftazure, SiPython, SiPandas, SiGooglecolab, SiPowerbi],
          description:
            "Award-winning statistical analysis project mapping 10 years of land-use plastic pollution in India. Built predictive machine learning models hosted on Azure Virtual Machines.",
          ctaLinks: [
            { title: "View Code", icon: FaGithub, url: "https://github.com/ajayrnairg" },
          ],
        },
        {
          title: "GistGator: AI Meeting Summarizer",
          path: "/thumb3.jpg",
          techStack: [SiPython, SiMicrosoftteams, SiGooglechrome],
          description:
            "Developed an end-to-end NLP pipeline that ingests audio/video streams to generate automated meeting transcripts and abstractive summaries. Packaged as an interactive Chrome extension.",
          ctaLinks: [
            { title: "View Code", icon: FaGithub, url: "https://github.com/ajayrnairg" },
          ],
        },
        {
          title: "LBS EdTech Platform",
          path: "/thumb4.jpg",
          techStack: [SiMongodb, SiExpress, SiReact, SiNodedotjs],
          description:
            "Designed and developed a comprehensive e-learning platform featuring secure user authentication, interactive exam modules, and a role-based admin dashboard for content management.",
          ctaLinks: [
            { title: "View Code", icon: FaGithub, url: "https://github.com/ajayrnairg" },
          ],
        },
      ],
    },
  ],
};

const WorkSlider = ({ projects }) => {
  const hasApiProjects = Array.isArray(projects) && projects.length > 0;

  const ProjectCard = ({ project }) => {
    const techs = getTechStackItems(project.techStack || []);

    return (
      <Dialog.Root>
        <Dialog.Trigger asChild>
          <button
            type="button"
            className="w-full text-left relative rounded-xl overflow-hidden flex items-center justify-center group border border-line/15 hover:border-accent/60 transition-all duration-300 cursor-pointer bg-secondary"
          >
            <div className="w-full aspect-[5/3] relative overflow-hidden">
              <Image
                src={project.thumbnailPath || project.path || "/thumb1.jpg"}
                width={500}
                height={300}
                alt={project.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              {/* Persistent subtle bottom scrim so title is always readable on touch & desktop */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/10 group-hover:from-black/95 group-hover:via-black/65 transition-all duration-300" />

              {/* Always-visible title & view details cue */}
              <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4 flex flex-col gap-1">
                <div className="text-xs sm:text-sm md:text-base font-semibold text-white leading-snug line-clamp-2">
                  {project.title}
                </div>
                <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-medium text-amber-400">
                  <span>View details</span>
                  <BsArrowRight className="group-hover:translate-x-1 transition-transform duration-200" />
                </div>
              </div>
            </div>
          </button>
        </Dialog.Trigger>

        <Dialog.Content
          className="bg-secondary text-ink border border-line/15 rounded-2xl shadow-2xl p-6 max-h-[85vh] overflow-y-auto custom-scrollbar"
          style={{ maxWidth: 680 }}
        >
          <div className="flex items-start justify-between gap-4 mb-4">
            <Dialog.Title size="5" className="text-ink font-bold leading-snug">
              {project.title}
            </Dialog.Title>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close project details"
                className="p-1.5 rounded-lg border border-line/15 text-muted hover:text-ink hover:border-accent transition-colors cursor-pointer"
              >
                <HiXMark className="text-lg" />
              </button>
            </Dialog.Close>
          </div>

          {/* Tech Stack Row with visible labels */}
          <Flex
            gap="2"
            wrap="wrap"
            align="center"
            className="pb-3 mb-4 border-b border-line/10"
          >
            {techs.length > 0 ? (
              techs.map((tech, index) => {
                const TechIcon = tech.icon;
                return (
                  <span
                    key={index}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-primary/70 border border-line/15 text-xs text-ink/90"
                  >
                    <TechIcon size={14} className="text-accent" />
                    <span>{tech.label}</span>
                  </span>
                );
              })
            ) : (
              <span className="text-muted text-sm">
                No technologies listed
              </span>
            )}
          </Flex>

          <Dialog.Description className="text-muted leading-relaxed text-sm md:text-base mb-5">
            {project.description}
          </Dialog.Description>

          {/* Action Buttons Row */}
          <Flex gap="3" wrap="wrap">
            {project.ctaLinks && project.ctaLinks.length > 0 ? (
              project.ctaLinks.map((link, index) => {
                const iconComponent =
                  typeof link.icon === "function"
                    ? link.icon
                    : getLinkIcon(link.title || link.label);

                const displayTitle = link.title || link.label;
                const linkUrl = link.url || "#";

                return (
                  <Button
                    key={index}
                    variant="solid"
                    color="amber"
                    className="cursor-pointer"
                    onClick={() => window.open(linkUrl, "_blank", "noopener,noreferrer")}
                  >
                    {React.createElement(iconComponent)}
                    {displayTitle}
                  </Button>
                );
              })
            ) : (
              <span className="text-muted text-sm">No links available</span>
            )}
          </Flex>
        </Dialog.Content>
      </Dialog.Root>
    );
  };

  return (
    <Swiper
      breakpoints={{
        320: {
          direction: "horizontal",
        },
        640: {
          direction: "horizontal",
        },
      }}
      spaceBetween={12}
      pagination={{
        clickable: true,
      }}
      modules={[Pagination]}
      className="h-auto pb-8"
    >
      {hasApiProjects
        ? Array.from({
            length: Math.ceil(projects.length / 4),
          }).map((_, slideIndex) => (
            <SwiperSlide key={slideIndex}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {projects
                  .slice(slideIndex * 4, (slideIndex + 1) * 4)
                  .map((project, index) => (
                    <ProjectCard key={index} project={project} />
                  ))}
              </div>
            </SwiperSlide>
          ))
        : workSlides.slides.map((slide, slideIndex) => (
            <SwiperSlide key={slideIndex}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {slide.images.map((image, index) => (
                  <ProjectCard key={index} project={image} />
                ))}
              </div>
            </SwiperSlide>
          ))}
    </Swiper>
  );
};

export default WorkSlider;
