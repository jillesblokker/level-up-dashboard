'use client'

import React, { useRef, useState, useEffect } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Upload, Edit, X } from "lucide-react";
import { cn, renderSafeNode } from "@/lib/utils";

interface HeaderSectionProps {
  title: string;
  subtitle?: string;
  imageSrc?: string;
  canEdit?: boolean;
  onImageUpload?: (file: File) => void;
  defaultBgColor?: string;
  className?: string;
  style?: React.CSSProperties;
  onAnimationStart?: () => void;
  onAnimationEnd?: () => void;
  shouldRevealImage?: boolean;
  ctaButton?: React.ReactNode;
  ctaHref?: string;
  guideComponent?: React.ReactNode;
  topLeftAction?: React.ReactNode;
}

export const HeaderSection: React.FC<HeaderSectionProps> = ({
  title,
  subtitle,
  imageSrc,
  canEdit = false,
  onImageUpload,
  defaultBgColor = "bg-green-900",
  className = "",
  style = {},
  onAnimationStart,
  onAnimationEnd,
  shouldRevealImage = false,
  ctaButton,
  ctaHref,
  guideComponent,
  topLeftAction,
}) => {
  const [isHovering, setIsHovering] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [animationComplete, setAnimationComplete] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const animationTimeoutRef = useRef<NodeJS.Timeout>();

  // Handle animation timing
  useEffect(() => {
    if (imageLoaded && !animationComplete) {
      // Start animation
      onAnimationStart?.();

      // Set a timeout to end animation after transition duration + scroll time
      animationTimeoutRef.current = setTimeout(() => {
        setAnimationComplete(true);
        onAnimationEnd?.();
      }, 1500); // 500ms transition + 1000ms scroll duration
    }

    return () => {
      if (animationTimeoutRef.current) {
        clearTimeout(animationTimeoutRef.current);
      }
    };
  }, [imageLoaded, animationComplete, onAnimationStart, onAnimationEnd]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onImageUpload) return;
    setIsUploading(true);
    await onImageUpload(file);
    setIsUploading(false);
    setShowUploadModal(false);
  };

  const triggerFileInput = () => fileInputRef.current?.click();

  const handleImageLoad = () => {
    setImageLoaded(true);
  };

  return (
    <div
      className={cn(
        "relative w-full h-[400px] md:h-[500px] lg:h-[700px] xl:h-[800px] 2xl:h-[900px] max-w-full overflow-hidden flex items-center justify-center",
        className
      )}
      style={style}
      aria-label="header-section"
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      {imageSrc ? (
        <Image
          src={imageSrc}
          alt={(title || 'Untitled') + " header image"}
          fill
          className={cn(
            "object-cover object-center",
            imageLoaded ? "opacity-100" : "opacity-0"
          )}
          priority
          onLoad={handleImageLoad}
        />
      ) : (
        <div className={cn("absolute inset-0", defaultBgColor)} aria-hidden="true" />
      )}
      <div
        className={cn(
          "absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/60",
          imageLoaded ? "opacity-100" : "opacity-0"
        )}
        aria-hidden="true"
      />
      <div
        className={cn(
          "relative z-10 p-6 sm:p-8 w-full flex flex-col items-center justify-center",
          topLeftAction
            ? "pt-16 sm:pt-12"
            : "pt-[env(safe-area-inset-top,1.5rem)] sm:pt-8"
        )}
      >
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-medieval text-amber-200 drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)] text-center tracking-wide">
          {title || 'Untitled'}
        </h1>
        {subtitle && (
          <p className="text-sm sm:text-base md:text-lg text-amber-100/90 italic drop-shadow-md text-center mt-2 max-w-2xl font-serif">{subtitle}</p>
        )}
        {ctaButton && (
          <div className="mt-6">
            {renderSafeNode(ctaButton)}
          </div>
        )}
      </div>
      {topLeftAction && (
        <div className="absolute top-4 left-4 sm:top-6 sm:left-6 z-20">
          {renderSafeNode(topLeftAction)}
        </div>
      )}
      {guideComponent && (
        <div className="absolute top-3 sm:top-4 right-3 sm:right-4 z-20">
          {renderSafeNode(guideComponent)}
        </div>
      )}
      {canEdit && (
        <>
          {(!imageSrc || (isHovering && !showUploadModal)) && (
            <div className="absolute bottom-4 left-4 z-20">
              <Button
                onClick={() => setShowUploadModal(true)}
                className="bg-amber-700 hover:bg-amber-600 text-black rounded-full h-12 w-12 flex items-center justify-center shadow-xl border-2 border-amber-900/50"
                size="icon"
                aria-label="Edit banner image"
              >
                <Edit size={20} />
              </Button>
            </div>
          )}
          {showUploadModal && (
            <div className="fixed inset-0 bg-zinc-950  flex items-center justify-center transition-opacity duration-300 z-[100]">
              <div className="bg-gradient-to-br from-zinc-900 to-black p-8 rounded-lg border-2 border-amber-500/50 shadow-2xl max-w-md w-full mx-4 relative">
                <Button
                  onClick={() => setShowUploadModal(false)}
                  className="absolute -top-3 -right-3 rounded-full h-10 w-10 p-0 bg-amber-600 hover:bg-amber-700 text-black shadow-lg z-10"
                  size="icon"
                  aria-label="Close upload modal"
                >
                  <X size={20} className="text-black" />
                </Button>
                <h3 className="text-2xl text-amber-500 mb-6 font-medieval text-center">Change Banner</h3>
                <Button
                  onClick={triggerFileInput}
                  className="w-full mb-4 bg-amber-600 hover:bg-amber-700 text-black flex items-center justify-center gap-2 h-12 font-semibold"
                  disabled={isUploading}
                >
                  <Upload size={20} />
                  {isUploading ? 'Uploading...' : 'Upload Image'}
                </Button>
                <p className="text-zinc-400 text-sm text-center">
                  Upload a JPG, PNG or GIF image for your banner
                </p>
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  accept="image/jpeg,image/png,image/gif"
                  onChange={handleFileChange}
                  aria-label="Upload image file"
                />
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}; 