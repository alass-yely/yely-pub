"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.seedAdminUser = void 0;
const argon2 = __importStar(require("argon2"));
const account_status_enum_1 = require("../../common/enums/account-status.enum");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
const user_entity_1 = require("../../modules/users/entities/user.entity");
const seedAdminUser = async (dataSource) => {
    const userRepository = dataSource.getRepository(user_entity_1.User);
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
            role: user_role_enum_1.UserRole.YELY_ADMIN,
            status: account_status_enum_1.AccountStatus.ACTIVE,
            isPhoneVerified: true,
            isTestAccount: false,
        });
        await userRepository.save(adminUser);
        return;
    }
    existingAdmin.firstName = firstName;
    existingAdmin.lastName = lastName;
    existingAdmin.role = user_role_enum_1.UserRole.YELY_ADMIN;
    existingAdmin.status = account_status_enum_1.AccountStatus.ACTIVE;
    existingAdmin.isPhoneVerified = true;
    existingAdmin.isTestAccount = false;
    await userRepository.save(existingAdmin);
};
exports.seedAdminUser = seedAdminUser;
//# sourceMappingURL=admin.seed.js.map