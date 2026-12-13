import { Particles } from "react-tsparticles";
import { loadFull } from "tsparticles";
import { useCallback } from "react";
import { useTheme } from "../context/ThemeContext";

const ParticlesContainer = () => {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const particlesInit = useCallback(async (engine) => {
    await loadFull(engine);
  }, []);
  const particlesLoaded = useCallback(async () => {}, []);

  return (
    <Particles
      className="w-full h-full absolute translate-z-0 pointer-events-none"
      id="tsparticles"
      init={particlesInit}
      loaded={particlesLoaded}
      options={{
        fullScreen: { enable: false },
        background: {
          color: {
            value: "",
          },
        },
        fpsLimit: 120,
        interactivity: {
          detectsOn: "window",
          events: {
            onClick: {
              enable: false,
              mode: "push",
            },
            onHover: {
              enable: true,
              mode: "repulse",
            },
            resize: true,
          },
          modes: {
            repulse: {
              distance: 140,
              duration: 0.4,
            },
          },
        },
        particles: {
          color: {
            value: isDark ? "#F59E0B" : "#92400E",
          },
          links: {
            color: isDark ? "#FBBF24" : "#B45309",
            distance: 150,
            enable: true,
            opacity: isDark ? 0.35 : 0.36,
            width: isDark ? 1 : 1.15,
          },
          collisions: {
            enable: false,
          },
          move: {
            directions: "none",
            enable: true,
            outModes: {
              default: "bounce",
            },
            random: false,
            speed: 0.8,
            straight: false,
          },
          number: {
            density: {
              enable: true,
              area: 900,
            },
            value: 50,
          },
          opacity: {
            value: isDark ? 0.45 : 0.5,
          },
          shape: {
            type: "circle",
          },
          size: {
            value: {
              min: 1,
              max: 3.5,
            },
          },
          detectRetina: true,
        },
        preset: "triangles",
      }}
    />
  );
};

export default ParticlesContainer;
