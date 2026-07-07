import { ApiProperty } from '@nestjs/swagger';
import { IsObject, IsOptional, IsNumber, IsBoolean, IsString, IsEnum, IsArray, Min, Max } from 'class-validator';

export class UpdateGameSettingsDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @Min(5)
  @Max(120)
  timePerQuestion?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(50)
  roundCount?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @Min(2)
  @Max(20)
  maxPlayers?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(10)
  minPlayers?: number;

  @ApiProperty({ required: false, type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  categories?: string[];

  @ApiProperty({ required: false, type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  countries?: string[];

  @ApiProperty({ required: false, enum: ['easy', 'medium', 'hard', 'mixed'] })
  @IsOptional()
  @IsEnum(['easy', 'medium', 'hard', 'mixed'])
  difficulty?: 'easy' | 'medium' | 'hard' | 'mixed';

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  allowHints?: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  showCorrectAnswer?: boolean;
}
