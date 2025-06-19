import {
  Entity,
  PrimaryColumn,
  Column,
  OneToMany,
} from "typeorm";
import { Mesure } from "../mesure/mesure.entity";

@Entity("type")
export class Type {
  @PrimaryColumn("int", { name: "id_type" })
  id_type: number;

  @Column("varchar", { name: "name", length: 20 })
  name: string;

  @OneToMany(() => Mesure, (m) => m.type)
  mesures: Mesure[];
}
