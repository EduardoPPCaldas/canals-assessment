import { ApiProperty } from '@nestjs/swagger';
import { AddressDto } from 'src/orders/dto/address.dto';
import { ItemDto } from 'src/orders/dto/create-order.dto';

export class CreateWarehouseDto {
  @ApiProperty()
  readonly name: string;

  @ApiProperty()
  readonly address: AddressDto;

  @ApiProperty({ type: [ItemDto] })
  readonly items: ItemDto[];
}
