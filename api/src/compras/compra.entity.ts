import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Fornecedor } from '../fornecedores/fornecedor.entity';
import { Segmento } from '../segmentos/segmento.entity';
import { Usuario } from '../usuarios/usuario.entity';

@Entity('compras')
@Check('"valor" > 0')
export class Compra {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ name: 'fornecedor_id', type: 'uuid' })
  fornecedorId!: string;

  @ManyToOne(() => Fornecedor, { nullable: false })
  @JoinColumn({ name: 'fornecedor_id' })
  fornecedor!: Fornecedor;

  @Index()
  @Column({ name: 'segmento_id', type: 'uuid' })
  segmentoId!: string;

  @ManyToOne(() => Segmento, { nullable: false })
  @JoinColumn({ name: 'segmento_id' })
  segmento!: Segmento;

  @Column({ name: 'usuario_id', type: 'uuid' })
  usuarioId!: string;

  @ManyToOne(() => Usuario, { nullable: false })
  @JoinColumn({ name: 'usuario_id' })
  usuario!: Usuario;

  @Column({
    type: 'numeric',
    precision: 12,
    scale: 2,
    transformer: {
      to: (valor: number) => valor,
      from: (valor: string) => Number(valor),
    },
  })
  valor!: number;

  @Index()
  @Column({ name: 'data_compra', type: 'date' })
  dataCompra!: string;

  @Column({ name: 'com_nota' })
  comNota!: boolean;

  @Column({ name: 'numero_nota', type: 'varchar', length: 60, nullable: true })
  numeroNota!: string | null;

  @Column({ type: 'text', nullable: true })
  observacao!: string | null;

  @CreateDateColumn({ name: 'criado_em' })
  criadoEm!: Date;

  @UpdateDateColumn({ name: 'atualizado_em' })
  atualizadoEm!: Date;
}
