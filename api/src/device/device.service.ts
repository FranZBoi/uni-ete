import { Injectable } from "@nestjs/common";
import { TypeOrmCrudService } from "@nestjsx/crud-typeorm";
import { Device } from "./device.entity";
import { InjectRepository } from "@nestjs/typeorm";

@Injectable()
export class DeviceService extends TypeOrmCrudService<Device> {
  constructor(@InjectRepository(Device) repo) {
    super(repo);
  }
}
