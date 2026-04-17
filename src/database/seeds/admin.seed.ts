import * as argon2 from 'argon2';
import { AccountStatus } from '../../common/enums/account-status.enum';
import { UserRole } from '../../common/enums/user-role.enum';
import { User } from '../../modules/users/entities/user.entity';
import { DataSource } from 'typeorm';

export const seedAdminUser = async (dataSource: DataSource): Promise<void> => {
  const userRepository = dataSource.getRepository(User);

  const adminPhone = process.env.ADMIN_PHONE ?? '+2250700000000';
  const adminPin = process.env.ADMIN_PIN ?? '1234';
  const firstName = 'Yely';
  const lastName = 'Admin';

  const existingAdmin = await userRepository.findOne({
    where: { phone: adminPhone },
  });

  if (!existingAdmin) {
    const pinHash = await argon2.hash(adminPin);

    const adminUser = userRepository.create({
      phone: adminPhone,
      pinHash,
      firstName,
      lastName,
      role: UserRole.YELY_ADMIN,
      status: AccountStatus.ACTIVE,
      isPhoneVerified: true,
      isTestAccount: false,
    });

    await userRepository.save(adminUser);
    return;
  }

  existingAdmin.firstName = firstName;
  existingAdmin.lastName = lastName;
  existingAdmin.role = UserRole.YELY_ADMIN;
  existingAdmin.status = AccountStatus.ACTIVE;
  existingAdmin.isPhoneVerified = true;
  existingAdmin.isTestAccount = false;

  await userRepository.save(existingAdmin);
};
