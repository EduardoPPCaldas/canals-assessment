import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { GeocodingService } from 'src/geocoding/geocoding.service';
import { PrismaService } from 'src/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrdersService {
  constructor(
    private geocoding: GeocodingService,
    private prisma: PrismaService,
  ) {}

  async create(dto: CreateOrderDto) {
    const addressInfo = await this.geocoding.geocode(dto.address);

    const warehouse = await this.prisma.findNearestWarehouse(
      dto.items,
      addressInfo.latitude,
      addressInfo.longitude,
    );

    if (!warehouse) {
      throw new HttpException(
        'No warehouse found with sufficient stock',
        HttpStatus.NOT_FOUND,
      );
    }

    const order = await this.prisma.order.create({
      data: {
        customerId: dto.customerId,
        warehouseId: warehouse.id,
        items: {
          create: dto.items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
        },
      },
    });

    for (const item of dto.items) {
      await this.prisma.warehouseItem.updateMany({
        where: {
          warehouseId: warehouse.id,
          productId: item.productId,
        },
        data: {
          quantity: { decrement: item.quantity },
        },
      });
    }

    return order;
  }
}
