import { Injectable } from "@nestjs/common";
import { UpdateConfigDto } from "./update-config.dto";

@Injectable()
export class ConfigService {
  private config: Record<string, any> = {
    seuil_hydratation: 50,
    mesureFreq: 0.1,
    typeAlert_sound: true,
    typeAlert_vibration: true,
    typeAlert_light: true
  };

  getConfig(): Record<string, any> {
    return this.config;
  }

  updateConfig(update: UpdateConfigDto): Record<string, any> {
    this.config = { ...this.config, ...update };
    return this.config;
  }
}
