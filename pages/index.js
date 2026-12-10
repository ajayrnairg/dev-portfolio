import Head from "next/head";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BsArrowRight } from "react-icons/bs";

import ParticlesContainer from "../components/ParticlesContainer";
import Avatar from "../components/Avatar";
import { fadeIn } from "../variants";
import { profileService } from "../services";
import { fetchPortfolioEndpoint } from "../lib/serverFetch";

const fallbackProfile = {
  name: "Ajay Nair",
  headline: "Transforming Ideas Into Scalable Architecture",
  subHeadline:
    "Full Stack Developer with 2.8+ years of experience bridging the gap between complex backend logic and intuitive user interfaces. Experienced in modernizing enterprise systems for speed and stability.",
};

const Home = ({ initialProfile }) => {
  const [profile, setProfile] = useState(initialProfile || fallbackProfile);

  useEffect(() => {
    let active = true;
    const refreshProfile = async () => {
      try {
        const data = await profileService.getProfile({ skipGlobalLoading: true });
        if (active && data) {
          setProfile(data);
        }
      } catch (err) {
        console.error("Background profile refresh failed:", err);
      }
    };
    refreshProfile();
    return () => {
      active = false;
    };
  }, []);

  const displayProfile = profile || fallbackProfile;
  const words = (displayProfile.headline || "").trim().split(/\s+/).filter(Boolean);
  const splitIndex =
    words.length > 3 ? Math.ceil(words.length / 2) : Math.max(1, words.length - 1);
  const headLinePt1 = words.slice(0, splitIndex).join(" ");
  const headLinePt2 = words.slice(splitIndex).join(" ");

  return (
    <div className="bg-primary/40 min-h-[calc(100vh-120px)] xl:h-full pb-28 xl:pb-0 relative">
      <Head>
        <title>Ajay Nair | Full Stack Software Developer</title>
        <meta
          name="description"
          content="Portfolio of Ajay Nair — Full Stack Software Developer (2.8+ years) building enterprise Spring Boot, React, and climate/finance data systems."
        />
      </Head>

      <div className="w-full h-full relative z-10">
        <div className="text-center flex flex-col justify-center pt-2 sm:pt-6 xl:pt-20 xl:text-left h-full container mx-auto">
          {/* Mobile/tablet compact portrait medallion */}
          <motion.div
            variants={fadeIn("down", 0.04)}
            initial="hidden"
            animate="show"
            className="xl:hidden mx-auto mb-4 relative"
          >
            <div
              aria-hidden="true"
              className="absolute inset-0 rounded-full blur-md opacity-60 scale-110"
              style={{ background: "var(--ambient-glow-1)" }}
            />
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-2 border-accent/60 bg-secondary/90 shadow-lg">
              <Image
                src="/hero.png"
                alt="Ajay Nair"
                width={220}
                height={202}
                priority
                className="w-full h-full object-cover object-top scale-[1.35] translate-y-2.5"
              />
            </div>
          </motion.div>

          <motion.h1
            variants={fadeIn("down", 0.08)}
            initial="hidden"
            animate="show"
            className="h1 xl:max-w-[650px] mx-auto xl:mx-0"
          >
            {headLinePt1} <br />
            <span className="text-accent">{headLinePt2}</span>
          </motion.h1>

          <motion.p
            variants={fadeIn("down", 0.14)}
            initial="hidden"
            animate="show"
            className="max-w-sm md:max-w-md xl:max-w-xl mx-auto xl:mx-0 mb-6 sm:mb-8 xl:mb-10 text-muted font-medium"
          >
            {displayProfile.subHeadline}
          </motion.p>

          <motion.div
            variants={fadeIn("down", 0.2)}
            initial="hidden"
            animate="show"
            className="flex justify-center xl:justify-start"
          >
            <Link
              href="/work"
              className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-accent text-accent-ink font-semibold text-sm hover:opacity-90 transition-all duration-200 group shadow-sm"
            >
              <span>Explore Work</span>
              <BsArrowRight className="text-base group-hover:translate-x-1 transition-transform duration-200" />
            </Link>
          </motion.div>
        </div>
      </div>

      {/* background atmosphere + particles + avatar */}
      <div className="w-full h-full absolute right-0 bottom-0 pointer-events-none overflow-hidden">
        <div
          aria-hidden="true"
          className="hidden xl:block w-[600px] h-[600px] rounded-full absolute right-[2%] -bottom-24 blur-[110px]"
          style={{ background: "var(--ambient-glow-1)" }}
        />

        <ParticlesContainer />

        <motion.div
          variants={fadeIn("up", 0.18)}
          initial="hidden"
          animate="show"
          className="w-full h-full max-w-[620px] xl:max-w-[650px] max-h-[600px] absolute -bottom-24 lg:bottom-0 lg:right-[1%] xl:right-[2%]"
        >
          <Avatar />
        </motion.div>
      </div>
    </div>
  );
};

export async function getStaticProps() {
  const initialProfile = await fetchPortfolioEndpoint("/api/v1/profile/getProfile");
  return {
    props: {
      initialProfile: initialProfile || null,
    },
    revalidate: 3600,
  };
}

export default Home;
