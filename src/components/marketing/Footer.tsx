import { Link } from "@tanstack/react-router";
import { Facebook, Instagram, Twitter, Phone, Mail, Globe, MapPin, MessageCircle } from "lucide-react";
import { Logo } from "@/components/brand/Logo";

type FooterLink = { label: string; to?: string; href?: string };

const services: FooterLink[] = [
  { label: "Food Delivery", to: "/services" },
  { label: "Grocery Shopping", to: "/services" },
  { label: "Package Delivery", to: "/services" },
  { label: "Bill Payments", to: "/services" },
  { label: "Custom Errands", to: "/services" },
];

const company: FooterLink[] = [
  { label: "About", to: "/about" },
  { label: "Blog", to: "/blog" },
  { label: "Careers", to: "/for-runners" },
  { label: "Contact", href: "mailto:hello@abegrun.com" },
];

const support: FooterLink[] = [
  { label: "Help Center", href: "https://wa.me/2348115976995" },
  { label: "Terms of Service", to: "/terms" },
  { label: "Privacy Policy", to: "/privacy-policy" },
  { label: "FAQs", to: "/faq" },
];

const runners: FooterLink[] = [
  // { label: "How It Works", to: "/how-it-works" },
  // { label: "Earnings", to: "/for-runners" },
  // { label: "Requirements", to: "/for-runners" },
  // { label: "Onboarding", to: "/for-runners" },
];

const cols: { title: string; links: FooterLink[] }[] = [
  { title: "Services", links: services },
  { title: "Company", links: company },
  { title: "Support", links: support },
  // { title: "For Runners", links: runners },
];

function FLink({ link }: { link: FooterLink }) {
  if (link.href) {
    return (
      <a href={link.href} target={link.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="text-sm text-muted-foreground transition hover:text-foreground">
        {link.label}
      </a>
    );
  }
  return (
    <Link to={link.to ?? "/"} className="text-sm text-muted-foreground transition hover:text-foreground">
      {link.label}
    </Link>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-border bg-muted/40">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-5">
          <div className="md:col-span-2">
            <Logo />
            <p className="mt-4 max-w-sm text-sm text-muted-foreground">
              The fastest, most reliable errand delivery service in Calabar. Verified runners, real-time tracking, and zero stress.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <a href="https://wa.me/2348115976995" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background text-muted-foreground hover:text-primary"><MessageCircle className="h-4 w-4" /></a>
              <a href="https://instagram.com/abegrun_errand" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background text-muted-foreground hover:text-primary"><Instagram className="h-4 w-4" /></a>
              <a href="https://facebook.com/abegrun" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background text-muted-foreground hover:text-primary"><Facebook className="h-4 w-4" /></a>
              <a href="https://twitter.com/abegrun_errand" target="_blank" rel="noopener noreferrer" aria-label="Twitter" className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background text-muted-foreground hover:text-primary"><Twitter className="h-4 w-4" /></a>
            </div>
            <ul className="mt-6 space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2"><Phone className="h-4 w-4 text-primary" /><span>+234 811 597 6995</span></li>
              <li className="flex items-center gap-2"><Mail className="h-4 w-4 text-primary" /><span>hello@abegrun.com</span></li>
              <li className="flex items-center gap-2"><Globe className="h-4 w-4 text-primary" /><span>abegrun.com.ng</span></li>
              <li className="flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" /><span>Calabar, Cross River State</span></li>
            </ul>
          </div>
          {cols.map((c) => (
            <div key={c.title}>
              <h4 className="text-sm font-semibold text-foreground">{c.title}</h4>
              <ul className="mt-4 space-y-3">
                {c.links.map((l) => (
                  <li key={l.label}><FLink link={l} /></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-8 text-xs text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} AbegRun Errand Services. All rights reserved. | CAC Registered</p>
          <p>Your Time, Our Mission</p>
        </div>
      </div>
    </footer>
  );
}
