import { useEffect } from "react";
import { useRouter } from "next/router";
import { Sora } from "next/font/google";
import Nav from "./Nav";
import Header from "./Header";
import TopLeftImg from "./TopLeftImg";

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
  weight: ["100", "200", "300", "400", "500", "600", "700", "800"],
});

const Layout = ({ children }) => {
  const router = useRouter();
  const isAuthOrAdminRoute =
    router.pathname.startsWith("/adminKottaram") ||
    router.pathname.startsWith("/anuvadamForEntering");

  useEffect(() => {
    if (typeof document === "undefined") return undefined;
    if (isAuthOrAdminRoute) {
      document.documentElement.classList.add("admin-scroll-html");
      document.body.classList.add("admin-scroll-body");
    } else {
      document.documentElement.classList.remove("admin-scroll-html");
      document.body.classList.remove("admin-scroll-body");
    }
    return () => {
      document.documentElement.classList.remove("admin-scroll-html");
      document.body.classList.remove("admin-scroll-body");
    };
  }, [isAuthOrAdminRoute]);

  return (
    <div
      className={`${
        isAuthOrAdminRoute ? "admin-page" : "page"
      } bg-portfolio-canvas text-ink ${sora.variable} font-sora relative transition-colors duration-300`}
    >
      <TopLeftImg />
      {!isAuthOrAdminRoute && <Nav />}
      <Header isAuthOrAdminRoute={isAuthOrAdminRoute} />
      {children}
    </div>
  );
};

export default Layout;
