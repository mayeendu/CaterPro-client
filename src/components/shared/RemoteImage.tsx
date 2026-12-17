import Image, { type ImageProps } from "next/image";

// Hosts listed in next.config.ts images.remotePatterns get optimised; any other URL is shown as is.
const OPTIMISED_HOSTS = ["i.ibb.co", "images.unsplash.com"];

function isOptimised(src: string) {
  try {
    return OPTIMISED_HOSTS.includes(new URL(src).hostname);
  } catch {
    return false;
  }
}

export function RemoteImage({ src, alt, ...props }: Omit<ImageProps, "src"> & { src: string }) {
  return <Image src={src} alt={alt} unoptimized={!isOptimised(src)} {...props} />;
}
