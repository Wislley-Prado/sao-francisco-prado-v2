import React from 'react';
import {
  Compass,
  Fish,
  Home,
  MapPin,
  Shield,
  Star,
  Users,
  Utensils,
} from 'lucide-react';
import { useSiteSettings } from '@/hooks/useOptimizedData';
import {
  PackageFeatureIconKey,
  parsePackageFeaturesConfig,
} from '@/lib/packageFeaturesSettings';

const ICON_MAP: Record<PackageFeatureIconKey, React.ComponentType<{ className?: string }>> = {
  fish: Fish,
  users: Users,
  'map-pin': MapPin,
  star: Star,
  shield: Shield,
  utensils: Utensils,
  home: Home,
  compass: Compass,
};

const BG_COLORS = [
  'bg-rio-blue',
  'bg-water-green',
  'bg-sunset-orange',
  'bg-gray-600',
];

const PackageFeatures = () => {
  const { data: siteSettings, isLoading } = useSiteSettings(false);

  if (isLoading && !siteSettings) {
    return null;
  }

  const config = parsePackageFeaturesConfig(siteSettings?.reserva_button_text);

  if (!config.enabled || config.items.length === 0) {
    return null;
  }

  const gridColsClass =
    config.items.length === 1
      ? 'grid-cols-1 max-w-xs mx-auto'
      : config.items.length === 2
        ? 'grid-cols-1 sm:grid-cols-2 max-w-2xl mx-auto'
        : config.items.length === 3
          ? 'grid-cols-1 sm:grid-cols-3 max-w-4xl mx-auto'
          : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-4';

  return (
    <div className="mt-16 text-center">
      <div className="bg-white rounded-xl p-8 shadow-lg">
        <h3 className="text-2xl font-bold text-gray-900 mb-6">
          {config.heading}
        </h3>
        <div className={`grid ${gridColsClass} gap-6`}>
          {config.items.map((item, index) => {
            const Icon = ICON_MAP[item.icon] || Fish;
            const bgClass = BG_COLORS[index % BG_COLORS.length];
            return (
              <div key={item.id} className="text-center">
                <div
                  className={`${bgClass} rounded-full p-3 w-16 h-16 mx-auto mb-3 flex items-center justify-center`}
                >
                  <Icon className="h-8 w-8 text-white" />
                </div>
                <p className="font-medium text-gray-900">{item.title}</p>
                {item.description && (
                  <p className="text-sm text-gray-600">{item.description}</p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default PackageFeatures;
