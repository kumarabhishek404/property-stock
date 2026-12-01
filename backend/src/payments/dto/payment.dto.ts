import { IsIn, IsNumber, IsOptional, IsString, IsUUID, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateBuyPaymentDto {
  @IsUUID()
  propertyId: string;

  @Type(() => Number)
  @IsNumber()
  @Min(1000)
  amount: number;

  @IsOptional()
  @IsIn(['web', 'mobile'])
  platform?: 'web' | 'mobile';
}

export class VerifyPaymentDto {
  @IsString()
  orderId: string;
}
