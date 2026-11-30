'use client';

import React, { useState, useRef, useEffect } from 'react';
import PackageCard from '../cards/PackageCard';

const TrendingPackagesSection: React.FC = () => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(1);
  const [packages, setPackages] = useState<any[]>([]);
 

 useEffect(() => {
  const fetchPackages = async () => {
    try {
      const res = await fetch(`https://ay7obmpm9g7wtdlddyetzret.45.90.108.108.sslip.io//api/packages`);
      const data = await res.json();
      
      if (data.success) {
        const targetIds = [
          '696a6de9a6aa739d9f2a3ad8',
          '696a66b5a6aa739d9f2a3739',
          '696a7611a6aa739d9f2a45c3',
          '696a7e01a6aa739d9f2a4a34',
          '696a99e6a6aa739d9f2a8b26',
          '696a932ba6aa739d9f2a7217'
        ];

        // Map through targetIds to guarantee the sequence
        const sequencedPackages = targetIds
          .map(id => data.data.find((pkg: any) => pkg._id === id))
          .filter(pkg => pkg !== undefined); // Remove any IDs that weren't found in the API

        setPackages(sequencedPackages);
      }
    } catch (error) {
      console.error('Failed to fetch packages:', error);
    }
  };

  fetchPackages();
}, []);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 300;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
      
      // Update active index
      if (direction === 'right' && activeIndex < packages.length + 2) {
        setActiveIndex(activeIndex + 1);
      } else if (direction === 'left' && activeIndex > 0) {
        setActiveIndex(activeIndex - 1);
      }
    }
  };

  return (
    <section className="pb-16 bg-white">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          {/* <span className="text-primary font-semibold text-sm uppercase tracking-wider mb-4 block">
            TRENDY
          </span> */}
          <h2 className="text-3xl md:text-4xl lg:text-4xl font-bold text-dark leading-tight">
            Our Trending Tour
            <br />
            Packages
          </h2>
        </div>

        {/* Carousel Container */}
        <div className="relative">
          {/* Left Arrow */}
          <button
            onClick={() => scroll('left')}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 z-10 w-12 h-12 rounded-full bg-white shadow-lg flex items-center justify-center hover:bg-gray-50 transition-colors"
          >
            <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          {/* Cards Container */}
          <div
            ref={scrollRef}
            className="flex gap-6 overflow-x-auto scrollbar-hide px-8"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {packages.length > 0 ? (
                packages.map((pkg, index) => (
                    <div key={pkg._id || index} className="flex-shrink-0 w-72 h-full"> 
                    <PackageCard 
                        image={pkg.image}
                        imageAlt={pkg.imageAlt}
                        title={pkg.title}
                        location={pkg.location}
                        duration={pkg.duration}
                        hours={pkg.tourOptions?.[0]?.duration || 'N/A'} 
                        peopleGoing={pkg.peopleGoing}
                        price={`${pkg.price} AED`}
                        rating={pkg.rating}
                        description={pkg.description}
                        slug={pkg.slug}
                    />
                    </div>
                ))
            ) : (
                <p className="text-center w-full text-gray-500">Loading packages...</p>
            )}
          </div>

          {/* Right Arrow */}
          <button
            onClick={() => scroll('right')}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 z-10 w-12 h-12 rounded-full bg-white shadow-lg flex items-center justify-center hover:bg-gray-50 transition-colors"
          >
            <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        {/* Pagination Dots */}
        <div className="flex justify-center gap-2 mt-10">
          {[...Array(Math.min(7, Math.max(1, packages.length)))].map((_, index) => (
            <button
              key={index}
              onClick={() => setActiveIndex(index)}
              className={`w-3 h-3 rounded-full transition-all ${
                index === activeIndex ? 'bg-primary' : 'bg-gray-300 hover:bg-gray-400'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrendingPackagesSection;
