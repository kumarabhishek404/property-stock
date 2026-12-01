import {
  IsArray,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  MinLength,
} from 'class-validator';
import { Type } from 'class-transformer';
import { PropertyType } from '../../common/enums';

export class CreateListingRequestDto {
  @IsString()
  @MinLength(3)
  title: string;

  @IsString()
  @MinLength(10)
  description: string;

  @IsEnum(PropertyType)
  type: PropertyType;

  @IsString()
  city: string;

  @IsString()
  state: string;

  @IsString()
  address: string;

  @IsOptional()
  @IsString()
  pincode?: string;

  @Type(() => Number)
  @IsNumber()
  @Min(1000)
  totalValue: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1000)
  minInvestment?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  expectedReturnPercent?: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  areaSqft?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  bedrooms?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  bathrooms?: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  amenities?: string[];
}

export class ReviewListingRequestDto {
  @IsOptional()
  @IsString()
  adminNote?: string;
}
