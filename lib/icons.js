import {
  FaCss3,
  FaGithub,
  FaJava,
  FaJs,
  FaNodeJs,
  FaPhp,
  FaPython,
  FaReact,
  FaVideo,
} from "react-icons/fa";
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
  SiMicrosoftsqlserver,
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
  SiRabbitmq,
  SiReact,
  SiSpringboot,
  SiStmicroelectronics,
} from "react-icons/si";
import { VscLiveShare } from "react-icons/vsc";

export const SKILL_ICON_LIST = [
  { value: "FaJs", label: "JavaScript", icon: FaJs },
  { value: "FaReact", label: "React", icon: FaReact },
  { value: "SiNextdotjs", label: "Next.js", icon: SiNextdotjs },
  { value: "FaCss3", label: "CSS3", icon: FaCss3 },
  { value: "FaJava", label: "Java", icon: FaJava },
  { value: "SiSpringboot", label: "Spring Boot", icon: SiSpringboot },
  { value: "FaPython", label: "Python", icon: FaPython },
  { value: "FaNodeJs", label: "Node.js", icon: FaNodeJs },
  { value: "FaPhp", label: "PHP", icon: FaPhp },
  { value: "SiMicrosoftsqlserver", label: "SQL Server", icon: SiMicrosoftsqlserver },
  { value: "SiMysql", label: "MySQL", icon: SiMysql },
  { value: "SiMongodb", label: "MongoDB", icon: SiMongodb },
  { value: "SiRabbitmq", label: "RabbitMQ", icon: SiRabbitmq },
  { value: "SiMicrosoftazure", label: "Azure", icon: SiMicrosoftazure },
  { value: "SiPostgresql", label: "PostgreSQL", icon: SiPostgresql },
  { value: "SiHtml5", label: "HTML5", icon: SiHtml5 },
];

export const SKILL_ICON_MAP = SKILL_ICON_LIST.reduce((acc, item) => {
  acc[item.value] = item.icon;
  return acc;
}, {});

export const TECH_STACK_LIST = [
  { value: "SiNextdotjs", label: "Next.js", icon: SiNextdotjs },
  { value: "SiReact", label: "React", icon: SiReact },
  { value: "FaJava", label: "Java", icon: FaJava },
  { value: "SiSpringboot", label: "Spring Boot", icon: SiSpringboot },
  { value: "SiPostgresql", label: "PostgreSQL", icon: SiPostgresql },
  { value: "SiPython", label: "Python", icon: SiPython },
  { value: "SiMicrosoftazure", label: "Azure", icon: SiMicrosoftazure },
  { value: "SiPandas", label: "Pandas", icon: SiPandas },
  { value: "SiGooglecolab", label: "Colab", icon: SiGooglecolab },
  { value: "SiPowerbi", label: "Power BI", icon: SiPowerbi },
  { value: "SiMicrosoftteams", label: "MS Teams", icon: SiMicrosoftteams },
  { value: "SiGooglechrome", label: "Chrome", icon: SiGooglechrome },
  { value: "SiMongodb", label: "MongoDB", icon: SiMongodb },
  { value: "SiExpress", label: "Express", icon: SiExpress },
  { value: "SiNodedotjs", label: "Node.js", icon: SiNodedotjs },
  { value: "SiHtml5", label: "HTML5", icon: SiHtml5 },
  { value: "SiCss3", label: "CSS3", icon: SiCss3 },
  { value: "SiPhp", label: "PHP", icon: SiPhp },
  { value: "SiMysql", label: "MySQL", icon: SiMysql },
  { value: "SiKeras", label: "Keras", icon: SiKeras },
  { value: "SiGithubactions", label: "GitHub Actions", icon: SiGithubactions },
  { value: "SiStmicroelectronics", label: "Embedded", icon: SiStmicroelectronics },
];

export const TECH_STACK_META = TECH_STACK_LIST.reduce((acc, item) => {
  acc[item.value] = { icon: item.icon, label: item.label };
  return acc;
}, {});

export const CTA_ICON_OPTIONS = [
  { value: "FaGithub", label: "View Code (GitHub)", defaultTitle: "View Code", icon: FaGithub },
  { value: "VscLiveShare", label: "Live Demo", defaultTitle: "Live Demo", icon: VscLiveShare },
  { value: "FaVideo", label: "Video Demo", defaultTitle: "Video Demo", icon: FaVideo },
  { value: "IoNewspaperOutline", label: "Research Paper", defaultTitle: "Research Paper", icon: IoNewspaperOutline },
];

export const getCtaIconComponent = (iconName, title = "") => {
  const byName = CTA_ICON_OPTIONS.find((opt) => opt.value === iconName);
  if (byName) return byName.icon;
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
