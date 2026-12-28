import type { VenueRecord } from "@/types/wedding";

export function formatVenueFullAddress(venue: VenueRecord): string {
  return [
    venue.addressLine,
    venue.city,
    venue.state,
    venue.postalCode,
    venue.country,
  ]
    .filter((part): part is string => Boolean(part && part.trim()))
    .join(", ");
}

/**
 * Generates an official Google Maps Directions URL that works without any API key.
 * Includes destination_place_id when saved on the venue record.
 */
export function buildGoogleMapsDirectionsUrl(venue: VenueRecord): string {
  if (venue.googleMapsUrl && venue.googleMapsUrl.startsWith("https://")) {
    return venue.googleMapsUrl;
  }

  const destinationQuery = `${venue.name}, ${formatVenueFullAddress(venue)}`;
  const params = new URLSearchParams({
    api: "1",
    destination: destinationQuery,
  });

  if (venue.googlePlaceId) {
    params.set("destination_place_id", venue.googlePlaceId);
  }

  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

/**
 * Returns an optional Google Maps Embed API iframe src when an HTTP-referrer
 * restricted NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY is configured and embedEnabled is true.
 */
export function buildGoogleMapsEmbedUrl(venue: VenueRecord): string | null {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY?.trim();
  if (!apiKey || !venue.embedEnabled) return null;

  const params = new URLSearchParams({ key: apiKey });
  if (venue.googlePlaceId) {
    params.set("q", `place_id:${venue.googlePlaceId}`);
  } else if (venue.latitude != null && venue.longitude != null) {
    params.set("q", `${venue.latitude},${venue.longitude}`);
  } else {
    params.set("q", `${venue.name}, ${formatVenueFullAddress(venue)}`);
  }

  return `https://www.google.com/maps/embed/v1/place?${params.toString()}`;
}
