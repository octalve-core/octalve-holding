import SiteShell, { type SiteShellProps } from "@/components/layout/site-shell";

export default function ModelShell({ className = "", ...props }: SiteShellProps) {
  return <SiteShell {...props} className={`bg-slate-50 ${className}`} />;
}
