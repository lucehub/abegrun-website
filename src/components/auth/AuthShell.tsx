import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Logo } from "@/components/brand/Logo";

export function AuthShell({
  children,
  title,
  subtitle,
  illustrationLabel = "Errand delivery, smarter and faster.",
}: {
  children: React.ReactNode;
  title: string;
  subtitle: string;
  illustrationLabel?: string;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-primary text-primary-foreground lg:block">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-accent/30 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <Logo className="text-primary-foreground [&_span]:!text-primary-foreground [&_span:nth-child(2)_span]:!text-accent" />
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <h2 className="text-3xl font-bold leading-tight">{illustrationLabel}</h2>
            <p className="mt-3 max-w-md text-primary-foreground/70">
              Join thousands of Calabar residents and businesses who trust AbegRun every day.
            </p>
            <div className="mt-10 grid grid-cols-3 gap-3">
              {[
                { v: "2,000+", l: "Customers" },
                { v: "300+", l: "Runners" },
                { v: "4.9★", l: "Rating" },
              ].map((s) => (
                <div key={s.l} className="rounded-2xl border border-white/15 bg-white/5 p-4 backdrop-blur">
                  <p className="text-xl font-bold">{s.v}</p>
                  <p className="text-[10px] uppercase tracking-wider text-primary-foreground/70">{s.l}</p>
                </div>
              ))}
            </div>
          </motion.div>
          <p className="text-xs text-primary-foreground/60">© {new Date().getFullYear()} AbegRun · Calabar</p>
        </div>
      </div>

      <div className="flex flex-col bg-background">
        <div className="flex items-center justify-between p-6 lg:hidden">
          <Logo />
          <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">← Back home</Link>
        </div>
        <div className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-md"
          >
            <div className="hidden lg:block">
              <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">← Back home</Link>
            </div>
            <h1 className="mt-6 text-3xl font-bold">{title}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
            <div className="mt-8">{children}</div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
