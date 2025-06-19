import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
} from "typeorm";
import { Mesure } from "../mesure/mesure.entity";

@Entity("device")
export class Device {
  @PrimaryGeneratedColumn("uuid", { name: "id_device" })
  id_device: string;

  @Column("varchar", { name: "serial", length: 256 })
  serial: string;

  @OneToMany(() => Mesure, (m) => m.device)
  mesures: Mesure[];
}
