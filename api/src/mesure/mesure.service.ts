import { Injectable } from "@nestjs/common";
import { TypeOrmCrudService } from "@nestjsx/crud-typeorm";
import { Mesure } from "./mesure.entity";
import { InjectRepository } from "@nestjs/typeorm";

@Injectable()
export class MesureService extends TypeOrmCrudService<Mesure> {
  constructor(@InjectRepository(Mesure) repo) {
    super(repo);
  }
}
