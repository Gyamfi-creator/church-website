import Image from "next/image";

type ChurchLoaderProps = {
  label: string;
  fullScreen?: boolean;
};

export default function ChurchLoader({
  label,
  fullScreen = false,
}: ChurchLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex w-full flex-col items-center justify-center px-4 text-center ${
        fullScreen ? "min-h-[65vh] py-12" : "min-h-32 py-6"
      }`}
    >
      <div className="church-loader-mark" aria-hidden="true">
        <span className="church-loader-ring" />
        <Image
          src="/images/nsesereso-district-logo.png"
          alt=""
          width={64}
          height={64}
          className="church-loader-logo"
        />
      </div>
      <p className="mt-4 text-sm font-semibold text-blue-950">{label}</p>
    </div>
  );
}
