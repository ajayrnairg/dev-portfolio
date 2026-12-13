import Head from "next/head";
import { useEffect, useState } from "react";
import WorkSlider from "../../components/WorkSlider";
import Bulb from "../../components/Bulb";
import Circles from "../../components/Circles";

import { motion } from "framer-motion";
import { fadeIn } from "../../variants";
import { workService } from "../../services";
import { fetchPortfolioEndpoint } from "../../lib/serverFetch";

const fallbackDescription =
  "A curated selection of my technical builds, ranging from high-performance web applications to award-winning machine learning research. Each project highlights my focus on scalable architecture, cloud integration, and delivering seamless user experiences from the backend to the frontend.";

const Work = ({ initialWorkData }) => {
  const [workData, setWorkData] = useState(initialWorkData || null);

  useEffect(() => {
    let active = true;
    const refreshWork = async () => {
      try {
        const data = await workService.getWork({ skipGlobalLoading: true });
        if (active && data) {
          setWorkData(data);
        }
      } catch (err) {
        console.error("Background work refresh failed:", err);
      }
    };
    refreshWork();
    return () => {
      active = false;
    };
  }, []);

  const sectionTitle = (workData?.title || "Featured Engineering").trim();

  return (
    <div className="min-h-screen xl:h-full bg-primary/30 py-6 xl:py-20 pb-28 xl:pb-8 flex items-center relative">
      <Head>
        <title>Work | Ajay Nair</title>
        <meta
          name="description"
          content="Featured software engineering projects by Ajay Nair, including climate analytics, enterprise systems, and AI/ML pipelines."
        />
      </Head>
      <Circles />
      <div className="container mx-auto xl:pr-20 relative z-10">
        <div className="flex flex-col xl:flex-row gap-x-8 gap-y-6 items-center">
          {/* text */}
          <div className="text-center flex xl:w-[32vw] flex-col lg:text-left">
            <motion.h2
              variants={fadeIn("up", 0.08)}
              initial="hidden"
              animate="show"
              className="h2 xl:mt-6"
            >
              {sectionTitle} <span className="text-accent">.</span>
            </motion.h2>
            <motion.p
              variants={fadeIn("up", 0.14)}
              initial="hidden"
              animate="show"
              className="mb-4 max-w-[420px] mx-auto lg:mx-0 text-muted"
            >
              {workData?.description || fallbackDescription}
            </motion.p>
          </div>
          {/* slider */}
          <motion.div
            variants={fadeIn("down", 0.18)}
            initial="hidden"
            animate="show"
            className="w-full xl:max-w-[64%] xl:max-h-[calc(100vh-140px)] xl:overflow-y-auto custom-scrollbar pr-1"
          >
            <WorkSlider projects={workData?.projects} />
          </motion.div>
        </div>
      </div>
      <Bulb />
    </div>
  );
};

export async function getStaticProps() {
  const initialWorkData = await fetchPortfolioEndpoint("/api/v1/work");
  return {
    props: {
      initialWorkData: initialWorkData || null,
    },
    revalidate: 60,
  };
}

export default Work;
