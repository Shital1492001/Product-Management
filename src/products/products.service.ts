import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, FindManyOptions } from 'typeorm';
import { Product } from './entities/product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductQueryDto } from './dto/product-query.dto';
import { LoggerService } from '../common/logger/logger.service';

/**
 * Products Service
 * CLI command: nest g service products
 *
 *  Delete Strategy: isDeleted boolean column
 *  isDeleted = false → Active
 *  isDeleted = true  →  Deleted (excluded from all queries)
 */
@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productsRepository: Repository<Product>,
    private readonly logger: LoggerService,
  ) {}

  // ─── CREATE ───────────────────────────────────────────────────────────
  async create(
    createProductDto: CreateProductDto,
    userId: number,
  ): Promise<Product> {
    this.logger.log(`Creating new product "${createProductDto.name}" by user ID: ${userId}`);
    try {
      const product = this.productsRepository.create({
        ...createProductDto,
        createdById: userId,
        isDeleted: false,
      });
      const saved = await this.productsRepository.save(product);
      this.logger.log(`Product created successfully — ID: ${saved.id}, Name: "${saved.name}"`);
      return saved;
    } catch (err) {
      if (err instanceof Error){
      this.logger.error(`Failed to create product "${createProductDto.name}"`, err.stack);
      }
      else{
        this.logger.error(`Failed to create product "${createProductDto.name}"`)
      }
      throw err;
    }
  }

  // ─── BULK CREATE ──────────────────────────────────────────────────────
  async createBulk(
    products: CreateProductDto[],
    userId: number,
  ): Promise<Product[]> {
    this.logger.log(`Bulk creating ${products.length} products by user ID: ${userId}`);
    try {
      const entities = products.map(product =>
        this.productsRepository.create({
          ...product,
          createdById: userId,
        }),
      );
      const saved = await this.productsRepository.save(entities);
      this.logger.log(`Bulk product creation successful — ${saved.length} products created`);
      return saved;
    } catch (err) {
      if(err instanceof Error){
      this.logger.error(`Failed to bulk create products for user ID: ${userId}`, err.stack);
      }
      else{
        this.logger.error(`Failed to bulk create products for user ID: ${userId}`)
      }
      throw err;
    }
  }

  // ─── READ ALL (active only, paginated + filterable) ───────────────────
  async findAll(query: ProductQueryDto): Promise<{
    data: Product[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const { page = 1, limit = 10, search, categoryId } = query;
    this.logger.log(
      `Fetching all active products — page: ${page}, limit: ${limit}` +
      `${search ? `, search: "${search}"` : ''}` +
      `${categoryId ? `, categoryId: ${categoryId}` : ''}`,
    );
    try {
      const skip = (page - 1) * limit;

      // Build dynamic where condition — always include isDeleted = false
      const where: any = { isDeleted: false };  // ← Core delete filter
      if (search) {
        where.name = Like(`%${search}%`);
      }
      if (categoryId) {
        where.categoryId = categoryId;
      }

      const findOptions: FindManyOptions<Product> = {
        where,
        relations: ['category', 'createdBy'],
        order: { createdAt: 'DESC' },
        skip,
        take: limit,
      };

      const [data, total] = await this.productsRepository.findAndCount(findOptions);
      this.logger.log(`Fetched ${data.length} products (total: ${total})`);

      return {
        data,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    } catch (err) {
      if(err instanceof Error){
      this.logger.error('Failed to fetch products from DB', err.stack);
      }
      else{
        this.logger.error('Failed to fetch products from DB');
      }
      throw err;
    }
  }


  // ─── READ ONE (active only) ───────────────────────────────────────────
  async findOne(id: number): Promise<Product> {
    this.logger.log(`Fetching product by ID: ${id}`);
    try {
      const product = await this.productsRepository.findOne({
        where: { id, isDeleted: false },   // ← Skip deleted
        relations: ['category', 'createdBy'],
      });
      if (!product) {
        this.logger.warn(`Product #${id} not found or is deleted`);
        throw new NotFoundException(`Product #${id} not found`);
      }
      return product;
    } catch (err) {
      if (err instanceof NotFoundException) throw err;
       if(err instanceof Error){
      this.logger.error(`Failed to fetch product #${id}`, err.stack);
       }
       else{
        this.logger.error(`Failed to fetch product #${id}`);
       }
      throw err;
    }
  }

  // ─── UPDATE ───────────────────────────────────────────────────────────
  async update(id: number, updateProductDto: UpdateProductDto): Promise<Product> {
    this.logger.log(`Updating product ID: ${id}`);
    try {
      const product = await this.findOne(id); // Must be active
      Object.assign(product, updateProductDto);
      const updated = await this.productsRepository.save(product);
      this.logger.log(`Product #${id} updated successfully`);
      return updated;
    } catch (err) {
      if (err instanceof NotFoundException) throw err;
       if(err instanceof Error){
      this.logger.error(`Failed to update product #${id}`, err.stack);
       }
       else{
        this.logger.error(`Failed to update product #${id}`);
       }
      throw err;
    }
  }

  // ─── DELETE ──────────────────────────────────────────────────────
  /**
   * Sets isDeleted = true.
   * SQL: UPDATE products SET isDeleted = true WHERE id = ?
   * Product DB se delete nahi hoga — sirf hide ho jaayega.
   */
  async remove(id: number): Promise<{ message: string }> {
    this.logger.log(` deleting product ID: ${id}`);
    try {
      const product = await this.findOne(id); // Must be active
      product.isDeleted = true;
      await this.productsRepository.save(product);
      this.logger.log(`Product #${id} deleted successfully`);
      return { message: `Product #${id} has been deleted` };
    } catch (err) {
      if (err instanceof NotFoundException) throw err;
       if(err instanceof Error){
      this.logger.error(`Failed to delete product #${id}`, err.stack);
       }
       else{
        this.logger.error(`Failed to delete product #${id}`);
       }
      throw err;
    }
  }

}
