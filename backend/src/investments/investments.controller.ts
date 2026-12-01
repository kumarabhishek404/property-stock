import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { InvestmentsService } from './investments.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';
import { SellInvestmentDto } from './dto/investment.dto';

@Controller('investments')
@UseGuards(JwtAuthGuard)
export class InvestmentsController {
  constructor(private readonly investmentsService: InvestmentsService) {}

  @Get('mine')
  mine(@CurrentUser() user: User) {
    return this.investmentsService.findMyInvestments(user.id);
  }

  @Get('portfolio')
  portfolio(@CurrentUser() user: User) {
    return this.investmentsService.portfolioSummary(user.id);
  }

  @Get(':id')
  one(@Param('id') id: string, @CurrentUser() user: User) {
    return this.investmentsService.findByIdForUser(id, user.id);
  }

  @Post(':id/sell')
  sell(
    @Param('id') id: string,
    @Body() dto: SellInvestmentDto,
    @CurrentUser() user: User,
  ) {
    return this.investmentsService.sellPartial(id, user, dto.amount);
  }
}
