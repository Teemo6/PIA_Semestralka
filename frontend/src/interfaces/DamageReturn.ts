import { UserReturn } from './UserReturn.ts';
import { DocumentReturn } from './DocumentReturn.ts';
import { DamageStateEnum } from './DamageStateEnum.ts';

export interface DamageReturn {
  id: string;
  insured: UserReturn;
  impaired: UserReturn;
  documents: DocumentReturn[];
  timestamp: Date;
  location: string;
  description: string;
  state: DamageStateEnum;
}
