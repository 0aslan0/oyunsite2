import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class RefreshTokenDto {
  @ApiProperty({ example: 'abc123xyz789' })
  @IsString()
  refreshToken: string;
}
