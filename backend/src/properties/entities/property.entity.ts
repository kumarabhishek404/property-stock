import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { PropertyStatus, PropertyType } from '../../common/enums';
import { User } from '../../users/entities/user.entity';
import { Investment } from '../../investments/entities/investment.entity';

@Entity('properties')
export class Property {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 200 })
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'enum', enum: PropertyType })
  type: PropertyType;

  @Column({ length: 120 })
  city: string;

  @Column({ length: 120 })
  state: string;

  @Column({ length: 255 })
  address: string;

  @Column({ length: 12, nullable: true })
  pincode?: string;

  /** Total property value in INR (e.g. 5000000 for 50 lakhs) */
  @Column({ type: 'decimal', precision: 14, scale: 2 })
  totalValue: string;

  /** Minimum investment amount allowed */
  @Column({ type: 'decimal', precision: 14, scale: 2, default: 10000 })
  minInvestment: string;

  /** Amount still available for investment */
  @Column({ type: 'decimal', precision: 14, scale: 2 })
  availableValue: string;

  /** Expected annual return percentage, e.g. 8.5 */
  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  expectedReturnPercent: string;

  @Column({ type: 'simple-json', nullable: true })
  images?: string[];

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  areaSqft?: string;

  @Column({ type: 'int', nullable: true })
  bedrooms?: number;

  @Column({ type: 'int', nullable: true })
  bathrooms?: number;

  @Column({ type: 'simple-json', nullable: true })
  amenities?: string[];

  @Column({ type: 'enum', enum: PropertyStatus, default: PropertyStatus.DRAFT })
  status: PropertyStatus;

  @Column({ type: 'uuid', nullable: true })
  listedById?: string;

  @ManyToOne(() => User, (user) => user.listedProperties, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'listedById' })
  listedBy?: User;

  @OneToMany(() => Investment, (investment) => investment.property)
  investments: Investment[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
