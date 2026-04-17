"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NetworkPublicController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const network_service_1 = require("./network.service");
let NetworkPublicController = class NetworkPublicController {
    networkService;
    constructor(networkService) {
        this.networkService = networkService;
    }
    previewReferral(code) {
        return this.networkService.previewReferralCode(code);
    }
    previewAffiliation(code) {
        return this.networkService.previewAffiliationCode(code);
    }
};
exports.NetworkPublicController = NetworkPublicController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Prévisualiser un code de parrainage (public)' }),
    (0, swagger_1.ApiParam)({ name: 'code', description: 'Code referral à valider' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Prévisualisation referral retournée' }),
    (0, common_1.Get)('referrals/:code'),
    __param(0, (0, common_1.Param)('code')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], NetworkPublicController.prototype, "previewReferral", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: "Prévisualiser un code d'affiliation (public)" }),
    (0, swagger_1.ApiParam)({ name: 'code', description: 'Code affiliation à valider' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Prévisualisation affiliation retournée' }),
    (0, common_1.Get)('affiliations/:code'),
    __param(0, (0, common_1.Param)('code')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], NetworkPublicController.prototype, "previewAffiliation", null);
exports.NetworkPublicController = NetworkPublicController = __decorate([
    (0, swagger_1.ApiTags)('Network'),
    (0, common_1.Controller)('public'),
    __metadata("design:paramtypes", [network_service_1.NetworkService])
], NetworkPublicController);
//# sourceMappingURL=network-public.controller.js.map