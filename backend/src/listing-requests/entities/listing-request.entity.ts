import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import {
  ListingRequestStatus,
  PropertyType,
} from '../../common/enums';
import { User } from '../../users/entities/user.entity';
import { Property } from '../../properties/entities/property.entity';

@Entity('listing_requests')
export class ListingRequest {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  requestedById: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'requestedById' })
  requestedBy: User;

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

  @Column({ type: 'decimal', precision: 14, scale: 2 })
  totalValue: string;

  @Column({ type: 'decimal', precision: 14, scale: 2, default: 10000 })
  minInvestment: string;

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

  @Column({
    type: 'enum',
    enum: ListingRequestStatus,
    default: ListingRequestStatus.PENDING,
  })
  status: ListingRequestStatus;

  @Column({ type: 'text', nullable: true })
  adminNote?: string;

  @Column({ type: 'uuid', nullable: true })
  propertyId?: string;

  @ManyToOne(() => Property, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'propertyId' })
  property?: Property;

  @Column({ type: 'uuid', nullable: true })
  reviewedById?: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
