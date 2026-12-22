import type { ReactNode } from "react";
import Header from "./header";
import Footer from "./footer";

export type SiteShellProps = {
  children: ReactNode;
  layout?: "standard" | "immersive";
  secondaryNavigation?: ReactNode;
  className?: string;
  contentClassName?: string;
};

/**
 * Only immersive pages bring the first hero behind the sticky header.
 * Secondary navigation and standard content retain normal document flow.
 */
export default function SiteShell({
  children,
  layout = "standard",
  secondaryNavigation,
  className = "",
  contentClassName = "",
}: SiteShellProps) {
  const mode = secondaryNavigation ? "secondary" : layout;

  return (
    <div data-holding-layout={mode} className={`flex min-h-svh flex-col ${className}`}>
      <Header />
      {secondaryNavigation}
      <main className={`flow-root min-w-0 flex-1 ${contentClassName}`}>
        {children}
      </main>
      <Footer />
    </div>
  );
}
