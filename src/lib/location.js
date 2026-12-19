/**
 * Requests browser geolocation and reverse-geocodes it into a full readable shipping address.
 */
export async function detectLiveAddress() {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    throw new Error('Geolocation is not supported by your browser.');
  }

  const position = await new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 12000,
      maximumAge: 0,
    });
  }).catch((err) => {
    if (err?.code === 1) {
      throw new Error('Location permission denied. Please allow location access.');
    }
    if (err?.code === 2) {
      throw new Error('Location unavailable. Please check GPS or network.');
    }
    if (err?.code === 3) {
      throw new Error('Location request timed out. Please try again.');
    }
    throw new Error('Unable to fetch your live location.');
  });

  const { latitude, longitude } = position.coords;

  const res = await fetch(
    `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
      latitude
    )}&lon=${encodeURIComponent(longitude)}&addressdetails=1`,
    {
      headers: {
        Accept: 'application/json',
      },
    }
  );

  if (!res.ok) {
    throw new Error('Failed to look up address from your coordinates.');
  }

  const data = await res.json();
  const addr = data?.address || {};

  const parts = [
    [addr.house_number, addr.building].filter(Boolean).join(' '),
    addr.road || addr.street || addr.pedestrian,
    addr.neighbourhood || addr.suburb || addr.residential,
    addr.city || addr.town || addr.village || addr.county,
    addr.state,
    addr.postcode,
    addr.country,
  ]
    .map((part) => (part ? String(part).trim() : ''))
    .filter(Boolean);

  // Deduplicate adjacent identical parts
  const uniqueParts = parts.filter(
    (part, idx) => idx === 0 || part.toLowerCase() !== parts[idx - 1].toLowerCase()
  );

  if (uniqueParts.length > 0) {
    return uniqueParts.join(', ');
  }

  if (data?.display_name) {
    return data.display_name;
  }

  return `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
}
