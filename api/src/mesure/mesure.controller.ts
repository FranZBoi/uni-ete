import { Controller } from "@nestjs/common";
import { Crud, CrudController } from "@nestjsx/crud";
import { Mesure } from "./mesure.entity";
import { MesureService } from "./mesure.service";

@Crud({
  model: { type: Mesure },
  params: {
    id_mesure: { field: "id_mesure", type: "uuid", primary: true },
  },
  query: {
    join: {
      type: {
        eager: true,
      },
      device: {
        eager: true,
      }
    },
  }
})
@Controller("mesures")
export class MesureController implements CrudController<Mesure> {
  constructor(public service: MesureService) {}
}
