import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { Device } from "../device/device.entity";
import { Type } from "../type/type.entity";

@Entity("mesure")
export class Mesure {
  @PrimaryGeneratedColumn("uuid", { name: "id_mesure" })
  id_mesure: string;

  @Column("double", { name: "value" })
  value: number;

  @Column("datetime", {
    name: "date",
    default: () => "CURRENT_TIMESTAMP",
  })
  date: Date;

  @ManyToOne(() => Type, (t) => t.mesures, { eager: true })
  @JoinColumn({ name: "id_type" })
  type: Type;

  @ManyToOne(() => Device, (d) => d.mesures, { eager: true })
  @JoinColumn({ name: "id_device" })
  device: Device;
}
