import React from 'react';
import Image from 'next/image';

// Types
interface ShopOffer {
  retailer_name: string;
  price_bdt: number;
  product_url: string;
  availability: string;
}

interface Product {
  id: string;
  slug?: string;
  product_title?: string;
  title?: string;
  name?: string;
  brand?: string;
  image_url?: string | null;
  
  // Display
  display?: string | null;
  display_type?: string | null;
  refresh_rate?: string | null;
  resolution?: string | null;
  brightness?: string | null;
  screen_protection?: string | null;
  
  // Processor & Memory
  processor?: string | null;
  chipset?: string | null;
  cpu?: string | null;
  gpu?: string | null;
  ram?: string | null;
  ram_type?: string | null;
  ram_gb?: number;
  storage?: string | null;
  storage_type?: string | null;
  storage_options?: string[];
  
  // Camera
  camera?: string | null;
  rear_camera?: string | null;
  rear_camera_setup?: string | null;
  rear_camera_video?: string | null;
  front_camera?: string | null;
  front_camera_setup?: string | null;
  
  // Battery
  battery?: string | null;
  battery_mah?: string | number | null;
  quick_charging?: string | null;
  wireless_charging?: string | null;
  
  // Connectivity
  os?: string | null;
  connectivity?: string | null;
  bluetooth?: string | null;
  nfc?: string | null;
  wlan?: string | null;
  usb_type?: string | null;
  
  // Physical
  dimensions?: string | null;
  weight?: string | null;
  build?: string | null;
  waterproof?: string | null;
  ip_rating?: string | null;
  colors?: string | null;
  
  // Sensors & Features
  release_year?: string | number | null;
  fingerprint_sensor?: string | null;
  fingerprint_position?: string | null;
  sensors?: string | null;
  audio_jack?: string | null;
  
  // Price & Offers
  lowest_price_bdt?: number;
  launch_price_bdt?: number;
  price?: number;
  price_bdt?: number;
  offers?: ShopOffer[];
  found?: boolean;
}

interface CompareTableProps {
  product1: Product;
  product2: Product;
}

const CompareTable: React.FC<CompareTableProps> = ({ product1, product2 }) => {
  // Helper function to safely display any value
  const getSpec = (value: any): string => {
    // Null/undefined check
    if (value === null || value === undefined) return "-";
    
    // Number to string
    if (typeof value === "number") {
      return String(value);
    }
    
    // String handling
    if (typeof value === "string") {
      const trimmed = value.trim();
      if (trimmed === "" || trimmed.toLowerCase() === "n/a" || trimmed.toLowerCase() === "na") {
        return "-";
      }
      return trimmed;
    }
    
    // Boolean
    if (typeof value === "boolean") {
      return value ? "Yes" : "No";
    }
    
    // Array
    if (Array.isArray(value)) {
      if (value.length === 0) return "-";
      if (value.length === 1) return String(value[0]);
      return `${value.length} items`;
    }
    
    // Object
    if (typeof value === "object") {
      try {
        return JSON.stringify(value);
      } catch {
        return "-";
      }
    }
    
    return "-";
  };

  // Get product name for display
  const getProductName = (product: Product): string => {
    return product.product_title || product.title || product.name || product.brand || product.id || "Unknown";
  };

  // Render row with two product values
  const renderRow = (label: string, key1: keyof Product, key2: keyof Product) => {
    const value1 = getSpec(product1[key1]);
    const value2 = getSpec(product2[key2]);
    
    return (
      <tr className="border-b border-gray-200 hover:bg-gray-50 transition-colors">
        <td className="py-3 px-4 font-medium text-gray-700 bg-gray-50 w-48 sticky left-0">
          {label}
        </td>
        <td className="py-3 px-4 text-gray-800">
          {value1}
        </td>
        <td className="py-3 px-4 text-gray-800">
          {value2}
        </td>
      </tr>
    );
  };

  // Render section header
  const renderSectionHeader = (title: string) => (
    <tr className="bg-teal-50 border-t-2 border-b-2 border-teal-200">
      <td className="py-2 px-4 font-semibold text-teal-800" colSpan={3}>
        {title}
      </td>
    </tr>
  );

  return (
    <div className="overflow-x-auto shadow-lg rounded-lg border border-gray-200">

      <table className="w-full border-collapse bg-white min-w-[800px]">
        {/* Header */}
        <thead >
          <tr>
            <th className="py-4 px-4 text-left font-semibold w-48 sticky left-0">
              {/* Specifications */}
            </th>
            <th className="py-4 px-4 text-left font-semibold">
              <div className="flex items-center gap-3 ">
                {product1.image_url && (
                  <Image 
                    src={product1.image_url} 
                    alt={getProductName(product1)}
                    width={300}
                    height={300}
                    className="rounded-lg object-contain bg-white p-1"
                    unoptimized
                  />
                )}
               
              </div>
            </th>
            <th className="py-4 px-4 text-left font-semibold">
              <div className="flex items-center gap-3">
                {product2.image_url && (
                  <Image 
                    src={product2.image_url} 
                    alt={getProductName(product2)}
                    width={300}
                    height={300}
                    className="rounded-lg object-contain bg-white p-1"
                    unoptimized
                  />
                )}
              
              </div>
            </th>
          </tr>


          <tr className="bg-gradient-to-r from-teal-600 to-teal-700 text-white">
            <th className="py-4 px-4 text-left font-semibold w-48 sticky left-0 bg-gradient-to-r from-teal-600 to-teal-700">
              Specifications
            </th>
            <th className="py-4 px-4 text-left font-semibold">
              <div className="flex items-center gap-3">
                
                <span className="text-lg">{getProductName(product1)}</span>
              </div>
            </th>
            <th className="py-4 px-4 text-left font-semibold">
              <div className="flex items-center gap-3">
               
                <span className="text-lg">{getProductName(product2)}</span>
              </div>
            </th>
          </tr>
        </thead>
        
        <tbody>
          {/* Basic Info */}
          {renderSectionHeader("Basic Information")}
          {renderRow("Brand", "brand", "brand")}
          {renderRow("Model", "product_title", "product_title")}
          {renderRow("Release Year", "release_year", "release_year")}
          {renderRow("Found", "found", "found")}
          
          {/* Display */}
          {renderSectionHeader("Display")}
          {renderRow("Display Type", "display_type", "display_type")}
          {renderRow("Display Size", "display", "display")}
          {renderRow("Resolution", "resolution", "resolution")}
          {renderRow("Refresh Rate", "refresh_rate", "refresh_rate")}
          {renderRow("Brightness", "brightness", "brightness")}
          {renderRow("Screen Protection", "screen_protection", "screen_protection")}
          
          {/* Processor & Memory */}
          {renderSectionHeader("Processor & Memory")}
          {renderRow("Processor", "processor", "processor")}
          {renderRow("Chipset", "chipset", "chipset")}
          {renderRow("CPU", "cpu", "cpu")}
          {renderRow("GPU", "gpu", "gpu")}
          {renderRow("RAM", "ram", "ram")}
          {renderRow("RAM Type", "ram_type", "ram_type")}
          {renderRow("Storage", "storage", "storage")}
          {renderRow("Storage Type", "storage_type", "storage_type")}
          
          {/* Camera */}
          {renderSectionHeader("Camera")}
          {renderRow("Camera", "camera", "camera")}
          {renderRow("Rear Camera", "rear_camera", "rear_camera")}
          {renderRow("Rear Camera Setup", "rear_camera_setup", "rear_camera_setup")}
          {renderRow("Rear Video", "rear_camera_video", "rear_camera_video")}
          {renderRow("Front Camera", "front_camera", "front_camera")}
          {renderRow("Front Camera Setup", "front_camera_setup", "front_camera_setup")}
          
          {/* Battery */}
          {renderSectionHeader("Battery")}
          {renderRow("Battery", "battery", "battery")}
          {renderRow("Battery Capacity", "battery_mah", "battery_mah")}
          {renderRow("Quick Charging", "quick_charging", "quick_charging")}
          {renderRow("Wireless Charging", "wireless_charging", "wireless_charging")}
          
          {/* Software & Connectivity */}
          {renderSectionHeader("Software & Connectivity")}
          {renderRow("Operating System", "os", "os")}
          {renderRow("Connectivity", "connectivity", "connectivity")}
          {renderRow("Bluetooth", "bluetooth", "bluetooth")}
          {renderRow("NFC", "nfc", "nfc")}
          {renderRow("Wi-Fi", "wlan", "wlan")}
          {renderRow("USB Type", "usb_type", "usb_type")}
          
          {/* Physical */}
          {renderSectionHeader("Physical Specifications")}
          {renderRow("Dimensions", "dimensions", "dimensions")}
          {renderRow("Weight", "weight", "weight")}
          {renderRow("Build", "build", "build")}
          {renderRow("Waterproof", "waterproof", "waterproof")}
          {renderRow("IP Rating", "ip_rating", "ip_rating")}
          {renderRow("Colors", "colors", "colors")}
          
          {/* Sensors & Features */}
          {renderSectionHeader("Sensors & Features")}
          {renderRow("Fingerprint Sensor", "fingerprint_sensor", "fingerprint_sensor")}
          {renderRow("Fingerprint Position", "fingerprint_position", "fingerprint_position")}
          {renderRow("Sensors", "sensors", "sensors")}
          {renderRow("Audio Jack", "audio_jack", "audio_jack")}
        </tbody>
      </table>
    </div>
  );
};

export default CompareTable;