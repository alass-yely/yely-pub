import type { CurrentUser as CurrentUserInterface } from '../../common/interfaces/current-user.interface';
import { ActivateUserDto } from './dto/activate-user.dto';
import { SuspendUserDto } from './dto/suspend-user.dto';
import { UserProfileResponse, UsersService } from './users.service';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    me(user: CurrentUserInterface): Promise<UserProfileResponse>;
    activate(id: string, dto: ActivateUserDto, currentUser: CurrentUserInterface): Promise<UserProfileResponse>;
    suspend(id: string, dto: SuspendUserDto, currentUser: CurrentUserInterface): Promise<UserProfileResponse>;
}
