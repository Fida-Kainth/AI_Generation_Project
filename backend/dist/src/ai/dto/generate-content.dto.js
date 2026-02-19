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
Object.defineProperty(exports, "__esModule", { value: true });
exports.GenerateContentDto = exports.ContentStyle = exports.ContentLength = exports.ContentTone = exports.ContentType = void 0;
const class_validator_1 = require("class-validator");
var ContentType;
(function (ContentType) {
    ContentType["BLOG"] = "blog";
    ContentType["AD_COPY"] = "ad_copy";
    ContentType["EMAIL"] = "email";
    ContentType["PRODUCT_DESCRIPTION"] = "product_description";
    ContentType["VIDEO_SCRIPT"] = "video_script";
    ContentType["CAPTION"] = "caption";
    ContentType["HEADLINE"] = "headline";
})(ContentType || (exports.ContentType = ContentType = {}));
var ContentTone;
(function (ContentTone) {
    ContentTone["PROFESSIONAL"] = "professional";
    ContentTone["CASUAL"] = "casual";
    ContentTone["FRIENDLY"] = "friendly";
    ContentTone["AUTHORITATIVE"] = "authoritative";
})(ContentTone || (exports.ContentTone = ContentTone = {}));
var ContentLength;
(function (ContentLength) {
    ContentLength["SHORT"] = "short";
    ContentLength["MEDIUM"] = "medium";
    ContentLength["LONG"] = "long";
})(ContentLength || (exports.ContentLength = ContentLength = {}));
var ContentStyle;
(function (ContentStyle) {
    ContentStyle["INFORMATIVE"] = "informative";
    ContentStyle["PERSUASIVE"] = "persuasive";
    ContentStyle["ENTERTAINING"] = "entertaining";
    ContentStyle["EDUCATIONAL"] = "educational";
})(ContentStyle || (exports.ContentStyle = ContentStyle = {}));
class GenerateContentDto {
}
exports.GenerateContentDto = GenerateContentDto;
__decorate([
    (0, class_validator_1.IsEnum)(ContentType),
    __metadata("design:type", String)
], GenerateContentDto.prototype, "type", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GenerateContentDto.prototype, "prompt", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(ContentTone),
    __metadata("design:type", String)
], GenerateContentDto.prototype, "tone", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(ContentLength),
    __metadata("design:type", String)
], GenerateContentDto.prototype, "length", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(ContentStyle),
    __metadata("design:type", String)
], GenerateContentDto.prototype, "style", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GenerateContentDto.prototype, "targetAudience", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GenerateContentDto.prototype, "language", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GenerateContentDto.prototype, "model", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GenerateContentDto.prototype, "title", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)(),
    __metadata("design:type", Object)
], GenerateContentDto.prototype, "options", void 0);
//# sourceMappingURL=generate-content.dto.js.map