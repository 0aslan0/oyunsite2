import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional } from 'class-validator';

export class JoinGameDto {
  @ApiProperty({ example: 'ABC123' })
  @IsString()
  roomCode: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  password?: string;
}
