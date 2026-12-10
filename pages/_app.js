import Head from "next/head";
import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import "../styles/globals.css";
import "@radix-ui/themes/styles.css";
import { Theme } from "@radix-ui/themes";
import { useRouter } from "next/router";
import { AnimatePresence, motion } from "framer-motion";
import Transition from "../components/Transition";
import GlobalLoading from "../components/GlobalLoading";
import loadingService from "../services/loadingService";
import { ThemeProvider, useTheme } from "../context/ThemeContext";
import { Analytics } from "@vercel/analytics/next";

function AppShell({ Component, pageProps }) {
  const router = useRouter();
  const { theme } = useTheme();
  const [isApiLoading, setIsApiLoading] = useState(false);
  const [isRouteLoading, setIsRouteLoading] = useState(false);
  const isLoading = isApiLoading || isRouteLoading;

  useEffect(() => {
    const unsubscribe = loadingService.subscribe(setIsApiLoading);
    return unsubscribe;
  }, []);

  useEffect(() => {
    const handleRouteStart = () => setIsRouteLoading(true);
    const handleRouteEnd = () => setIsRouteLoading(false);

    router.events.on("routeChangeStart", handleRouteStart);
    router.events.on("routeChangeComplete", handleRouteEnd);
    router.events.on("routeChangeError", handleRouteEnd);

    return () => {
      router.events.off("routeChangeStart", handleRouteStart);
      router.events.off("routeChangeComplete", handleRouteEnd);
      router.events.off("routeChangeError", handleRouteEnd);
    };
  }, [router.events]);

  return (
    <Theme appearance={theme} accentColor="amber" radius="large">
      <Head>
        <title>Ajay Nair | Full Stack Software Developer</title>
        <meta
          name="description"
          content="Full Stack Software Developer specializing in enterprise Java, Spring Boot, React, high-volume data pipelines, and climate/financial applications."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta
          property="og:title"
          content="Ajay Nair | Full Stack Software Developer"
        />
        <meta
          property="og:description"
          content="Full Stack Software Developer with 2.8+ years of experience building enterprise Spring Boot, React, and data pipeline systems."
        />
        <meta property="og:type" content="website" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <Layout>
        <GlobalLoading isLoading={isLoading} />
        <AnimatePresence mode="wait">
          <motion.div key={router.route} className="h-full">
            <Transition />
            <Component {...pageProps} />
            <Analytics />
          </motion.div>
        </AnimatePresence>
      </Layout>
    </Theme>
  );
}

function MyApp({ Component, pageProps }) {
  return (
    <ThemeProvider>
      <AppShell Component={Component} pageProps={pageProps} />
    </ThemeProvider>
  );
}

export default MyApp;
