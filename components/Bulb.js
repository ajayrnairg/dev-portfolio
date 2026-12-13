import Image from "next/image";

const Bulb = () => {
  return (
    <div className="hidden dark:block absolute -left-36 -bottom-12 rotate-12 mix-blend-screen opacity-55 z-10 w-[200px] xl:w-[260px] pointer-events-none">
      <Image
        src="/bulb.png"
        width={260}
        height={200}
        priority
        alt="Decorative glow"
        style={{ width: "100%", height: "auto" }}
      />
    </div>
  );
};

export default Bulb;
