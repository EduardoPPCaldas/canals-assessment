import { Test, TestingModule } from '@nestjs/testing';
import { OrdersService } from './orders.service';
import { GeocodingService } from '../geocoding/geocoding.service';
import { PrismaService } from '../prisma.service';
import { PaymentsService } from '../payments/payments.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { HttpException } from '@nestjs/common';
import { GeocodeResult } from '../geocoding/geocoding.service';

describe('OrdersService', () => {
  let service: OrdersService;
  let geocodingService: GeocodingService;
  let prismaService: PrismaService;

  const mockAddress = {
    street: '123 Main St',
    city: 'New York',
    state: 'NY',
    postalCode: '10001',
    country: 'USA',
  };

  const mockCreateOrderDto: CreateOrderDto = {
    customerId: '123e4567-e89b-12d3-a456-426614174000',
    address: mockAddress,
    items: [
      {
        productId: '123e4567-e89b-12d3-a456-426614174001',
        quantity: 5,
      },
    ],
    payment: {
      cardNumber: '4111111111111111',
      amount: 100,
      description: 'Test payment',
    },
  };

  const mockWarehouse = {
    id: '123e4567-e89b-12d3-a456-426614174999',
    name: 'Warehouse 1',
    address: '100 Warehouse St',
    latitude: 40.7128,
    longitude: -74.006,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockOrder = {
    id: '123e4567-e89b-12d3-a456-426614174888',
    customerId: mockCreateOrderDto.customerId,
    warehouseId: mockWarehouse.id,
    status: 'pending',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockGeocodeResult: GeocodeResult = {
    latitude: 40.7128,
    longitude: -74.006,
    displayName: 'New York, NY, USA',
  };

  const createMockGeocodingService = () => ({
    geocode: jest.fn().mockResolvedValue(mockGeocodeResult),
  });

  const createMockPrismaService = () => ({
    findNearestWarehouse: jest.fn(),
    order: {
      create: jest.fn(),
    },
    warehouseItem: {
      updateMany: jest.fn(),
    },
  });

  const createMockPaymentsService = () => ({
    pay: jest.fn().mockReturnValue(true),
  });

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrdersService,
        { provide: GeocodingService, useValue: createMockGeocodingService() },
        { provide: PrismaService, useValue: createMockPrismaService() },
        { provide: PaymentsService, useValue: createMockPaymentsService() },
      ],
    }).compile();

    service = module.get<OrdersService>(OrdersService);
    geocodingService = module.get<GeocodingService>(GeocodingService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create an order successfully', async () => {
      (prismaService.findNearestWarehouse as jest.Mock).mockResolvedValue(
        mockWarehouse,
      );
      (prismaService.order.create as jest.Mock).mockResolvedValue(mockOrder);
      (prismaService.warehouseItem.updateMany as jest.Mock).mockResolvedValue({
        count: 1,
      });

      const result = await service.create(mockCreateOrderDto);

      expect(geocodingService.geocode).toHaveBeenCalledWith(mockAddress);
      expect(prismaService.findNearestWarehouse).toHaveBeenCalledWith(
        mockCreateOrderDto.items,
        40.7128,
        -74.006,
      );
      expect(prismaService.order.create).toHaveBeenCalled();
      expect(prismaService.warehouseItem.updateMany).toHaveBeenCalled();
      expect(result).toEqual(mockOrder);
    });

    it('should throw HttpException when no warehouse found', async () => {
      (prismaService.findNearestWarehouse as jest.Mock).mockResolvedValue(null);

      await expect(service.create(mockCreateOrderDto)).rejects.toThrow(
        HttpException,
      );
    });

    it('should decrement warehouse inventory for each item', async () => {
      const orderWithMultipleItems: CreateOrderDto = {
        ...mockCreateOrderDto,
        items: [
          { productId: 'product-1', quantity: 2 },
          { productId: 'product-2', quantity: 3 },
        ],
      };

      (prismaService.findNearestWarehouse as jest.Mock).mockResolvedValue(
        mockWarehouse,
      );
      (prismaService.order.create as jest.Mock).mockResolvedValue(mockOrder);
      (prismaService.warehouseItem.updateMany as jest.Mock).mockResolvedValue({
        count: 1,
      });

      await service.create(orderWithMultipleItems);

      expect(prismaService.warehouseItem.updateMany).toHaveBeenCalledTimes(2);
      expect(prismaService.warehouseItem.updateMany).toHaveBeenCalledWith({
        where: {
          warehouseId: mockWarehouse.id,
          productId: 'product-1',
        },
        data: {
          quantity: { decrement: 2 },
        },
      });
    });
  });
});
