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
exports.EditImageDto = exports.CreateImageVariationDto = exports.GenerateStyledImageDto = exports.GenerateMarketingImageDto = exports.GenerateImageDto = exports.ImageStyleType = exports.ImageUseCase = exports.ImageStyle = exports.ImageQuality = exports.ImageSize = void 0;
const class_validator_1 = require("class-validator");
var ImageSize;
(function (ImageSize) {
    ImageSize["SMALL"] = "256x256";
    ImageSize["MEDIUM"] = "512x512";
    ImageSize["LARGE"] = "1024x1024";
    ImageSize["LANDSCAPE"] = "1792x1024";
    ImageSize["PORTRAIT"] = "1024x1792";
})(ImageSize || (exports.ImageSize = ImageSize = {}));
var ImageQuality;
(function (ImageQuality) {
    ImageQuality["STANDARD"] = "standard";
    ImageQuality["HD"] = "hd";
})(ImageQuality || (exports.ImageQuality = ImageQuality = {}));
var ImageStyle;
(function (ImageStyle) {
    ImageStyle["VIVID"] = "vivid";
    ImageStyle["NATURAL"] = "natural";
})(ImageStyle || (exports.ImageStyle = ImageStyle = {}));
var ImageUseCase;
(function (ImageUseCase) {
    ImageUseCase["SOCIAL_MEDIA"] = "social_media";
    ImageUseCase["AD_BANNER"] = "ad_banner";
    ImageUseCase["PRODUCT_MOCKUP"] = "product_mockup";
    ImageUseCase["BLOG_HEADER"] = "blog_header";
    ImageUseCase["EMAIL_BANNER"] = "email_banner";
})(ImageUseCase || (exports.ImageUseCase = ImageUseCase = {}));
var ImageStyleType;
(function (ImageStyleType) {
    ImageStyleType["MINIMALIST"] = "minimalist";
    ImageStyleType["VINTAGE"] = "vintage";
    ImageStyleType["MODERN"] = "modern";
    ImageStyleType["CORPORATE"] = "corporate";
    ImageStyleType["CREATIVE"] = "creative";
    ImageStyleType["PHOTOREALISTIC"] = "photorealistic";
})(ImageStyleType || (exports.ImageStyleType = ImageStyleType = {}));
class GenerateImageDto {
}
exports.GenerateImageDto = GenerateImageDto;
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GenerateImageDto.prototype, "prompt", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(ImageSize),
    __metadata("design:type", String)
], GenerateImageDto.prototype, "size", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(ImageQuality),
    __metadata("design:type", String)
], GenerateImageDto.prototype, "quality", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(ImageStyle),
    __metadata("design:type", String)
], GenerateImageDto.prototype, "style", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(10),
    __metadata("design:type", Number)
], GenerateImageDto.prototype, "n", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GenerateImageDto.prototype, "user", void 0);
class GenerateMarketingImageDto {
}
exports.GenerateMarketingImageDto = GenerateMarketingImageDto;
__decorate([
    (0, class_validator_1.IsEnum)(ImageUseCase),
    __metadata("design:type", String)
], GenerateMarketingImageDto.prototype, "useCase", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GenerateMarketingImageDto.prototype, "description", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GenerateMarketingImageDto.prototype, "brandStyle", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(ImageSize),
    __metadata("design:type", String)
], GenerateMarketingImageDto.prototype, "size", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(ImageQuality),
    __metadata("design:type", String)
], GenerateMarketingImageDto.prototype, "quality", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(ImageStyle),
    __metadata("design:type", String)
], GenerateMarketingImageDto.prototype, "style", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(10),
    __metadata("design:type", Number)
], GenerateMarketingImageDto.prototype, "n", void 0);
class GenerateStyledImageDto {
}
exports.GenerateStyledImageDto = GenerateStyledImageDto;
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GenerateStyledImageDto.prototype, "prompt", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(ImageStyleType),
    __metadata("design:type", String)
], GenerateStyledImageDto.prototype, "style", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(ImageSize),
    __metadata("design:type", String)
], GenerateStyledImageDto.prototype, "size", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(ImageQuality),
    __metadata("design:type", String)
], GenerateStyledImageDto.prototype, "quality", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(ImageStyle),
    __metadata("design:type", String)
], GenerateStyledImageDto.prototype, "styleType", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(10),
    __metadata("design:type", Number)
], GenerateStyledImageDto.prototype, "n", void 0);
class CreateImageVariationDto {
}
exports.CreateImageVariationDto = CreateImageVariationDto;
__decorate([
    (0, class_validator_1.IsUrl)(),
    __metadata("design:type", String)
], CreateImageVariationDto.prototype, "imageUrl", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(ImageSize),
    __metadata("design:type", String)
], CreateImageVariationDto.prototype, "size", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(4),
    __metadata("design:type", Number)
], CreateImageVariationDto.prototype, "n", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateImageVariationDto.prototype, "user", void 0);
class EditImageDto {
}
exports.EditImageDto = EditImageDto;
__decorate([
    (0, class_validator_1.IsUrl)(),
    __metadata("design:type", String)
], EditImageDto.prototype, "imageUrl", void 0);
__decorate([
    (0, class_validator_1.IsUrl)(),
    __metadata("design:type", String)
], EditImageDto.prototype, "maskUrl", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], EditImageDto.prototype, "prompt", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(ImageSize),
    __metadata("design:type", String)
], EditImageDto.prototype, "size", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(4),
    __metadata("design:type", Number)
], EditImageDto.prototype, "n", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], EditImageDto.prototype, "user", void 0);
//# sourceMappingURL=generate-image.dto.js.map