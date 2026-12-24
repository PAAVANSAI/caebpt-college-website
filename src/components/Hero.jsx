import React, { useState, useEffect, useCallback } from 'react';
import { Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';
import { useWebsite } from '../context/WebsiteContext';
import { officialStructureData } from '../data/officialStructureData';
import { collegeInfo as defaultCollegeInfo } from '../data/collegeInfo';
import { sanitizeUrl } from '../utils/security';

const DEFAULT_HERO_SLIDES = [
  {
    image: "/images/campus_hero.webp",
    title: "Dr. NTR College of Agricultural Engineering, Bapatla Campus",
    alt: "Main entrance and Visvesvaraya Bhavan facade of Dr. NTR College of Agricultural Engineering, Bapatla"
  },
  {
    image: "/images/hero/slide_1_workshop.jpg",
    title: "Mechanical Workshop & Fabrication Lab",
    alt: "Agricultural engineering students in mechanical workshop laboratory"
  },
  {
    image: "/images/hero/slide_2_surveying.jpg",
    title: "Field Surveying & Topographic Levelling Practice",
    alt: "Faculty instructing students in surveying and theodolite field work"
  },
  {
    image: "/images/hero/slide_3_machinery_lab.jpg",
    title: "Farm Machinery & Seeding Technology Demonstration",
    alt: "Students learning farm machinery mechanisms in lab"
  },
  {
    image: "/images/hero/slide_4_implements_yard.jpg",
    title: "Farm Power Implements & Field Testing Yard",
    alt: "Outdoor machinery yard with tractor implements and equipment"
  },
  {
    image: "/images/hero/slide_5_statue.jpg",
    title: "College Entrance & Institutional Memorial",
    alt: "Golden bust statue and entrance of Dr NTR CAE Bapatla"
  },
  {
    image: "/images/hero/slide_6_signboard.jpg",
    title: "ANGRAU Dr NTR College Foundation Plaque",
    alt: "University stone foundation inscription in Telugu"
  }
];

export default function Hero() {
  const { officialStructure, collegeInfo } = useWebsite();
  const currentCollegeInfo = collegeInfo || defaultCollegeInfo;
  const hero = officialStructure?.hero || officialStructureData.hero || {
    badge: "ESTD. 1983 • Constituent of ANGRAU • Bapatla",
    titleMain: "Excellence in",
    titleAccent: "Agricultural Engineering",
    titleSuffix: "& Technology",
    intro: "Pioneering academic distinction, farm mechanization, micro-irrigation systems, and agro-processing engineering to drive sustainable agrarian advancement under ANGRAU.",
  };

  const customBgImage =
    hero.bgImage &&
    hero.bgImage !== '/images/campus_hero.jpg' &&
    hero.bgImage !== '/images/campus_hero.webp'
      ? {
          image: sanitizeUrl(hero.bgImage, { allowDataImages: true, fallback: '/images/campus_hero.webp' }),
          title: hero.headline || 'Dr. NTR College of Agricultural Engineering Campus',
          alt: 'Dr. NTR College of Agricultural Engineering, Bapatla Campus'
        }
      : null;

  const baseSlides = Array.isArray(hero.slides) && hero.slides.length > 0
    ? hero.slides
    : DEFAULT_HERO_SLIDES;

  const slides = customBgImage
    ? [customBgImage, ...baseSlides.filter((s) => s.image !== customBgImage.image)]
    : baseSlides;

  const [currentSlide, setCurrentSlide] = useState(0);
  const [touchStartX, setTouchStartX] = useState(null);
  const [loadExtraSlides, setLoadExtraSlides] = useState(false);

  // Defer downloading off-screen hero slides until after first paint
  useEffect(() => {
    if (slides.length <= 1) return undefined;
    const timer = setTimeout(() => setLoadExtraSlides(true), 1200);
    return () => clearTimeout(timer);
  }, [slides.length]);

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  const handleHeroTouchStart = (e) => {
    if (e.touches && e.touches.length === 1) {
      setTouchStartX(e.touches[0].clientX);
    }
  };

  const handleHeroTouchEnd = (e) => {
    if (touchStartX === null || !e.changedTouches || e.changedTouches.length === 0) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    setTouchStartX(null);
    if (Math.abs(dx) > 45 && slides.length > 1) {
      if (dx < 0) nextSlide();
      else prevSlide();
    }
  };

  // Guaranteed continuous auto-sliding every 4 seconds without stopping on hover
  useEffect(() => {
    if (slides.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [slides.length]);

  // Helper to extract YouTube Video ID for background streaming (if video is enabled)
  const getYouTubeId = (url) => {
    if (!url) return null;
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
    return match ? match[1] : null;
  };

  const isVideoMode = hero.mediaType === 'video' && Boolean(hero.bgVideo);
  const ytVideoId = isVideoMode ? getYouTubeId(hero.bgVideo) : null;

  return (
    <section
      id="home"
      onTouchStart={handleHeroTouchStart}
      onTouchEnd={handleHeroTouchEnd}
      className="relative bg-[#06101e] text-white overflow-hidden w-full min-h-[260px] sm:min-h-[280px] aspect-[16/10] sm:aspect-[2/1] lg:aspect-[20/9] max-h-[864px] flex items-start touch-pan-y"
    >
      {/* Background Campus Media: Sliding Carousel or Video */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        {isVideoMode ? (
          ytVideoId ? (
            <div className="w-full h-full relative overflow-hidden pointer-events-none">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${ytVideoId}?autoplay=1&mute=1&controls=0&loop=1&playlist=${ytVideoId}&playsinline=1&rel=0&modestbranding=1&enablejsapi=1`}
                title="Campus Drone Video Background"
                className="absolute top-1/2 left-1/2 w-[150vw] h-[150vh] -translate-x-1/2 -translate-y-1/2 object-cover pointer-events-none"
                style={{ border: 'none' }}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              />
            </div>
          ) : (
            <video
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              poster={slides[0]?.image || "/images/campus_hero.webp"}
              className="w-full h-full object-cover object-center scale-105 filter blur-[1.5px]"
            >
              <source src={sanitizeUrl(hero.bgVideo, { fallback: '' })} type="video/mp4" />
              <source src={sanitizeUrl(hero.bgVideo, { fallback: '' })} type="video/webm" />
              <img
                src={slides[0]?.image || "/images/campus_hero.webp"}
                alt="Dr NTR College of Agricultural Engineering, Bapatla Campus"
                className="w-full h-full object-cover"
              />
            </video>
          )
        ) : (
          /* Multi-image Sliding Carousel with Crystal-Clear Visibility */
          slides.map((slide, idx) => {
            const isActive = idx === currentSlide;
            const isContain = slide.fit === 'contain';
            const shouldLoad = idx === 0 || isActive || loadExtraSlides;
            const isPrimaryHero = slide.image === '/images/campus_hero.webp';
            return (
              <div
                key={slide.image || idx}
                className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                  isActive ? 'opacity-100 z-[1]' : 'opacity-0 z-0 pointer-events-none'
                }`}
              >
                {shouldLoad && (isContain ? (
                  <div className="w-full h-full relative flex items-center justify-center overflow-hidden bg-[#06101e]">
                    {/* Ambient backdrop so wide screens blend naturally without harsh black bars */}
                    <img
                      src={slide.image}
                      alt=""
                      aria-hidden="true"
                      className="absolute inset-0 w-full h-full object-cover filter blur-2xl scale-125 opacity-30 pointer-events-none"
                    />
                    {/* Natural un-enlarged, uncropped full photo */}
                    <img
                      src={slide.image}
                      alt={slide.alt || "Campus view at Dr NTR CAE Bapatla"}
                      className="relative z-[1] max-h-full max-w-full object-contain object-center drop-shadow-[0_10px_35px_rgba(0,0,0,0.85)]"
                      loading={idx === 0 ? "eager" : "lazy"}
                      decoding="async"
                    />
                  </div>
                ) : (
                  <img
                    src={slide.image}
                    srcSet={
                      isPrimaryHero
                        ? "/images/campus_hero_720.webp 720w, /images/campus_hero_960.webp 960w, /images/campus_hero.webp 3840w"
                        : undefined
                    }
                    sizes={isPrimaryHero ? "100vw" : undefined}
                    alt={slide.alt || "Campus view at Dr NTR CAE Bapatla"}
                    className="w-full h-full object-cover object-center"
                    loading={idx === 0 ? "eager" : "lazy"}
                    fetchPriority={idx === 0 ? "high" : "low"}
                    decoding="async"
                  />
                ))}
              </div>
            );
          })
        )}

        {/* Minimal, Top-Focused Gradient: Keeps images bright and clear while ensuring headline readability */}
        <div
          className="absolute inset-0 z-[2] pointer-events-none"
          style={{
            background: `
              linear-gradient(180deg, rgba(6, 16, 30, 0.75) 0%, rgba(6, 16, 30, 0.35) 22%, transparent 45%, rgba(6, 16, 30, 0.45) 100%)
            `
          }}
        />
      </div>

      {/* Slide Navigation Controls & Indicators */}
      {!isVideoMode && slides.length > 1 && (
        <div className="absolute bottom-3 right-3 sm:bottom-4 sm:right-8 z-[10] flex items-center gap-1 sm:gap-2 bg-[#06101e]/80 backdrop-blur-md px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full border border-white/10 shadow-lg">
          <button
            type="button"
            onClick={prevSlide}
            className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-full text-slate-300 hover:text-white hover:bg-white/10 active:scale-95 transition-colors cursor-pointer"
            aria-label="Previous slide"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-1.5 px-1">
            {slides.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentSlide(idx)}
                className={`transition-all duration-300 rounded-full cursor-pointer ${
                  idx === currentSlide
                    ? 'w-5 sm:w-6 h-1.5 bg-[#ecc75f]'
                    : 'w-1.5 h-1.5 bg-white/40 hover:bg-white/80'
                }`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={nextSlide}
            className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-full text-slate-300 hover:text-white hover:bg-white/10 active:scale-95 transition-colors cursor-pointer"
            aria-label="Next slide"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="container relative z-10 pt-4 sm:pt-7 lg:pt-8 pb-12 sm:pb-8">
        {/* Floating Open Cinematic Layout */}
        <div className="w-full">
          {/* Institutional Badge */}
          <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-[#0b1a2e]/90 border border-[#d4a72c]/50 text-[#fae4a4] text-[10.5px] sm:text-xs font-bold mb-2.5 sm:mb-4 shadow-lg backdrop-blur-md max-w-full">
            <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#ecc75f] flex-shrink-0" />
            <span className="truncate">{hero.badge || "ESTD. 1983 • Constituent of ANGRAU • Bapatla"}</span>
          </div>

          {/* Responsive Typography: wraps cleanly on narrow phones, single-line from sm+ */}
          <h1 className="font-heading text-[clamp(1.2rem,5vw,1.65rem)] sm:text-[clamp(1.35rem,2.9vw,2.95rem)] font-black text-white tracking-tight leading-tight sm:leading-none sm:whitespace-nowrap drop-shadow-[0_4px_16px_rgba(0,0,0,0.95)]">
            {hero.titleMain || 'Excellence in'}{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ecc75f] via-[#fae4a4] to-[#ecc75f]">
              {hero.titleAccent || 'Agricultural Engineering'}
            </span>{' '}
            {hero.titleSuffix || '& Technology'}
          </h1>
        </div>
      </div>
    </section>
  );
}
