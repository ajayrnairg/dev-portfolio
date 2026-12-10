const TopLeftImg = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-0 w-[260px] h-[260px] xl:w-[420px] xl:h-[420px] opacity-60"
      style={{
        background:
          "radial-gradient(circle at top left, rgba(245, 158, 11, 0.22), transparent 68%)",
      }}
    />
  );
};

export default TopLeftImg;
