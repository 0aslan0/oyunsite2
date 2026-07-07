import { IsString, IsNotEmpty, MaxLength } from 'class-validator';

export class SendChatDto {
  @IsString()
  gameId: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  message: string;
}