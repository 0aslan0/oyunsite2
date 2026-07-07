import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEnum, IsOptional, IsObject, IsBoolean, IsNumber, Min, Max } from 'class-validator';

export enum GameMode {
  SOLO = 'SOLO',
  RANKED = 'RANKED',
  CASUAL = 'CASUAL',
  DAILY_CHALLENGE = 'DAILY_CHALLENGE',
  PARTY_MODE = 'PARTY_MODE',
  STREAMER_MODE = 'STREAMER_MODE',
  PRIVATE_ROOM = 'PRIVATE_ROOM',
  PUBLIC_ROOM = 'PUBLIC_ROOM',
  CUSTOM_ROOM = 'CUSTOM_ROOM',
  HIGHER_OR_LOWER = 'HIGHER_OR_LOWER',
  CLOSEST_PRICE_WINS = 'CLOSEST_PRICE_WINS',
  ELIMINATION = 'ELIMINATION',
  TOURNAMENT = 'TOURNAMENT'
}

export class CreateGameDto {
  @ApiProperty({ example: 'My Awesome Game' })
  @IsString()
  name: string;

  @ApiProperty({ enum: GameMode, example: GameMode.CASUAL })
  @IsEnum(GameMode)
  mode: GameMode;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsObject()
  settings?: {
    timePerQuestion?: number;
    roundCount?: number;
    maxPlayers?: number;
    minPlayers?: number;
    categories?: string[];
    countries?: string[];
    difficulty?: 'easy' | 'medium' | 'hard' | 'mixed';
    allowHints?: boolean;
    showCorrectAnswer?: boolean;
  };

  @ApiProperty({ required: false, default: false })
  @IsOptional()
  @IsBoolean()
  isPrivate?: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  password?: string;
}
