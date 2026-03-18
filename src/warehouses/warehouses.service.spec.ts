import { Test, TestingModule } from '@nestjs/testing';
import { WarehousesService } from './warehouses.service';
import { GeocodingService } from '../geocoding/geocoding.service';
import { PrismaService } from '../prisma.service';
import { GeocodeResult } from '../geocoding/geocoding.service';

describe('WarehousesService', () => {
  let service: WarehousesService;
  let geocodingService: GeocodingService;
  let prismaService: PrismaService;

  const mockGeocodeResult: GeocodeResult = {
    latitude: 40.7128,
    longitude: -74.006,
    displayName: 'New York, NY, USA',
  };

  const createMockGeocodingService = () => ({
    geocode: jest.fn().mockResolvedValue(mockGeocodeResult),
  });

  const createMockPrismaService = () => ({
    warehouse: {
      create: jest.fn(),
    },
  });

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WarehousesService,
        { provide: GeocodingService, useValue: createMockGeocodingService() },
        { provide: PrismaService, useValue: createMockPrismaService() },
      ],
    }).compile();

    service = module.get<WarehousesService>(WarehousesService);
    geocodingService = module.get<GeocodingService>(GeocodingService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a warehouse with geocoded address', async () => {
      const mockDto = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        name: 'Test Warehouse',
        address: {
          street: '123 Main St',
          city: 'New York',
          state: 'NY',
          postalCode: '10001',
          country: 'USA',
        },
        items: [{ productId: 'product-1', quantity: 10 }],
      };

      (prismaService.warehouse.create as jest.Mock).mockResolvedValue({
        id: 'warehouse-id',
      });

      await service.create(mockDto);

      expect(geocodingService.geocode).toHaveBeenCalledWith(mockDto.address);
      expect(prismaService.warehouse.create).toHaveBeenCalledWith({
        data: {
          name: mockDto.name,
          address: mockDto.address.street,
          latitude: 40.7128,
          longitude: -74.006,
          items: {
            create: mockDto.items,
          },
        },
      });
    });
  });
});
