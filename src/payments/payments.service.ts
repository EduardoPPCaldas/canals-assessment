import { Injectable } from '@nestjs/common';
import { PaymentDto } from 'src/orders/dto/create-order.dto';

@Injectable()
export class PaymentsService {
  pay(dto: PaymentDto): boolean {
    console.log(`Payment created: ${dto.amount}`);
    return true;
  }
}
