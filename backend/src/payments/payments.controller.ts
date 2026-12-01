import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';
import { CreateBuyPaymentDto, VerifyPaymentDto } from './dto/payment.dto';

@Controller('payments')
@UseGuards(JwtAuthGuard)
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('buy')
  createBuy(@Body() dto: CreateBuyPaymentDto, @CurrentUser() user: User) {
    return this.paymentsService.createBuyOrder(user, dto);
  }

  @Post('verify')
  verify(@Body() dto: VerifyPaymentDto, @CurrentUser() user: User) {
    return this.paymentsService.verifyOrder(dto.orderId, user.id);
  }

  @Post('mock-complete')
  mockComplete(@Body() dto: VerifyPaymentDto, @CurrentUser() user: User) {
    return this.paymentsService.mockComplete(dto.orderId, user.id);
  }

  @Get('mine')
  mine(@CurrentUser() user: User) {
    return this.paymentsService.findMine(user.id);
  }
}
