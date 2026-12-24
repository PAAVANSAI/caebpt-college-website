import React, { useState } from 'react';
import { Image as ImageIcon, ZoomIn, Calendar, Sparkles, Video as VideoIcon, ExternalLink, Play } from 'lucide-react';
import { galleryData as defaultGalleryData } from '../data/galleryData';
import { useWebsite } from '../context/WebsiteContext';
import { sanitizeUrl } from '../utils/security';
import Lightbox from './Lightbox';
import VideoModal from './VideoModal';

export default function Gallery() {
  const { gallery: contextGallery, officialStructure } = useWebsite();
  const baseGallery = Array.isArray(contextGallery) && contextGallery.length > 0 ? contextGallery : defaultGalleryData;
  const adminPhotos = Array.isArray(officialStructure?.galleries?.photos) ? officialStructure.galleries.photos : [];
  const mergedMap = new Map();
  adminPhotos.forEach((p, idx) => {
    const src = p.image || p.url || '';
    const key = src || p.id || `admin-${idx}`;
    mergedMap.set(key, {
      ...p,
      id: p.id || `admin-gal-${idx}`,
      category: p.category === 'Campus & Infrastructure' ? 'Campus' : (p.category || 'Campus'),
      image: src,
      thumbnail: p.thumbnail || src,
      caption: p.caption || p.title || '',
      date: p.date || 'Campus Archive'
    });
  });
  baseGallery.forEach((g) => {
    const key = g.image || g.id;
    if (!mergedMap.has(key)) mergedMap.set(key, g);
  });
  const galleryList = Array.from(mergedMap.values());
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeLightboxIndex, setActiveLightboxIndex] = useState(null);
  const [selectedVideo, setSelectedVideo] = useState(null);

  const categories = ['All', 'Campus', 'Labs', 'Machinery', 'Fieldwork', 'Events'];

  const filteredGallery = selectedCategory === 'All'
    ? galleryList
    : galleryList.filter((item) => item.category === selectedCategory);

  const handleOpenLightbox = (index) => {
    setActiveLightboxIndex(index);
  };

  const handlePrev = () => {
    setActiveLightboxIndex((prev) => (prev > 0 ? prev - 1 : filteredGallery.length - 1));
  };

  const handleNext = () => {
    setActiveLightboxIndex((prev) => (prev < filteredGallery.length - 1 ? prev + 1 : 0));
  };

  return (
    <section id="gallery" className="section-padding bg-slate-50 border-b border-slate-200">
      <div className="container">
        {/* Section Heading */}
        <div className="section-header">
          <span className="section-tag">
            <ImageIcon className="w-3.5 h-3.5" />
            Visual Tour
          </span>
          <h2 className="section-title">Campus Life & Gallery</h2>
          <div className="academic-divider">
            <span className="academic-divider-diamond" />
          </div>
          <p className="section-subtitle">
            A photographic glimpse into our active classrooms, tractor workshops, research laboratories, and vibrant collegiate events.
          </p>
        </div>

        {/* Category Tabs */}
        <div className="filter-tabs-wrapper">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`filter-tab ${selectedCategory === cat ? 'active' : ''}`}
            >
              {cat === 'All' ? 'All Photographs' : cat}
            </button>
          ))}
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {filteredGallery.map((item, index) => (
            <div
              key={item.id}
              onClick={() => handleOpenLightbox(index)}
              className="academic-card group cursor-pointer overflow-hidden border border-slate-200 hover:border-gold-400/80 transition-all bg-white relative"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  handleOpenLightbox(index);
                }
              }}
              aria-label={`View photo: ${item.title}`}
            >
              {/* Image with zoom effect */}
              <div className="relative h-64 overflow-hidden bg-slate-200">
                <img
                  src={item.thumbnail || item.image || item.url}
                  alt={item.title}
                  className="w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-500"
                  loading="lazy"
                />

                {/* Hover Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-5 text-white">
                  <div className="flex items-center justify-between mb-2">
                    <span className="badge badge-gold text-[10px] font-bold">
                      {item.category}
                    </span>
                    <span className="p-2 rounded-full bg-white/20 text-white backdrop-blur-sm">
                      <ZoomIn className="w-4 h-4" />
                    </span>
                  </div>

                  <h3 className="font-heading font-bold text-base text-white leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-200 line-clamp-2 mt-1 font-normal">
                    {item.caption}
                  </p>
                </div>
              </div>

              {/* Bottom Card Summary (Visible when not hovered) */}
              <div className="p-4 bg-white flex items-center justify-between group-hover:bg-slate-50 transition-colors">
                <div>
                  <h4 className="font-semibold text-navy-950 text-sm truncate max-w-[200px]">
                    {item.title}
                  </h4>
                  <span className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                    <Calendar className="w-3 h-3 text-gold-500" />
                    {item.date}
                  </span>
                </div>

                <span className="text-xs font-semibold text-navy-700 group-hover:text-gold-600 transition-colors flex items-center gap-1">
                  Preview
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Campus Video Highlights (managed via Admin Panel) */}
        {Array.isArray(officialStructure?.galleries?.videos) && officialStructure.galleries.videos.length > 0 && (
          <div className="mt-14 pt-12 border-t border-slate-200">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
              <div>
                <span className="section-tag">
                  <VideoIcon className="w-3.5 h-3.5" />
                  Video Archives
                </span>
                <h3 className="font-heading font-bold text-2xl text-navy-950 mt-2">
                  Campus Video Highlights
                </h3>
              </div>
              <span className="text-xs text-slate-500 font-medium">
                {officialStructure.galleries.videos.length} featured video{officialStructure.galleries.videos.length === 1 ? '' : 's'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {officialStructure.galleries.videos.map((vid, idx) => {
                const rawVideoUrl = vid.videoUrl || vid.url || '';
                const safeVideoUrl = sanitizeUrl(rawVideoUrl, { fallback: '' });
                const safeThumb = sanitizeUrl(vid.thumbnail || '/images/gallery/video_thumb_1.webp', { allowDataImages: true, fallback: '/images/gallery/video_thumb_1.webp' });
                const cardInner = (
                  <>
                    <div className="relative h-48 overflow-hidden bg-slate-900">
                      <img
                        src={safeThumb}
                        alt={vid.title}
                        className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-navy-950/35 flex items-center justify-center">
                        <span className="w-12 h-12 rounded-full bg-gold-500 text-navy-950 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                          <Play className="w-5 h-5 fill-current ml-0.5" />
                        </span>
                      </div>
                      {vid.duration && (
                        <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-black/75 text-white text-[11px] font-bold">
                          {vid.duration}
                        </span>
                      )}
                    </div>
                    <div className="p-4 flex items-center justify-between gap-2 bg-white">
                      <h4 className="font-semibold text-navy-950 text-sm line-clamp-2 group-hover:text-navy-700 text-left">
                        {vid.title}
                      </h4>
                      <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-gold-600 flex-shrink-0" />
                    </div>
                  </>
                );
                return safeVideoUrl ? (
                  <a
                    key={vid.id || idx}
                    href={safeVideoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="academic-card group overflow-hidden border border-slate-200 hover:border-gold-400/80 transition-all bg-white flex flex-col"
                    style={{ textDecoration: 'none' }}
                  >
                    {cardInner}
                  </a>
                ) : (
                  <button
                    key={vid.id || idx}
                    type="button"
                    onClick={() => setSelectedVideo(vid)}
                    className="academic-card group overflow-hidden border border-slate-200 hover:border-gold-400/80 transition-all bg-white flex flex-col cursor-pointer text-left w-full p-0"
                  >
                    {cardInner}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Gallery Archive Notice */}
        <div className="text-center text-xs text-slate-500 mt-10">
          Photographic archives documenting campus developments, student initiatives, convocation ceremonies, and regional agricultural conventions.
        </div>
      </div>

      {/* Lightbox Modal */}
      <Lightbox
        images={filteredGallery}
        activeIndex={activeLightboxIndex}
        onClose={() => setActiveLightboxIndex(null)}
        onPrev={handlePrev}
        onNext={handleNext}
      />

      {/* Video Preview Modal (when external video URL is not yet linked) */}
      {selectedVideo && (
        <VideoModal
          video={selectedVideo}
          onClose={() => setSelectedVideo(null)}
        />
      )}
    </section>
  );
}

