import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEnum, IsOptional } from 'class-validator';

export class CreateReportDto {
  @ApiProperty({ enum: ['user', 'product', 'bug', 'other'] })
  @IsEnum(['user', 'product', 'bug', 'other'])
  type: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  reportedUserId?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  reportedProductId?: string;

  @ApiProperty({ example: 'Inappropriate content' })
  @IsString()
  reason: string;

  @ApiProperty({ example: 'Detailed description of the issue' })
  @IsString()
  description: string;
}
