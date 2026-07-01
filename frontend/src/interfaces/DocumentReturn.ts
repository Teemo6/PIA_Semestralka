import { DocumentStateEnum } from './DocumentStateEnum.ts';

export interface DocumentReturn {
  id: string;
  timestamp: Date;
  description: string;
  data: Buffer;
  state: DocumentStateEnum;
}
