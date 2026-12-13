import Link from "next/link";
import { useRouter } from "next/router";

import { HiHome, HiUser, HiViewColumns, HiEnvelope } from "react-icons/hi2";

const navData = [
  { name: "home", path: "/", icon: <HiHome /> },
  { name: "about", path: "/about", icon: <HiUser /> },
  { name: "work", path: "/work", icon: <HiViewColumns /> },
  { name: "contact", path: "/contact", icon: <HiEnvelope /> },
];

const Nav = () => {
  const router = useRouter();
  const pathname = router.pathname;

  if (
    pathname.startsWith("/adminKottaram") ||
    pathname.startsWith("/anuvadamForEntering")
  ) {
    return null;
  }

  return (
    <nav
      aria-label="Primary navigation"
      className="flex flex-col items-center xl:justify-center gap-y-4 fixed h-max bottom-0 mt-auto xl:right-[2%] z-50 top-0 w-full xl:w-16 xl:max-w-md xl:h-screen pointer-events-none"
    >
      <div className="pointer-events-auto flex w-full xl:flex-col items-center justify-around xl:justify-center gap-y-6 px-4 md:px-24 xl:px-0 h-[72px] xl:h-max xl:py-6 bg-secondary/90 border-t xl:border border-line/15 backdrop-blur-md text-xl xl:rounded-full shadow-lg transition-colors duration-300">
        {navData.map((link, index) => {
          const isActive = link.path === pathname;
          return (
            <Link
              key={index}
              href={link.path}
              aria-label={link.name}
              aria-current={isActive ? "page" : undefined}
              className={`${
                isActive ? "text-accent" : "text-ink/80"
              } relative flex flex-col xl:flex-row items-center justify-center gap-1 min-w-[44px] min-h-[44px] p-2 rounded-full group hover:text-accent transition-all duration-300`}
            >
              {/* desktop hover tooltip */}
              <div className="absolute pr-14 right-0 hidden xl:group-hover:flex pointer-events-none">
                <div className="bg-secondary border border-line/15 relative flex text-ink items-center px-2.5 py-1.5 rounded shadow-md">
                  <div className="text-[12px] leading-none font-semibold capitalize whitespace-nowrap">
                    {link.name}
                  </div>
                  <div className="border-solid border-l-secondary border-l-8 border-y-transparent border-y-[6px] border-r-0 absolute -right-2" />
                </div>
              </div>
              <div className="text-2xl xl:text-xl">{link.icon}</div>
              <span className="text-[10px] font-medium capitalize leading-none xl:hidden">
                {link.name}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default Nav;
