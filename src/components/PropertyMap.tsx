import React, { useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import { Box, MapPin } from 'lucide-react';
import type { Language, Property } from '../types';
import { formatAed, formatCompactAed, translations } from '../i18n';

declare const __GOOGLE_MAPS_API_KEY__: string;

const GOOGLE_MAPS_API_KEY =
  import.meta.env.VITE_GOOGLE_MAPS_API_KEY ||
  (typeof __GOOGLE_MAPS_API_KEY__ !== 'undefined' ? __GOOGLE_MAPS_API_KEY__ : '');

interface PropertyMarkerItemProps {
  property: Property;
  lang: Language;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onClose: () => void;
  onOpenProperty?: (property: Property, initialTab?: '3d' | 'overview' | 'map' | 'mortgage') => void;
}

const PropertyMarkerItem: React.FC<PropertyMarkerItemProps> = ({
  property,
  lang,
  isSelected,
  onSelect,
  onClose,
  onOpenProperty,
}) => {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const t = translations[lang].inventories;
  const title = lang === 'ar' ? property.titleAr : property.titleEn;
  const community = lang === 'ar' ? property.communityAr : property.communityEn;

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: property.lat, lng: property.lng }}
        onClick={() => onSelect(property.id)}
        title={title}
      >
        <div
          className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono-num font-semibold shadow-md transition-transform cursor-pointer whitespace-nowrap ${
            isSelected
              ? 'bg-[#0F1115] text-[#C5A059] border-[#C5A059] scale-110'
              : 'bg-[#FFFFFF] text-[#141413] border-[#C5A059]/80 hover:bg-[#0F1115] hover:text-[#C5A059]'
          }`}
        >
          {formatCompactAed(property.priceAed, lang)}
        </div>
      </AdvancedMarker>

      {isSelected && marker && (
        <InfoWindow anchor={marker} maxWidth={270} onCloseClick={onClose}>
          <div className="p-1 text-[#141413]" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
            {property.imageUrl && (
              <img
                src={property.imageUrl}
                alt={title}
                referrerPolicy="no-referrer"
                className="w-full h-28 object-cover rounded-md mb-2"
              />
            )}
            <p className="text-[11px] text-[#7A6A4F] font-medium">
              {community} · {property.emirate}
            </p>
            <h4 className="font-display font-semibold text-base leading-snug text-[#141413] mt-0.5">
              {title}
            </h4>
            <p className="text-sm font-mono-num font-semibold text-[#8C6823] mt-1">
              {formatAed(property.priceAed, lang)}
              {property.listingType === 'rent' ? ` ${t.perYear}` : ''}
            </p>
            <p className="text-xs text-[#5A564F] mt-1">
              {property.bedrooms} {t.beds} · {property.bathrooms} {t.baths} ·{' '}
              {property.areaSqft.toLocaleString()} {t.sqft}
            </p>
            {onOpenProperty && (
              <div className="flex items-center gap-2 mt-2.5 pt-2 border-t border-[#EAE4DA]">
                <button
                  type="button"
                  onClick={() => onOpenProperty(property, '3d')}
                  className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-md bg-[#0F1115] text-[#C5A059] text-xs font-medium hover:bg-[#1E222B] cursor-pointer whitespace-nowrap"
                >
                  <Box className="w-3.5 h-3.5" />
                  {t.launch3d}
                </button>
                <button
                  type="button"
                  onClick={() => onOpenProperty(property, 'overview')}
                  className="px-2.5 py-1.5 rounded-md border border-[#D8D0C3] text-xs font-medium text-[#141413] hover:bg-[#F5F1EA] cursor-pointer whitespace-nowrap"
                >
                  {t.viewDetails}
                </button>
              </div>
            )}
          </div>
        </InfoWindow>
      )}
    </>
  );
};

interface PropertyMapProps {
  properties: Property[];
  lang: Language;
  focusedProperty?: Property;
  heightClass?: string;
  onOpenProperty?: (property: Property, initialTab?: '3d' | 'overview' | 'map' | 'mortgage') => void;
}

export const PropertyMap: React.FC<PropertyMapProps> = ({
  properties,
  lang,
  focusedProperty,
  heightClass = 'h-[520px]',
  onOpenProperty,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(focusedProperty?.id ?? null);

  const center = focusedProperty
    ? { lat: focusedProperty.lat, lng: focusedProperty.lng }
    : properties.length > 0
      ? { lat: properties[0].lat, lng: properties[0].lng }
      : { lat: 25.145, lng: 55.185 }; // Dubai coastline default

  const defaultZoom = focusedProperty ? 14 : 9.5;

  if (!GOOGLE_MAPS_API_KEY) {
    return (
      <div
        className={`w-full ${heightClass} rounded-xl border border-[#E2DBD0] bg-[#F2EDE4] flex flex-col items-center justify-center p-6 text-center`}
      >
        <MapPin className="w-8 h-8 text-[#8C6823] mb-3" />
        <p className="font-display text-xl font-semibold text-[#141413]">
          {lang === 'ar' ? 'الخريطة التفاعلية للإمارات' : 'Interactive UAE Property Map'}
        </p>
        <p className="text-sm text-[#5C574E] max-w-md mt-1">
          {lang === 'ar'
            ? 'يرجى التأكد من تفعيل مفتاح Google Maps API لعرض الخرائط التفاعلية ومواقع العقارات.'
            : 'Ensure your Google Maps Platform API key is active in environment secrets to load interactive Emirates map tiles.'}
        </p>
      </div>
    );
  }

  return (
    <div className={`w-full ${heightClass} rounded-xl overflow-hidden border border-[#E2DBD0] bg-[#EFEAE0]`}>
      <APIProvider
        apiKey={GOOGLE_MAPS_API_KEY}
        libraries={['marker']}
        language={lang === 'ar' ? 'ar' : 'en'}
        region="AE"
      >
        <GoogleMap
          mapId="DEMO_MAP_ID"
          defaultCenter={center}
          defaultZoom={defaultZoom}
          gestureHandling="greedy"
          disableDefaultUI={false}
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          style={{ width: '100%', height: '100%' }}
        >
          {properties.map((prop) => (
            <PropertyMarkerItem
              key={prop.id}
              property={prop}
              lang={lang}
              isSelected={selectedId === prop.id}
              onSelect={(id) => setSelectedId(id)}
              onClose={() => setSelectedId(null)}
              onOpenProperty={onOpenProperty}
            />
          ))}
        </GoogleMap>
      </APIProvider>
    </div>
  );
};
