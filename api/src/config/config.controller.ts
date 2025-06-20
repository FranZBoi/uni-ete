// src/config/config.controller.ts
import { Controller, Get, Patch, Body } from "@nestjs/common";
import { ConfigService } from "./config.service";
import { UpdateConfigDto } from "./update-config.dto";

@Controller("config")
export class ConfigController {
  constructor(private readonly configService: ConfigService) {}

  @Get()
  getConfig() {
    return this.configService.getConfig();
  }

  @Patch()
  updateConfig(@Body() updateDto: UpdateConfigDto) {
    return this.configService.updateConfig(updateDto);
  }
}
