import { IsInt, IsNotEmpty, IsString, Max, Min } from 'class-validator';

export class CreateRateDto {
  @IsString()
  @IsNotEmpty()
  placeId: string;

  @IsInt()
  @Min(1)
  @Max(5)
  value: number;
}
