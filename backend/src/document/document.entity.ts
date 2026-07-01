import { Column, Entity, ManyToOne, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { Damage } from '@damage/damage.entity';
import { UtilUUID } from '@util/util.uuid';

/**
 * Enum representing the state of a document.
 */
export enum DocumentState {
  REQUESTED = 'REQUESTED',
  UPLOADED = 'UPLOADED',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  REVOKED = 'REVOKED',
}

/**
 * Entity representing a document saved in database.
 */
@Entity()
export class Document {
  @PrimaryColumn('binary', { length: 16 })
  id: Buffer = UtilUUID.generate();

  @ManyToOne((): typeof Damage => Damage, (damage: Damage): Buffer => damage.id)
  damage: Damage;

  @UpdateDateColumn()
  timestamp: Date;

  @Column('text')
  description: string = 'Please upload relevant document';

  @Column('longblob')
  data: Buffer;

  @Column({ type: 'enum', enum: DocumentState })
  state: DocumentState;

  @Column('boolean')
  belongsToImpaired: boolean;
}
