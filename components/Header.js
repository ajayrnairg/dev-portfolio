import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { HiArrowDownTray } from "react-icons/hi2";

import Socials from "../components/Socials";
import ThemeButton from "../components/ThemeButton";
import { profileService } from "../services";

const Header = ({ isAuthOrAdminRoute }) => {
  const router = useRouter();
  const hideVisitorActions =
    typeof isAuthOrAdminRoute === "boolean"
      ? isAuthOrAdminRoute
      : router.pathname.startsWith("/adminKottaram") ||
        router.pathname.startsWith("/anuvadamForEntering");
  const [isDownloading, setIsDownloading] = useState(false);

  const handleResumeDownload = async (e) => {
    e.preventDefault();
    if (isDownloading) return;
    setIsDownloading(true);
    try {
      await profileService.downloadResume(e);
    } catch (err) {
      console.error("Resume download failed:", err);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <header
      className={`${
        hideVisitorActions ? "relative" : "relative xl:absolute"
      } z-30 w-full flex items-center px-4 md:px-8 xl:px-0 xl:h-[82px] pointer-events-none`}
    >
      <div className="container mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-y-3 py-4 xl:py-5">
          <Link
            href="/"
            className="pointer-events-auto flex items-baseline gap-1 text-2xl md:text-[26px] font-bold tracking-tight text-ink hover:opacity-90 transition-opacity"
          >
            <span>Ajay Nair</span>
            <span className="text-accent text-3xl leading-none">.</span>
          </Link>

          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5 pointer-events-auto">
            {!hideVisitorActions && <Socials />}
            {!hideVisitorActions && (
              <button
                type="button"
                onClick={handleResumeDownload}
                disabled={isDownloading}
                aria-label="Download Resume (PDF)"
                title="Download Resume (PDF)"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-accent/50 bg-accent/15 text-accent hover:bg-accent hover:text-accent-ink transition-all duration-200 text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                <HiArrowDownTray className="text-sm" />
                <span>{isDownloading ? "Downloading..." : "Resume"}</span>
              </button>
            )}
            <ThemeButton />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
