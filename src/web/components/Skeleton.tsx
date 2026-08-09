export function Skeleton({
  width = "100%",
  height = 12,
  borderRadius = 999,
  className = "",
}: {
  width?: number | string;
  height?: number | string;
  borderRadius?: number;
  className?: string;
}) {
  const style = {
    width: typeof width === "number" ? `${width}px` : width,
    height: typeof height === "number" ? `${height}px` : height,
    borderRadius: `${borderRadius}px`,
  };

  return <div className={`animate-pulse bg-white/8 ${className}`} style={style} />;
}
