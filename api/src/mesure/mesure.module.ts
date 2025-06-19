import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Mesure } from "./mesure.entity";
import { MesureService } from "./mesure.service";
import { MesureController } from "./mesure.controller";

@Module({
  imports: [TypeOrmModule.forFeature([Mesure])],
  providers: [MesureService],
  controllers: [MesureController],
})
export class MesureModule {}
