import { Injectable } from '@nestjs/common';
import { PrismaClient, Warehouse } from '.prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { ItemDto } from './orders/dto/create-order.dto';

@Injectable()
export class PrismaService extends PrismaClient {
  constructor() {
    const url = process.env.DATABASE_URL;
    if (!url) {
      throw new Error('Database url cannot be empty');
    }
    const adapter = new PrismaPg({ connectionString: url });
    super({ adapter });
  }

  async findNearestWarehouse(
    items: ItemDto[],
    latitude: number,
    longitude: number,
  ): Promise<Warehouse | null> {
    const itemsJson = JSON.stringify(items);

    const warehouses = await this.$queryRaw<Warehouse[]>`
      SELECT w.* FROM "Warehouse" w
      WHERE NOT EXISTS (
        SELECT 1 FROM jsonb_array_elements(${itemsJson}::jsonb) as required
        WHERE NOT EXISTS (
          SELECT 1 FROM "WarehouseItem" wi 
          WHERE wi."warehouseId" = w.id 
          AND wi."productId" = (required->>'productId')::text
          AND wi.quantity >= (required->>'quantity')::int
        )
      )
      ORDER BY ST_Distance(
        ST_SetSRID(ST_MakePoint(w.longitude, w.latitude), 4326)::geography,
        ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)::geography
      )
      LIMIT 1
    `;

    return warehouses[0] || null;
  }
}
