import Link from "next/link";
import { useState, useEffect } from "react";
import { profileService } from "../services";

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

  return (
    <div className="flex items-center gap-x-4 text-lg text-ink">
      {socials.email && (
        <a
          href={`mailto:${socials.email}`}
          aria-label="Send email"
          title="Email"
          className="p-2 rounded-full hover:text-accent hover:bg-accent/10 transition-all duration-200"
        >
          <RiMailLine />
        </a>
      )}
      {socials.linkedinUrl && (
        <Link
          href={socials.linkedinUrl}
          target="_blank"
          rel="noreferrer"
          aria-label="LinkedIn profile"
          title="LinkedIn"
          className="p-2 rounded-full hover:text-accent hover:bg-accent/10 transition-all duration-200"
        >
          <RiLinkedinLine />
        </Link>
      )}
      {socials.githubUrl && (
        <Link
          href={socials.githubUrl}
          target="_blank"
          rel="noreferrer"
          aria-label="GitHub profile"
          title="GitHub"
          className="p-2 rounded-full hover:text-accent hover:bg-accent/10 transition-all duration-200"
        >
          <RiGithubLine />
        </Link>
      )}
      {socials.youtubeUrl && (
        <Link
          href={socials.youtubeUrl}
          target="_blank"
          rel="noreferrer"
          aria-label="YouTube channel"
          title="YouTube"
          className="p-2 rounded-full hover:text-accent hover:bg-accent/10 transition-all duration-200"
        >
          <RiYoutubeLine />
        </Link>
      )}
      {socials.instagramUrl && (
        <Link
          href={socials.instagramUrl}
          target="_blank"
          rel="noreferrer"
          aria-label="Instagram profile"
          title="Instagram"
          className="p-2 rounded-full hover:text-accent hover:bg-accent/10 transition-all duration-200"
        >
          <RiInstagramLine />
        </Link>
      )}
      {socials.facebookUrl && (
        <Link
          href={socials.facebookUrl}
          target="_blank"
          rel="noreferrer"
          aria-label="Facebook profile"
          title="Facebook"
          className="p-2 rounded-full hover:text-accent hover:bg-accent/10 transition-all duration-200"
        >
          <RiFacebookLine />
        </Link>
      )}
    </div>
  );
};

export default Socials;
