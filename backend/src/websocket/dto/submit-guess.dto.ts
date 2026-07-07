import { IsString, IsNumber, Min, Max } from 'class-validator';

export class SubmitGuessDto {
  @IsString()
  gameId: string;

  @IsString()
  questionId: string;

  @IsNumber()
  @Min(0)
  @Max(1000000)
  guess: number;
}