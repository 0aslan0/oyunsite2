import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsEnum } from 'class-validator';

export class UpdateSettingsDto {
  @ApiProperty({ example: 'US', required: false })
  @IsOptional()
  @IsString()
  @IsEnum(['TR', 'US', 'GB', 'DE', 'FR', 'IT', 'ES', 'JP', 'KR', 'CA', 'AU'])
  country?: string;

  @ApiProperty({ example: 'USD', required: false })
  @IsOptional()
  @IsString()
  @IsEnum(['TRY', 'USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD'])
  currency?: string;
}
