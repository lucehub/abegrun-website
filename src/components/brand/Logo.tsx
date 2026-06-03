import { Link } from "@tanstack/react-router";
import logo from "@/components/images/logo.png";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link
      to="/"
      className={`flex items-center gap-2 font-bold text-lg ${className}`}
    >
      <img
        src={logo}
        alt="AbegRun logo"
        className=" w-35 object-contain"
      />
    </Link>
  );
}