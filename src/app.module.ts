import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { OrdersController } from './orders/orders.controller';
import { OrdersService } from './orders/orders.service';
import { WarehousesController } from './warehouses/warehouses.controller';
import { WarehousesService } from './warehouses/warehouses.service';
import { GeocodingService } from './geocoding/geocoding.service';
import { PrismaService } from './prisma.service';
import { PaymentsService } from './payments/payments.service';

@Module({
  imports: [ConfigModule.forRoot()],
  controllers: [AppController, OrdersController, WarehousesController],
  providers: [
    AppService,
    OrdersService,
    WarehousesService,
    GeocodingService,
    PrismaService,
    PaymentsService,
  ],
})
export class AppModule {}
