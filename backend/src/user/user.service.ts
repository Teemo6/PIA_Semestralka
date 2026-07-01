import { ForbiddenException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '@user/user.entity';
import { RegisterUserDto } from '@user/dto/user.register.dto';
import { UtilUUID } from '@util/util.uuid';
import { UserApiReturnDto } from '@user/dto/user.return.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UserService {
  private readonly logger: Logger = new Logger(UserService.name);

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  /**
   * Creates new user in the repository based on DTO
   * @param registerUserDto DTO containing all register information
   */
  async create(registerUserDto: RegisterUserDto): Promise<UserApiReturnDto> {
    // Check if email is already used
    const existing: User | null = await this.findOneByEmail(registerUserDto.email);
    if (existing) {
      this.logger.error('Email is already used');
      throw new ForbiddenException('Email is already used');
    }

    // Hash password
    const hashed: string = await bcrypt.hash(registerUserDto.password, parseInt(process.env.PASSWORD_HASH_ROUNDS as string));

    // Create, save and return
    const newUser: User = this.userRepository.create({
      ...registerUserDto,
      password: hashed,
    });
    const user: User = await this.userRepository.save(newUser);
    return new UserApiReturnDto(user);
  }

  /**
   * Get all users from the repository (order first non-investigator)
   * @param authId authenticated user UUID string
   */
  async findAll(authId: string): Promise<UserApiReturnDto[]> {
    const thisUser: User | null = await this.findOneService(authId);
    if (!thisUser) {
      this.logger.error('Current user not found');
      throw new NotFoundException('Current user not found');
    }

    // Authorized, get all users
    const users: User[] = await this.userRepository.find({
      order: { isInvestigator: 'ASC' },
    });
    return users.map((user: User): UserApiReturnDto => new UserApiReturnDto(user));
  }

  /**
   * Get single user from the repository
   * If the userId has value 'me', the function will return authenticated user info
   * @param authId authenticated user UUID string
   * @param userId UUID string of wanted user
   */
  async findOne(authId: string, userId: string): Promise<UserApiReturnDto> {
    const current: User | null = await this.findOneService(authId);
    if (!current) {
      this.logger.error('Current user not found');
      throw new NotFoundException('Current user not found');
    }

    // Find me
    if (userId == 'me') {
      return new UserApiReturnDto(current);
    }

    // Find the wanted user
    const user: User | null = await this.findOneService(userId);
    if (!user) {
      this.logger.error('User not found');
      throw new NotFoundException('User not found');
    }

    // Authorized, get single user
    return new UserApiReturnDto(user);
  }

  /**
   * Used internally to fetch User from the repository.
   * @param email email string
   */
  async findOneByEmail(email: string): Promise<User | null> {
    return await this.userRepository.findOneBy({ email: email });
  }

  /**
   * Used internally to fetch User from the repository.
   * @param id string UUID
   * @param relations what relations should be loaded
   */
  async findOneService(id: string, ...relations: string[]): Promise<User | null> {
    const binaryId: Buffer | null = UtilUUID.binarify(id);
    if (!binaryId) {
      return null;
    }
    if (relations.length != 0) {
      return await this.userRepository.findOne({
        where: { id: binaryId },
        relations: relations,
      });
    }
    return await this.userRepository.findOneBy({ id: binaryId });
  }
}
