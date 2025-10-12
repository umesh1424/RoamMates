/**
 * Image Optimization Utilities
 *
 * Optimize images for better performance
 * - Compress images before upload
 * - Resize to appropriate dimensions
 * - Generate thumbnails
 * - Lazy loading
 * - Cache images
 */

import * as ImageManipulator from 'expo-image-manipulator';
import { ImageCache } from './cache';

export interface ImageDimensions {
  width: number;
  height: number;
}

export interface ImageOptimizationOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number; // 0-1
  format?: 'jpeg' | 'png';
}

/**
 * Compress and resize image
 */
export async function optimizeImage(
  uri: string,
  options: ImageOptimizationOptions = {}
): Promise<{ uri: string; width: number; height: number }> {
  const {
    maxWidth = 1080,
    maxHeight = 1080,
    quality = 0.8,
    format = 'jpeg',
  } = options;

  try {
    const manipulatedImage = await ImageManipulator.manipulateAsync(
      uri,
      [
        {
          resize: {
            width: maxWidth,
            height: maxHeight,
          },
        },
      ],
      {
        compress: quality,
        format: format === 'jpeg' ? ImageManipulator.SaveFormat.JPEG : ImageManipulator.SaveFormat.PNG,
      }
    );

    return manipulatedImage;
  } catch (error) {
    console.error('Error optimizing image:', error);
    throw new Error('Failed to optimize image');
  }
}

/**
 * Generate thumbnail
 */
export async function generateThumbnail(
  uri: string,
  size: number = 200
): Promise<{ uri: string; width: number; height: number }> {
  try {
    const thumbnail = await ImageManipulator.manipulateAsync(
      uri,
      [
        {
          resize: {
            width: size,
            height: size,
          },
        },
      ],
      {
        compress: 0.7,
        format: ImageManipulator.SaveFormat.JPEG,
      }
    );

    return thumbnail;
  } catch (error) {
    console.error('Error generating thumbnail:', error);
    throw new Error('Failed to generate thumbnail');
  }
}

/**
 * Calculate optimal image dimensions
 */
export function calculateOptimalDimensions(
  originalWidth: number,
  originalHeight: number,
  maxWidth: number,
  maxHeight: number
): ImageDimensions {
  let width = originalWidth;
  let height = originalHeight;

  // Calculate aspect ratio
  const aspectRatio = originalWidth / originalHeight;

  // Resize if needed
  if (width > maxWidth) {
    width = maxWidth;
    height = width / aspectRatio;
  }

  if (height > maxHeight) {
    height = maxHeight;
    width = height * aspectRatio;
  }

  return {
    width: Math.round(width),
    height: Math.round(height),
  };
}

/**
 * Estimate image file size
 */
export function estimateImageSize(
  width: number,
  height: number,
  quality: number
): number {
  // Rough estimate: width * height * quality * 0.5 (bytes)
  return Math.round(width * height * quality * 0.5);
}

/**
 * Get appropriate image size based on use case
 */
export function getImageSizeForUseCase(useCase: 'avatar' | 'thumbnail' | 'post' | 'cover'): ImageOptimizationOptions {
  switch (useCase) {
    case 'avatar':
      return {
        maxWidth: 200,
        maxHeight: 200,
        quality: 0.8,
        format: 'jpeg',
      };
    case 'thumbnail':
      return {
        maxWidth: 300,
        maxHeight: 300,
        quality: 0.7,
        format: 'jpeg',
      };
    case 'post':
      return {
        maxWidth: 1080,
        maxHeight: 1080,
        quality: 0.85,
        format: 'jpeg',
      };
    case 'cover':
      return {
        maxWidth: 1200,
        maxHeight: 600,
        quality: 0.85,
        format: 'jpeg',
      };
    default:
      return {
        maxWidth: 1080,
        maxHeight: 1080,
        quality: 0.8,
        format: 'jpeg',
      };
  }
}

/**
 * Prepare image for upload
 * Returns optimized image and optional thumbnail
 */
export async function prepareImageForUpload(
  uri: string,
  useCase: 'avatar' | 'thumbnail' | 'post' | 'cover' = 'post'
): Promise<{
  optimized: { uri: string; width: number; height: number };
  thumbnail?: { uri: string; width: number; height: number };
}> {
  const options = getImageSizeForUseCase(useCase);

  // Optimize main image
  const optimized = await optimizeImage(uri, options);

  // Generate thumbnail for posts and covers
  let thumbnail;
  if (useCase === 'post' || useCase === 'cover') {
    thumbnail = await generateThumbnail(uri, 200);
  }

  return { optimized, thumbnail };
}

/**
 * Get cached image or download
 */
export async function getCachedImage(imageUrl: string): Promise<string> {
  // Check cache first
  const cached = ImageCache.get(imageUrl);
  if (cached) {
    return cached;
  }

  // Return original URL (actual caching handled by expo-image)
  ImageCache.set(imageUrl, imageUrl);
  return imageUrl;
}

/**
 * Preload images for better performance
 */
export async function preloadImages(imageUrls: string[]): Promise<void> {
  // This would typically use Image.prefetch on React Native
  // For expo-image, images are automatically cached
  imageUrls.forEach((url) => {
    ImageCache.set(url, url);
  });
}

/**
 * Calculate image loading priority
 */
export function getImageLoadingPriority(
  isInViewport: boolean,
  imageType: 'avatar' | 'thumbnail' | 'post' | 'cover'
): 'high' | 'normal' | 'low' {
  if (!isInViewport) {
    return 'low';
  }

  if (imageType === 'avatar' || imageType === 'thumbnail') {
    return 'high';
  }

  return 'normal';
}

/**
 * Blurhash placeholder generator (for expo-image)
 */
export function getPlaceholderBlurhash(): string {
  // Default blurhash for a neutral gray placeholder
  return 'LKO2?U%2Tw=w]~RBVZRi};RPxuwH';
}
