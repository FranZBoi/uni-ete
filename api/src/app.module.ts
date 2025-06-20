import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { MesureModule } from "./mesure/mesure.module";
import { DeviceModule } from "./device/device.module";
import { TypeModule } from "./type/type.module";
import { ConfigModule } from "./config/config.module";

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: "mysql",
      host: "localhost",
      port: 3306,
      username: "root",
      password: "1234",
      database: "database",
      entities: [__dirname + "/**/*.entity{.ts,.js}"],
      synchronize: true,
      logging: "all",
      logger: "advanced-console",
    }),
    MesureModule,
    DeviceModule,
    TypeModule,
    ConfigModule,
  ],
})
export class AppModule {}
