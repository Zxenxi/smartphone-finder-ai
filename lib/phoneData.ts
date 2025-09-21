// lib/phoneData.ts

import rawData from '@/data/smartphones.json';

// --- TYPE DEFINITIONS ---
interface RawDevice {
  model_name: string;
  imageUrl: string;
  specifications: any;
}

interface RawBrand {
  brand_name: string;
  devices: RawDevice[];
}

export interface CleanedDevice {
  brand_name: string;
  model_name: string;
  imageUrl: string;
  price_usd: number | null;
  release_year: number | null;
  battery_mah: number | null;
  main_camera_mp: number | null;
  camera_count: number | null;
  performance_tier: string;
  display_quality: string;
  size_category: string;
  raw_specs: any;
}

// --- MAIN CLEANING FUNCTION ---
function flattenAndCleanData(rawData: RawBrand[]): CleanedDevice[] {
  const cleanDevices: CleanedDevice[] = [];

  rawData.forEach(brand => {
    brand.devices.forEach(device => {
      const specs = device.specifications;
      
      const getNumber = (str: string | undefined): number | null => {
        if (!str) return null;
        const match = str.match(/(\d[\d,.]*)/);
        return match ? parseFloat(match[1].replace(/,/g, '')) : null;
      };

      const getPriceUSD = (priceStr: string | undefined): number | null => {
          if (!priceStr) return null;
          const priceNum = getNumber(priceStr);
          if (!priceNum) return null;
          if (priceStr.includes('₹')) return Math.round(priceNum / 83); // Simple INR to USD
          if (priceStr.includes('EUR')) return Math.round(priceNum * 1.1); // Simple EUR to USD
          return priceNum;
      };

      const getCameraCount = (cameraSpec: any): number | null => {
        if (!cameraSpec) return 1;
        if (cameraSpec.Triple) return 3;
        if (cameraSpec.Dual) return 2;
        if (cameraSpec.Single) return 1;
        if (cameraSpec.Quad) return 4;
        return 1;
      };

      const getPerformanceTier = (chipset: string | undefined): string => {
        if (!chipset) return 'budget';
        const lowerChipset = chipset.toLowerCase();
        if (lowerChipset.includes('snapdragon 8') || lowerChipset.includes('dimensity 9') || lowerChipset.includes('bionic') || lowerChipset.includes('google tensor')) {
          return 'flagship';
        }
        if (lowerChipset.includes('snapdragon 7') || lowerChipset.includes('dimensity 7') || lowerChipset.includes('dimensity 8') || lowerChipset.includes('snapdragon 6')) {
          return 'mid-range';
        }
        return 'budget';
      };

      const getDisplayQuality = (display: any): string => {
        if (!display?.Type) return 'standard';
        const lowerType = display.Type.toLowerCase();
        if (lowerType.includes('amoled') || lowerType.includes('oled')) {
          return (getNumber(display.Type) ?? 60) >= 120 ? 'premium' : 'good';
        }
        return 'standard';
      };

      const getSizeCategory = (sizeStr: string | undefined): string => {
        const sizeInches = getNumber(sizeStr);
        if (!sizeInches) return 'medium';
        if (sizeInches < 6.2) return 'compact';
        if (sizeInches > 6.7) return 'large';
        return 'medium';
      };

      cleanDevices.push({
        brand_name: brand.brand_name,
        model_name: device.model_name,
        imageUrl: device.imageUrl,
        price_usd: getPriceUSD(specs.Misc?.Price),
        release_year: getNumber(specs.Launch?.Announced),
        battery_mah: getNumber(specs.Battery?.Type),
        main_camera_mp: getNumber(specs["Main Camera"]?.Triple || specs["Main Camera"]?.Single),
        camera_count: getCameraCount(specs["Main Camera"]),
        performance_tier: getPerformanceTier(specs.Platform?.Chipset),
        display_quality: getDisplayQuality(specs.Display),
        size_category: getSizeCategory(specs.Display?.Size),
        raw_specs: specs 
      });
    });
  });

  return cleanDevices;
}

export const cleanPhoneData = flattenAndCleanData(rawData as RawBrand[]);