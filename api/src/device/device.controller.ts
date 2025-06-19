import { Controller } from "@nestjs/common";
import { Crud, CrudController } from "@nestjsx/crud";
import { Device } from "./device.entity";
import { DeviceService } from "./device.service";

@Crud({
  model: { type: Device },
  params: {
    id_device: { field: "id_device", type: "uuid", primary: true },
  },
})
@Controller("devices")
export class DeviceController implements CrudController<Device> {
  constructor(public service: DeviceService) {}
}
