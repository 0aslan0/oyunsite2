import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, IsEnum, Min, Max } from 'class-validator';

export class CreateProductDto {
  @ApiProperty({ example: 'iPhone 15 Pro Max' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'Apple' })
  @IsString()
  brand: string;

  @ApiProperty({ example: 'https://example.com/image.jpg' })
  @IsString()
  image: string;

  @ApiProperty({ example: 'Latest iPhone with titanium design' })
  @IsString()
  description: string;

  @ApiProperty({ example: 'category-id' })
  @IsString()
  categoryId: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  subcategory?: string;

  @ApiProperty({ example: 'US' })
  @IsEnum(['TR', 'US', 'GB', 'DE', 'FR', 'IT', 'ES', 'JP', 'KR', 'CA', 'AU'])
  country: string;

  @ApiProperty({ example: 'USD' })
  @IsEnum(['TRY', 'USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD'])
  currency: string;

  @ApiProperty({ example: 1199.99 })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  originalPrice?: number;

  @ApiProperty({ example: 'https://apple.com/iphone' })
  @IsString()
  officialUrl: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  aiDescription?: string;

  @ApiProperty({ required: false, default: 0.5 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  difficulty?: number;
}
