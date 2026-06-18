"use client";

import Link from "next/link";

export default function HeroSection() {
  return (
    <section className="relative min-h-screen flex flex-col overflow-hidden bg-black">
      {/* Background Video */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover z-0 opacity-40"
      >
        <source
          src="https://cdn.coverr.co/videos/coverr-flying-over-a-dark-ocean-5209/1080p.mp4"
          type="video/mp4"
        />
      </video>

      {/* Gradient overlay */}
      <div className="absolute inset-0 z-[1] bg-gradient-to-b from-black/60 via-black/40 to-black/80" />

      {/* Navbar */}
      <div className="relative z-10">
        {/* Inline navbar to avoid separate positioning issues */}
      </div>

      {/* Hero Content */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-6 pb-20">
        <h1
          className="animate-fade-rise text-5xl sm:text-7xl md:text-8xl text-white mb-8 leading-tight"
          style={{ fontFamily: "'Instrument Serif', serif" }}
        >
          Focus on Your Finances
        </h1>

        <p
          className="animate-fade-rise-delay text-lg sm:text-xl text-white/70 max-w-2xl mb-12 leading-relaxed"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          A confidential expense tracker designed for deep focus. Track spending,
          analyze habits, and manage your financial life inside a secure
          environment.
        </p>

        <Link
          href="/dashboard"
          className="animate-fade-rise-delay-2 liquid-glass-btn rounded-full px-8 py-4 text-base font-medium"
        >
          Open Dashboard
        </Link>
      </div>

      {/* Bottom gradient fade */}
      <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-black to-transparent z-[2]" />
    </section>
  );
}
