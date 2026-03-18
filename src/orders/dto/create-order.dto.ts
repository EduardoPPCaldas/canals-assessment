import { AddressDto } from './address.dto';
import {
  ArrayMinSize,
  IsInt,
  IsNotEmptyObject,
  IsUUID,
  Min,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ItemDto {
  @ApiProperty({ type: 'string', format: 'uuid', description: 'Product UUID' })
  readonly productId: string;

  @ApiProperty({ type: 'integer', minimum: 1 })
  @IsInt()
  @Min(1)
  readonly quantity: number;
}

export class PaymentDto {
  @ApiProperty()
  readonly cardNumber: string;

  @ApiProperty()
  readonly amount: number;

  @ApiProperty()
  readonly description: string;
}

export class CreateOrderDto {
  @ApiProperty({ type: 'string', format: 'uuid', description: 'Customer UUID' })
  @IsUUID()
  readonly customerId: string;

  @ApiProperty()
  @IsNotEmptyObject()
  readonly address: AddressDto;

  @ApiProperty({ type: [ItemDto] })
  @ArrayMinSize(1)
  readonly items: ItemDto[];

  @ApiProperty({ type: [PaymentDto] })
  readonly payment: PaymentDto;
}
