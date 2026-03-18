import { Body, Controller, Post } from '@nestjs/common';
import { WarehousesService } from './warehouses.service';
import { CreateWarehouseDto } from './dto/create-warehouse.dto';

@Controller('warehouses')
export class WarehousesController {
  constructor(private warehousesService: WarehousesService) {}

  @Post()
  async create(@Body() dto: CreateWarehouseDto) {
    await this.warehousesService.create(dto);
  }
}
