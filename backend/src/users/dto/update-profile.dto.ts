import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, MinLength, MaxLength, IsEnum } from 'class-validator';

export class UpdateProfileDto {
  @ApiProperty({ example: 'newusername', required: false })
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(20)
  username?: string;

  @ApiProperty({ example: 'I love price guessing games!', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  bio?: string;

  @ApiProperty({ example: 'https://example.com/avatar.jpg', required: false })
  @IsOptional()
  @IsString()
  avatar?: string;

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
