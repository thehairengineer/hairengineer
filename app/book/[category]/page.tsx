'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeft, Clock, X, Search } from 'lucide-react';
import { useBookingCart } from '@/app/lib/BookingCart';
import StyleDetailModal from '@/app/components/StyleDetailModal';

const PLACEHOLDER_IMAGE = 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=400';

interface PriceVariation {
  name: string;
  price: number;
}

interface HairStyle {
  _id: string;
  category: string;
  name: string;
  value: string;
  price?: number;
  priceVariations?: PriceVariation[];
  variationLabel?: string;
  description?: string;
  imageUrl?: string;
  isTrending?: boolean;
  duration?: string;
  isActive?: boolean;
  imagePosition?: 'top' | 'center' | 'bottom';
}

export default function CategoryStylesPage() {
  const [styles, setStyles] = useState<HairStyle[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryName, setCategoryName] = useState('');
  const [selectedStyleForModal, setSelectedStyleForModal] = useState<HairStyle | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const router = useRouter();
  const params = useParams();
  const { setSelectedStyle } = useBookingCart();
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (params.category) {
      const decoded = decodeURIComponent(params.category as string);
      setCategoryName(decoded);
      fetchStyles(decoded);
    }
  }, [params.category]);

  const fetchStyles = async (category: string) => {
    try {
      const response = await fetch('/api/hair-styles');
      if (response.ok) {
        const data = await response.json();
        const normalized = category.toUpperCase();
        const filtered = data.filter(
          (style: HairStyle) =>
            style.isActive !== false && String(style.category).toUpperCase() === normalized
        );
        setStyles(filtered);
      }
    } catch (error) {
      console.error('Error fetching styles:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStyleClick = (style: HairStyle) => {
    setSelectedStyleForModal(style);
    setIsModalOpen(true);
  };

  const handleModalSelect = (
    style: HairStyle,
    selectedVariation: { name: string; price: number } | null
  ) => {
    setSelectedStyle({
      _id: style._id,
      name: style.name,
      category: style.category,
      price: selectedVariation ? selectedVariation.price : style.price ?? 0,
      variationName: selectedVariation?.name,
      imageUrl: style.imageUrl,
    });
    setIsModalOpen(false);
    router.push('/book/addons');
  };

  const formatPrice = (price: number) =>
    `GH₵${(price ?? 0).toLocaleString('en-GH', { minimumFractionDigits: 0 })}`;

  const getDisplayPrice = (style: HairStyle) => {
    if (style.priceVariations && style.priceVariations.length > 0) {
      return Math.min(...style.priceVariations.map((v) => v.price));
    }
    return style.price ?? 0;
  };

  const hasVariations = (style: HairStyle) =>
    !!(style.priceVariations && style.priceVariations.length > 0);

  const filteredStyles = styles.filter((style) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      style.name.toLowerCase().includes(q) ||
      (style.description && style.description.toLowerCase().includes(q))
    );
  });

  const trendingStyles = filteredStyles.filter((s) => s.isTrending);
  const regularStyles = filteredStyles.filter((s) => !s.isTrending);

  if (loading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-black">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white" />
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full px-4 py-8 bg-black">
      <div className="mb-8">
        <Link href="/book" className="inline-flex items-center text-gray-400 hover:text-pink-300 mb-4 transition">
          <ArrowLeft size={20} className="mr-2" />
          Back to Categories
        </Link>
        <h1 className="text-3xl md:text-4xl font-['Noto_Serif_Display'] text-white mb-2">
          {categoryName}
        </h1>
        <p className="text-pink-300/80">Select a style to continue with your booking</p>
      </div>

      {styles.length > 3 && (
        <div className="mb-6">
          <div className="relative">
            <input
              type="text"
              placeholder="Search styles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-3 pl-11 bg-black border border-pink-500/20 rounded-xl text-white placeholder-gray-500 focus:border-pink-500/50 focus:outline-none focus:ring-1 focus:ring-pink-500/30"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-pink-300/60" />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-pink-300"
              >
                <X size={16} />
              </button>
            )}
          </div>
          {searchQuery && (
            <p className="text-sm text-pink-300/70 mt-2">
              {filteredStyles.length} of {styles.length} styles match
            </p>
          )}
        </div>
      )}

      {searchQuery && filteredStyles.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-400">No styles match &quot;{searchQuery}&quot;</p>
          <button
            onClick={() => setSearchQuery('')}
            className="mt-2 text-pink-300/90 hover:text-pink-300 underline text-sm"
          >
            Clear search
          </button>
        </div>
      )}

      {trendingStyles.length > 0 && (
        <div className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-lg">🔥</span>
            <h2 className="text-xl font-['Noto_Serif_Display'] text-pink-300">Trending</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {trendingStyles.map((style, index) => (
              <StyleCard
                key={style._id}
                style={style}
                index={index}
                onSelect={handleStyleClick}
                formatPrice={formatPrice}
                getDisplayPrice={getDisplayPrice}
                hasVariations={hasVariations}
              />
            ))}
          </div>
        </div>
      )}

      {regularStyles.length > 0 && (
        <div>
          <h2 className="text-xl font-['Noto_Serif_Display'] text-pink-300 mb-4">All Styles</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {regularStyles.map((style, index) => (
              <StyleCard
                key={style._id}
                style={style}
                index={index}
                onSelect={handleStyleClick}
                formatPrice={formatPrice}
                getDisplayPrice={getDisplayPrice}
                hasVariations={hasVariations}
              />
            ))}
          </div>
        </div>
      )}

      {styles.length === 0 && (
        <div className="text-center py-12">
          <h3 className="text-xl text-pink-300/80">No styles available in this category</h3>
          <Link href="/book" className="text-pink-300 mt-4 inline-block hover:underline">
            Browse other categories
          </Link>
        </div>
      )}

      <StyleDetailModal
        style={selectedStyleForModal}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSelect={handleModalSelect}
      />
    </div>
  );
}

function StyleCard({
  style,
  index,
  onSelect,
  formatPrice,
  getDisplayPrice,
  hasVariations,
}: {
  style: HairStyle;
  index: number;
  onSelect: (style: HairStyle) => void;
  formatPrice: (price: number) => string;
  getDisplayPrice: (style: HairStyle) => number;
  hasVariations: (style: HairStyle) => boolean;
}) {
  const displayPrice = getDisplayPrice(style);
  const showFromPrefix = hasVariations(style);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03 }}
      onClick={() => onSelect(style)}
      className="group cursor-pointer relative overflow-hidden rounded-xl aspect-[3/4] sm:aspect-[3/4] bg-black/60 border border-pink-500/20"
    >
      <Image
        src={style.imageUrl || PLACEHOLDER_IMAGE}
        alt={style.name}
        fill
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        className={`object-contain object-${style.imagePosition || 'top'} group-hover:scale-105 transition-transform duration-500`}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
      {style.isTrending && (
        <span className="absolute top-2 right-2 bg-pink-500 text-white text-xs px-2 py-1 rounded-full font-medium">
          🔥 Trending
        </span>
      )}
      <div className="absolute bottom-0 left-0 right-0 p-3">
        <h3 className="text-base font-medium text-white mb-1 group-hover:text-gray-200 transition line-clamp-2">
          {style.name}
        </h3>
        <div className="flex items-center justify-between">
          <span className="text-lg font-bold text-white">
            {showFromPrefix && <span className="text-sm font-normal text-gray-300">From </span>}
            {formatPrice(displayPrice || 10)}
          </span>
          {style.duration && (
            <span className="text-xs text-gray-300 flex items-center gap-1">
              <Clock size={12} />
              {style.duration}
            </span>
          )}
        </div>
      </div>
      <div className="absolute inset-0 border-2 border-transparent group-hover:border-pink-500/50 rounded-xl transition-colors duration-300" />
    </motion.div>
  );
}
