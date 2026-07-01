import { Column, Entity, ManyToOne, OneToMany, PrimaryColumn } from 'typeorm';
import { User } from '@user/user.entity';
import { Document } from '@document/document.entity';
import { UtilUUID } from '@util/util.uuid';

/**
 * Enum representing the state of damage.
 */
export enum DamageState {
  STARTED = 'STARTED',
  PROCESSING = 'PROCESSING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

/**
 * Entity representing a damage saved in database.
 */
@Entity()
export class Damage {
  @PrimaryColumn('binary', { length: 16 })
  id: Buffer = UtilUUID.generate();

  @ManyToOne((): typeof User => User, (user: User): Buffer => user.id, {
    onDelete: 'CASCADE',
    eager: true,
  })
  insured: User;

  @ManyToOne((): typeof User => User, (user: User): Buffer => user.id, {
    onDelete: 'CASCADE',
    eager: true,
  })
  impaired: User;

  @OneToMany((): typeof Document => Document, (document: Document): Damage => document.damage, {
    onDelete: 'CASCADE',
    eager: true,
  })
  documents: Document[];

  @Column({ type: 'timestamp' })
  timestamp: Date;

  @Column('point')
  location: string;

  @Column('text')
  description: string;

  @Column({ type: 'enum', enum: DamageState })
  state: DamageState;
}
