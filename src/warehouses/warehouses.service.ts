import { Injectable } from '@nestjs/common';
import { GeocodingService } from 'src/geocoding/geocoding.service';
import { CreateWarehouseDto } from './dto/create-warehouse.dto';
import { PrismaService } from 'src/prisma.service';

@Injectable()
export class WarehousesService {
  constructor(
    private geocodingService: GeocodingService,
    private prisma: PrismaService,
  ) {}

  async create(dto: CreateWarehouseDto): Promise<void> {
    const addressInfo = await this.geocodingService.geocode(dto.address);

    await this.prisma.warehouse.create({
      data: {
        name: dto.name,
        address: dto.address.street,
        latitude: addressInfo.latitude,
        longitude: addressInfo.longitude,
        items: {
          create: dto.items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
        },
      },
    });
  }
}
