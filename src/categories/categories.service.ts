import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './entities/category.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { LoggerService } from '../common/logger/logger.service';

/**
 * Categories Service
 * CLI command: nest g service categories
 *
 * Delete Strategy: isDeleted boolean column
 *  isDeleted = false → Active
 *  isDeleted = true  → Deleted (excluded from all queries)
 */
@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoriesRepository: Repository<Category>,
    private readonly logger: LoggerService,
  ) {}

  // ─── CREATE ───────────────────────────────────────────────────────────
  async create(createCategoryDto: CreateCategoryDto): Promise<Category> {
    this.logger.log(`Creating new category: "${createCategoryDto.name}"`);
    try {
      const existing = await this.categoriesRepository.findOne({
        where: { name: createCategoryDto.name, isDeleted: false },
      });
      if (existing) {
        this.logger.warn(`Create category failed — "${createCategoryDto.name}" already exists`);
        throw new ConflictException(
          `Category "${createCategoryDto.name}" already exists`,
        );
      }

      const category = this.categoriesRepository.create(createCategoryDto);
      const saved = await this.categoriesRepository.save(category);
      this.logger.log(`Category created successfully — ID: ${saved.id}, Name: "${saved.name}"`);
      return saved;
    } catch (err) {
      if (err instanceof ConflictException) throw err;
      if (err instanceof Error){
      this.logger.error(`Failed to create category "${createCategoryDto.name}"`, err.stack);
      }
      else{
        this.logger.error(`Failed to create category "${createCategoryDto.name}"`);
      }
      throw err;
    }
  }

  // ─── BULK CREATE ──────────────────────────────────────────────────────
  async createBulk(
    categories: CreateCategoryDto[],
    userId: number,
  ): Promise<Category[]> {
    this.logger.log(`Bulk creating ${categories.length} categories by user ID: ${userId}`);
    try {
      const entities = categories.map(product =>
        this.categoriesRepository.create({
          ...product,
          createdById: userId,
        }),
      );
      const saved = await this.categoriesRepository.save(entities);
      this.logger.log(`Bulk category creation successful — ${saved.length} categories created`);
      return saved;
    } catch (err) {
      if(err instanceof Error){
        this.logger.error(`Failed to bulk create categories for user ID: ${userId}`, err.stack);
      }
      else{
        this.logger.error(`Failed to bulk create categories for user ID: ${userId}`);
      }
      
      throw err;
    }
  }

  // ─── READ ALL (active only) ───────────────────────────────────────────
  async findAll(): Promise<Category[]> {
    this.logger.log('Fetching all active categories');
    try {
      return await this.categoriesRepository.find({
        where: { isDeleted: false },       // ← Only active categories
        order: { createdAt: 'DESC' },
      });
    } catch (err) {
      if(err instanceof Error){
      this.logger.error('Failed to fetch categories from DB', err.stack);
      }
      else{
        this.logger.error('Failed to fetch categories from DB');
      }
      throw err;
    }
  }

  // ─── READ ONE (active + with products) ───────────────────────────────
  async findOne(id: number): Promise<Category> {
    this.logger.log(`Fetching category by ID: ${id}`);
    try {
      const category = await this.categoriesRepository.findOne({
        where: { id, isDeleted: false },   // ← Skip deleted
        relations: ['products'],
      });
      if (!category) {
        this.logger.warn(`Category #${id} not found or is deleted`);
        throw new NotFoundException(`Category #${id} not found`);
      }
      return category;
    } catch (err) {
      if (err instanceof NotFoundException) throw err;
      if(err instanceof Error){
      this.logger.error(`Failed to fetch category #${id}`, err.stack);
      }
      else{
        this.logger.error(`Failed to fetch category #${id}`);
      }
      throw err;
    }
  }

  // ─── UPDATE ───────────────────────────────────────────────────────────
  async update(id: number, updateCategoryDto: UpdateCategoryDto): Promise<Category> {
    this.logger.log(`Updating category ID: ${id}`);
    try {
      const category = await this.findOne(id);

      if (updateCategoryDto.name && updateCategoryDto.name !== category.name) {
        const nameExists = await this.categoriesRepository.findOne({
          where: { name: updateCategoryDto.name, isDeleted: false },
        });
        if (nameExists) {
          this.logger.warn(`Update category #${id} failed — name "${updateCategoryDto.name}" already exists`);
          throw new ConflictException(
            `Category "${updateCategoryDto.name}" already exists`,
          );
        }
      }

      Object.assign(category, updateCategoryDto);
      const updated = await this.categoriesRepository.save(category);
      this.logger.log(`Category #${id} updated successfully`);
      return updated;
    } catch (err) {
      if (err instanceof NotFoundException || err instanceof ConflictException) throw err;
      if(err instanceof Error){
      this.logger.error(`Failed to update category #${id}`, err.stack);
      }
      else{
        this.logger.error(`Failed to update category #${id}`);
      }
      throw err;
    }
  }

  // ───  DELETE ──────────────────────────────────────────────────────
  /**
   * Sets isDeleted = true.
   * SQL: UPDATE categories SET isDeleted = true WHERE id = ?
   * Category DB se delete nahi hogi — sirf hide ho jaayegi.
   */
  async remove(id: number): Promise<{ message: string }> {
    this.logger.log(`deleting category ID: ${id}`);
    try {
      const category = await this.findOne(id); // Must be active
      category.isDeleted = true;
      await this.categoriesRepository.save(category);
      this.logger.log(`Category #${id} deleted successfully`);
      return { message: `Category #${id} has been deleted` };
    } catch (err) {
      if (err instanceof NotFoundException) throw err;
      if(err instanceof Error){
      this.logger.error(`Failed to delete category #${id}`, err.stack);
      }
      else{
         this.logger.error(`Failed to delete category #${id}`);
      }
      throw err;
    }
  }

}
