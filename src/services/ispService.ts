// NetVelocity - ISP / Geolocation Service

import type { ISPInfo } from '@/types';
import { IP_API_URL, IP_API_FALLBACK } from '@/constants';

interface IpapiResponse {
  ip: string;
  org: string;
  asn: string;
  country_name: string;
  region: string;
  city: string;
  country_code: string;
  latitude: number;
  longitude: number;
  timezone: string;
  error?: boolean;
}

interface IpApiResponse {
  status: string;
  country: string;
  regionName: string;
  city: string;
  isp: string;
  org: string;
  as: string;
  query: string;
}

/**
 * Fetch ISP and location info from ipapi.co with a fallback to ip-api.com
 */
export async function fetchISPInfo(): Promise<ISPInfo> {
  try {
    const res = await fetch(IP_API_URL, {
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) throw new Error('ipapi.co failed');

    const data: IpapiResponse = await res.json();

    if (data.error) throw new Error('ipapi.co returned error');

    // Parse org field: "AS12345 Provider Name" → split ASN and name
    const orgParts = data.org?.split(' ') ?? [];
    const asn = orgParts[0] ?? data.asn ?? 'Unknown';
    const isp = orgParts.slice(1).join(' ') || data.org || 'Unknown';

    return {
      ip: data.ip,
      isp,
      org: data.org ?? '',
      asn,
      country: data.country_name,
      region: data.region,
      city: data.city,
      countryCode: data.country_code,
      lat: data.latitude,
      lon: data.longitude,
      timezone: data.timezone,
    };
  } catch {
    // Fallback to ip-api.com
    try {
      const res = await fetch(IP_API_FALLBACK, {
        signal: AbortSignal.timeout(8000),
      });

      if (!res.ok) throw new Error('ip-api.com failed');

      const data: IpApiResponse = await res.json();

      if (data.status !== 'success') throw new Error('ip-api.com error');

      const asParts = data.as?.split(' ') ?? [];
      const asn = asParts[0] ?? 'Unknown';

      return {
        ip: data.query,
        isp: data.isp || data.org || 'Unknown',
        org: data.org ?? '',
        asn,
        country: data.country,
        region: data.regionName,
        city: data.city,
        countryCode: '',
      };
    } catch {
      return {
        ip: 'Unavailable',
        isp: 'Unknown',
        org: '',
        asn: 'Unknown',
        country: 'Unknown',
        region: '',
        city: '',
        countryCode: '',
      };
    }
  }
}
