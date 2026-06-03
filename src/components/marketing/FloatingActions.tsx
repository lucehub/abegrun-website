import { useEffect, useState } from "react";
import { MessageCircle, ArrowUp } from "lucide-react";

export function FloatingActions() {
  const [showTop, setShowTop] = useState(false);
  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 500);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {showTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Back to top"
          className="fixed right-5 z-40 inline-flex h-11 w-11 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-elevated transition hover:scale-110"
          style={{ bottom: "136px" }}
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}
      <a
        href="https://wa.me/2348115976995"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
        title="Chat with us on WhatsApp"
        className="fixed right-5 z-40 inline-flex h-14 w-14 items-center justify-center rounded-full text-white shadow-elevated transition hover:scale-110"
        style={{ bottom: "80px", backgroundColor: "#25D366", boxShadow: "0 4px 20px rgba(37,211,102,0.4)" }}
      >
        <MessageCircle className="h-6 w-6" />
      </a>
    </>
  );
}
