import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber } from 'class-validator';

export class SubmitGuessDto {
  @ApiProperty({ example: 'game-id' })
  @IsString()
  gameId: string;

  @ApiProperty({ example: 'question-id' })
  @IsString()
  questionId: string;

  @ApiProperty({ example: 99.99 })
  @IsNumber()
  guess: number;
}
