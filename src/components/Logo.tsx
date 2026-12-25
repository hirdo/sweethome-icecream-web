import { cn } from "@/lib/utils";

/** The mark with the name, from public/logo.svg. Set the height; the width follows. */
const Logo = ({ className }: { className?: string }) => (
  <img src="/logo.svg" alt="Sweethome" width={253} height={48} className={cn("w-auto", className)} />
);

/** The waffle house with a roof of sauce. It is also the favicon, so there is one file to change. */
export const LogoMark = ({ className }: { className?: string }) => (
  <img src="/favicon.svg" alt="" width={48} height={48} className={className} />
);

export default Logo;
