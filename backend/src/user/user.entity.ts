import { Column, Entity, OneToMany, PrimaryColumn } from 'typeorm';
import { Damage } from '@damage/damage.entity';
import { UtilUUID } from '@util/util.uuid';

@Entity()
export class User {
  @PrimaryColumn('binary', { length: 16 })
  id: Buffer = UtilUUID.generate();

  @Column('varchar', { length: 64, nullable: false })
  firstName: string;

  @Column('varchar', { length: 64, nullable: false })
  lastName: string;

  @Column('varchar', { length: 64, nullable: false, unique: true })
  email: string;

  @Column('varchar', { length: 64, nullable: false })
  password: string;

  @Column('boolean', { default: false })
  isInvestigator: boolean;

  @OneToMany((): typeof Damage => Damage, (damage: Damage): User => damage.impaired)
  damagesImpaired: Damage[];

  @OneToMany((): typeof Damage => Damage, (damage: Damage): User => damage.insured)
  damagesInsured: Damage[];
}
