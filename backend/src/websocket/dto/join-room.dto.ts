import { IsString, IsOptional, MaxLength } from 'class-validator';

export class JoinRoomDto {
  @IsString()
  @MaxLength(10)
  roomCode: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  password?: string;
}