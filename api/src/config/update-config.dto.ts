import { IsOptional, IsString, IsInt, IsBoolean, IsDecimal } from "class-validator";

export class UpdateConfigDto {
  @IsOptional()
  @IsDecimal()
  seuil_hydratation?: number;

  @IsOptional()
  @IsDecimal()
  mesureFreq?: number;

  @IsOptional()
  @IsBoolean()
  typeAlert_sound?: boolean;

  @IsOptional()
  @IsBoolean()
  typeAlert_vibration?: boolean;

  @IsOptional()
  @IsBoolean()
  typeAlert_light?: boolean;
}
