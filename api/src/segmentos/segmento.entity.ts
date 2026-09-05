import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('segmentos')
export class Segmento {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ length: 80, unique: true })
  nome!: string;

  @Column({ default: true })
  ativo!: boolean;

  @CreateDateColumn({ name: 'criado_em' })
  criadoEm!: Date;
}
