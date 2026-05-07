import type { Coordinate } from '../types/shortcut';

const GOOGLE_PLACES_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ?? '';
const AUTOCOMPLETE_URL = 'https://maps.googleapis.com/maps/api/place/autocomplete/json';
const DETAILS_URL = 'https://maps.googleapis.com/maps/api/place/details/json';

export type PlacePrediction = {
  id: string;
  description: string;
  mainText: string;
  secondaryText: string;
};

export type PlaceDetails = {
  placeId: string;
  name: string;
  address: string;
  coordinate: Coordinate;
};

type AutocompleteResponse = {
  predictions?: Array<{
    place_id: string;
    description: string;
    structured_formatting?: {
      main_text?: string;
      secondary_text?: string;
    };
  }>;
  status: string;
  error_message?: string;
};

type DetailsResponse = {
  result?: {
    place_id: string;
    name?: string;
    formatted_address?: string;
    geometry?: {
      location?: {
        lat: number;
        lng: number;
      };
    };
  };
  status: string;
  error_message?: string;
};

export function hasGooglePlacesKey() {
  return GOOGLE_PLACES_API_KEY.length > 0;
}

export async function searchPlaces(query: string): Promise<PlacePrediction[]> {
  const trimmedQuery = query.trim();

  if (!hasGooglePlacesKey() || trimmedQuery.length < 3) {
    return [];
  }

  const params = new URLSearchParams({
    input: trimmedQuery,
    key: GOOGLE_PLACES_API_KEY,
    components: 'country:np',
    location: '27.700769,85.300140',
    radius: '35000',
  });

  const response = await fetch(`${AUTOCOMPLETE_URL}?${params.toString()}`);
  const data = (await response.json()) as AutocompleteResponse;

  if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
    throw new Error(data.error_message ?? `Google Places autocomplete failed: ${data.status}`);
  }

  return (data.predictions ?? []).map((prediction) => ({
    id: prediction.place_id,
    description: prediction.description,
    mainText: prediction.structured_formatting?.main_text ?? prediction.description,
    secondaryText: prediction.structured_formatting?.secondary_text ?? '',
  }));
}

export async function getPlaceDetails(placeId: string): Promise<PlaceDetails | null> {
  if (!hasGooglePlacesKey()) {
    return null;
  }

  const params = new URLSearchParams({
    place_id: placeId,
    key: GOOGLE_PLACES_API_KEY,
    fields: 'place_id,name,formatted_address,geometry',
  });

  const response = await fetch(`${DETAILS_URL}?${params.toString()}`);
  const data = (await response.json()) as DetailsResponse;
  const location = data.result?.geometry?.location;

  if (data.status !== 'OK' || !data.result || !location) {
    throw new Error(data.error_message ?? `Google Places details failed: ${data.status}`);
  }

  return {
    placeId: data.result.place_id,
    name: data.result.name ?? data.result.formatted_address ?? 'Selected place',
    address: data.result.formatted_address ?? '',
    coordinate: {
      latitude: location.lat,
      longitude: location.lng,
    },
  };
}
