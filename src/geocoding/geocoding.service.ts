import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { AddressDto } from '../orders/dto/address.dto';

export interface GeocodeResult {
  latitude: number;
  longitude: number;
  displayName: string;
}

interface NominatimResult {
  lat: string;
  lon: string;
  display_name: string;
}

@Injectable()
export class GeocodingService {
  private readonly baseUrl = 'https://nominatim.openstreetmap.org/search';

  async geocode(address: AddressDto): Promise<GeocodeResult> {
    const fullAddress = this.buildAddressString(address);

    if (!fullAddress || fullAddress.trim().length === 0) {
      throw new HttpException('Address is required', HttpStatus.BAD_REQUEST);
    }

    const params = new URLSearchParams({
      format: 'json',
      q: fullAddress,
      limit: '1',
    });

    const response = await fetch(`${this.baseUrl}?${params.toString()}`, {
      headers: {
        'User-Agent': 'canals-assessment/1.0',
        'Accept-Language': 'en',
      },
    });

    if (!response.ok) {
      throw new HttpException(
        'Failed to geocode address',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    const data = (await response.json()) as NominatimResult[];

    if (!data || data.length === 0) {
      throw new HttpException('Address not found', HttpStatus.NOT_FOUND);
    }

    const result = data[0];
    return {
      latitude: parseFloat(result.lat),
      longitude: parseFloat(result.lon),
      displayName: result.display_name,
    };
  }

  private buildAddressString(address: AddressDto): string {
    const parts: string[] = [];

    if (address.unit) {
      parts.push(address.unit);
    }
    if (address.street) {
      parts.push(address.street);
    }
    if (address.city) {
      parts.push(address.city);
    }
    if (address.state) {
      parts.push(address.state);
    }
    if (address.postalCode) {
      parts.push(address.postalCode);
    }
    if (address.country) {
      parts.push(address.country);
    }

    return parts.join(', ');
  }
}
