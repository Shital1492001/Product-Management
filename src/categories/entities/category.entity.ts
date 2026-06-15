import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Product } from '../../products/entities/product.entity';

/**
 * Category Entity
 * CLI command: nest g class categories/entities/category.entity --no-spec
 *
 * TypeORM entity mapped to `categories` table.
 * Has a OneToMany relationship with Product.
 */
@Entity('categories')
export class Category {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, length: 100 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  // One category can have many products
  @OneToMany(() => Product, (product) => product.category)
  products: Product[];

  @Column({ nullable: true })
  createdById: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // false = active, true = soft deleted (manually filtered in queries)
  @Column({ type: 'boolean', default: false })
  isDeleted: boolean;
}
