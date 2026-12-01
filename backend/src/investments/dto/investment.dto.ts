import { IsNumber, IsUUID, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateInvestmentIntentDto {
  @IsUUID()
  propertyId: string;

  @Type(() => Number)
  @IsNumber()
  @Min(1000)
  amount: number;
}

export class SellInvestmentDto {
  @Type(() => Number)
  @IsNumber()
  @Min(1000)
  amount: number;
}
