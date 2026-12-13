import { useState, useEffect } from "react";
import { profileService } from "../services";
import { sanitizeUrl } from "../lib/urlUtils";

import {
  RiYoutubeLine,
  RiInstagramLine,
  RiFacebookLine,
  RiLinkedinLine,
  RiGithubLine,
  RiMailLine,
} from "react-icons/ri";

const DEFAULT_SOCIALS = {
  email: "prnair75@gmail.com",
  githubUrl: "https://github.com/ajayrnairg",
};

const Socials = () => {
  const [socials, setSocials] = useState(DEFAULT_SOCIALS);

  useEffect(() => {
    let active = true;
    const loadSocials = async () => {
      try {
        const data = await profileService.getProfile({ skipGlobalLoading: true });
        if (active && data) {
          setSocials({ ...DEFAULT_SOCIALS, ...data });
        }
      } catch (error) {
        console.error("Failed to load socials:", error);
      }
    };
    loadSocials();
    return () => {
      active = false;
    };
  }, []);

  const safeEmail =
    typeof socials.email === "string" && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(socials.email.trim())
      ? socials.email.trim()
      : null;

  const links = [
    {
      href: sanitizeUrl(socials.linkedinUrl),
      label: "LinkedIn profile",
      title: "LinkedIn",
      icon: RiLinkedinLine,
    },
    {
      href: sanitizeUrl(socials.githubUrl),
      label: "GitHub profile",
      title: "GitHub",
      icon: RiGithubLine,
    },
    {
      href: sanitizeUrl(socials.youtubeUrl),
      label: "YouTube channel",
      title: "YouTube",
      icon: RiYoutubeLine,
    },
    {
      href: sanitizeUrl(socials.instagramUrl),
      label: "Instagram profile",
      title: "Instagram",
      icon: RiInstagramLine,
    },
    {
      href: sanitizeUrl(socials.facebookUrl),
      label: "Facebook profile",
      title: "Facebook",
      icon: RiFacebookLine,
    },
  ].filter((item) => Boolean(item.href));

  return (
    <div className="flex items-center gap-x-4 text-lg text-ink">
      {safeEmail && (
        <a
          href={`mailto:${safeEmail}`}
          aria-label="Send email"
          title="Email"
          className="p-2 rounded-full hover:text-accent hover:bg-accent/10 transition-all duration-200"
        >
          <RiMailLine />
        </a>
      )}
      {links.map((item) => {
        const Icon = item.icon;
        return (
          <a
            key={item.title}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={item.label}
            title={item.title}
            className="p-2 rounded-full hover:text-accent hover:bg-accent/10 transition-all duration-200"
          >
            <Icon />
          </a>
        );
      })}
    </div>
  );
};

export default Socials;
