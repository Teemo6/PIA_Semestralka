import { registerAs } from '@nestjs/config';
import * as Pusher from 'pusher';

// prettier-ignore
export default registerAs('pusher', (): Pusher.Options => ({
    appId: process.env.PUSHER_ID as string,
    key: process.env.PUSHER_KEY as string,
    secret: process.env.PUSHER_SECRET as string,
    cluster: process.env.PUSHER_CLUSTER as string,
    encryptionMasterKeyBase64: process.env.PUSHER_MASTER_KEY as string,
    useTLS: true,
  }),
);
