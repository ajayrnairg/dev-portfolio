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
import { FaGithub } from "react-icons/fa";
import {
  SiNextdotjs,
  SiReact,
  SiSpringboot,
  SiPostgresql,
  SiMicrosoftazure,
  SiPython,
  SiPandas,
  SiGooglecolab,
  SiPowerbi,
  SiMicrosoftteams,
  SiGooglechrome,
  SiMongodb,
  SiExpress,
  SiNodedotjs,
} from "react-icons/si";
import { FaJava } from "react-icons/fa";
import { TECH_STACK_META, getCtaIconComponent } from "../lib/icons";
import { sanitizeUrl } from "../lib/urlUtils";

const getTechStackItems = (techStackArray) => {
  if (!Array.isArray(techStackArray)) return [];
  return techStackArray
    .map((tech) => {
      if (typeof tech === "function") {
        const entry = Object.values(TECH_STACK_META).find((m) => m.icon === tech);
        return { icon: tech, label: entry?.label || "Tech" };
      }
      const meta = TECH_STACK_META[tech];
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

  const ProjectCard = ({ project, isPriority = false }) => {
    const techs = getTechStackItems(project.techStack || []);
    const safeThumb =
      sanitizeUrl(project.thumbnailPath || project.path, { allowRelative: true }) ||
      "/thumb1.jpg";
    const safeLinks = (project.ctaLinks || [])
      .map((link) => ({
        ...link,
        safeUrl: sanitizeUrl(link.url),
      }))
      .filter((link) => Boolean(link.safeUrl));

    return (
      <Dialog.Root>
        <Dialog.Trigger asChild>
          <button
            type="button"
            className="w-full text-left relative rounded-xl overflow-hidden flex items-center justify-center group border border-line/15 hover:border-accent/60 transition-all duration-300 cursor-pointer bg-secondary"
          >
            <div className="w-full aspect-[5/3] relative overflow-hidden">
              <Image
                src={safeThumb}
                width={500}
                height={300}
                priority={isPriority}
                unoptimized={safeThumb.startsWith("http")}
                alt={project.title || "Project thumbnail"}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/10 group-hover:from-black/95 group-hover:via-black/65 transition-all duration-300" />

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
              <span className="text-muted text-sm">No technologies listed</span>
            )}
          </Flex>

          <Dialog.Description className="text-muted leading-relaxed text-sm md:text-base mb-5">
            {project.description}
          </Dialog.Description>

          <Flex gap="3" wrap="wrap">
            {safeLinks.length > 0 ? (
              safeLinks.map((link, index) => {
                const displayTitle = link.title || link.label || "View Link";
                const iconComponent =
                  typeof link.icon === "function"
                    ? link.icon
                    : getCtaIconComponent(link.icon || link.iconName, displayTitle);

                return (
                  <Button key={index} variant="solid" color="amber" asChild>
                    <a
                      href={link.safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cursor-pointer"
                    >
                      {React.createElement(iconComponent)}
                      {displayTitle}
                    </a>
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
                    <ProjectCard
                      key={project.id || index}
                      project={project}
                      isPriority={slideIndex === 0 && index === 0}
                    />
                  ))}
              </div>
            </SwiperSlide>
          ))
        : workSlides.slides.map((slide, slideIndex) => (
            <SwiperSlide key={slideIndex}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {slide.images.map((image, index) => (
                  <ProjectCard
                    key={index}
                    project={image}
                    isPriority={slideIndex === 0 && index === 0}
                  />
                ))}
              </div>
            </SwiperSlide>
          ))}
    </Swiper>
  );
};

export default WorkSlider;
