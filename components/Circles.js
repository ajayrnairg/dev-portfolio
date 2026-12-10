import Image from "next/image";

const Circles = () => {
  return (
    <div className="hidden dark:block w-[200px] xl:w-[280px] absolute -right-16 -bottom-2 mix-blend-screen opacity-60 z-10 pointer-events-none">
      <Image
        src="/circles.png"
        width={260}
        height={200}
        className="w-full h-full"
        alt="Decorative rings"
      />
    </div>
  );
};

export default Circles;
