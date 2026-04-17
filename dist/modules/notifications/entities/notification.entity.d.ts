import { AppBaseEntity } from '../../../common/base/base.entity';
import { User } from '../../users/entities/user.entity';
export declare class Notification extends AppBaseEntity {
    userId: string;
    type: string;
    title: string;
    message: string;
    data: Record<string, unknown> | null;
    isRead: boolean;
    readAt: Date | null;
    user: User;
}
