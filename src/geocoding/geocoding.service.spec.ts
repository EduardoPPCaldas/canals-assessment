import { Test, TestingModule } from '@nestjs/testing';
import { GeocodingService } from './geocoding.service';
import { AddressDto } from '../orders/dto/address.dto';
import { HttpException } from '@nestjs/common';

describe('GeocodingService', () => {
  let service: GeocodingService;

  const mockAddress: AddressDto = {
    street: '123 Main St',
    city: 'New York',
    state: 'NY',
    postalCode: '10001',
    country: 'USA',
  };

  const mockGeocodeResponse = [
    {
      lat: '40.7128',
      lon: '-74.0060',
      display_name: 'New York, NY, USA',
    },
  ];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [GeocodingService],
    }).compile();

    service = module.get<GeocodingService>(GeocodingService);
  });

  afterEach(() => {
    jest.resetModules();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('geocode', () => {
    it('should return coordinates for a valid address', async () => {
      const mockResponse = {
        ok: true,
        json: jest.fn().mockResolvedValue(mockGeocodeResponse),
      } as unknown as Response;

      jest.spyOn(global, 'fetch').mockResolvedValue(mockResponse);

      const result = await service.geocode(mockAddress);

      expect(result.latitude).toBe(40.7128);
      expect(result.longitude).toBe(-74.006);
      expect(result.displayName).toBe('New York, NY, USA');

      jest.spyOn(global, 'fetch').mockRestore();
    });

    it('should throw HttpException for empty address', async () => {
      const emptyAddress = {
        street: '',
        city: '',
        state: '',
        postalCode: '',
        country: '',
      } as AddressDto;

      await expect(service.geocode(emptyAddress)).rejects.toThrow(
        HttpException,
      );
    });

    it('should throw HttpException when no results found', async () => {
      const mockResponse = {
        ok: true,
        json: jest.fn().mockResolvedValue([]),
      } as unknown as Response;

      jest.spyOn(global, 'fetch').mockResolvedValue(mockResponse);

      await expect(service.geocode(mockAddress)).rejects.toThrow(
        new HttpException('Address not found', 404),
      );

      jest.spyOn(global, 'fetch').mockRestore();
    });

    it('should throw HttpException when API fails', async () => {
      const mockResponse = {
        ok: false,
      } as unknown as Response;

      jest.spyOn(global, 'fetch').mockResolvedValue(mockResponse);

      await expect(service.geocode(mockAddress)).rejects.toThrow(
        new HttpException('Failed to geocode address', 503),
      );

      jest.spyOn(global, 'fetch').mockRestore();
    });

    it('should include unit in address string when provided', async () => {
      const addressWithUnit: AddressDto = {
        ...mockAddress,
        unit: 'Apt 1',
      };

      const mockResponse = {
        ok: true,
        json: jest.fn().mockResolvedValue(mockGeocodeResponse),
      } as unknown as Response;

      const fetchSpy = jest
        .spyOn(global, 'fetch')
        .mockResolvedValue(mockResponse);

      await service.geocode(addressWithUnit);

      expect(fetchSpy).toHaveBeenCalledWith(
        expect.stringContaining('Apt+1'),
        expect.any(Object),
      );

      fetchSpy.mockRestore();
    });
  });
});
