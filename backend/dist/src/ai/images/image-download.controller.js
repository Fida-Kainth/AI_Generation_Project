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
exports.ImageDownloadController = void 0;
const common_1 = require("@nestjs/common");
let ImageDownloadController = class ImageDownloadController {
    async downloadImage(imageUrl, filename, res) {
        if (!imageUrl) {
            throw new common_1.HttpException('Image URL is required', common_1.HttpStatus.BAD_REQUEST);
        }
        try {
            let decodedUrl = decodeURIComponent(imageUrl);
            if (decodedUrl.startsWith('/')) {
                decodedUrl = `http://localhost:3001${decodedUrl}`;
            }
            console.log(`[ImageDownload] Attempting to download from URL: ${decodedUrl}`);
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 30000);
            try {
                const response = await fetch(decodedUrl, {
                    headers: {
                        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                        'Accept': 'image/*',
                    },
                    signal: controller.signal,
                });
                clearTimeout(timeoutId);
                if (!response.ok) {
                    const errorText = await response.text().catch(() => 'Unknown error');
                    console.error(`[ImageDownload] Failed to fetch image: ${response.status} ${response.statusText}`, {
                        url: decodedUrl,
                        errorText: errorText.substring(0, 500),
                    });
                    let errorMessage = `Failed to fetch image: ${response.status} ${response.statusText}`;
                    if (response.status === 403) {
                        if (decodedUrl.includes('oaidalleapiprodscus') || decodedUrl.includes('dalle') || decodedUrl.includes('openai.com')) {
                            errorMessage = 'Image URL has expired. OpenAI DALL-E image URLs are temporary and expire after a period of time. Please generate a new image.';
                        }
                        else if (decodedUrl.includes('blob.core.windows.net') || decodedUrl.includes('azure')) {
                            errorMessage = 'Image URL requires authentication. This appears to be an Azure Blob Storage URL that requires authentication.';
                        }
                        else {
                            errorMessage = 'Image URL requires authentication or access has been denied. The image may have expired or moved.';
                        }
                    }
                    else if (response.status === 404) {
                        errorMessage = 'Image not found. The image URL may have expired or been deleted.';
                    }
                    else if (response.status === 410) {
                        errorMessage = 'Image URL has expired or been removed. Please generate a new image.';
                    }
                    throw new common_1.HttpException(errorMessage, common_1.HttpStatus.BAD_REQUEST);
                }
                const contentType = response.headers.get('content-type') || '';
                if (!contentType.startsWith('image/')) {
                    console.warn(`[ImageDownload] Unexpected content type: ${contentType}`);
                }
                const buffer = await response.arrayBuffer();
                if (!buffer || buffer.byteLength === 0) {
                    throw new common_1.HttpException('Downloaded image is empty', common_1.HttpStatus.BAD_REQUEST);
                }
                const downloadFilename = filename || 'generated-image.png';
                res.setHeader('Content-Type', contentType || 'image/png');
                res.setHeader('Content-Disposition', `attachment; filename="${downloadFilename}"`);
                res.setHeader('Content-Length', buffer.byteLength.toString());
                res.setHeader('Access-Control-Allow-Origin', '*');
                res.send(Buffer.from(buffer));
                console.log(`[ImageDownload] Successfully downloaded image: ${downloadFilename} (${buffer.byteLength} bytes)`);
            }
            catch (fetchError) {
                clearTimeout(timeoutId);
                if (fetchError instanceof Error && fetchError.name === 'AbortError') {
                    throw new common_1.HttpException('Image download timed out. The image URL may be unreachable or the server is too slow.', common_1.HttpStatus.REQUEST_TIMEOUT);
                }
                if (fetchError instanceof common_1.HttpException) {
                    throw fetchError;
                }
                const msg = fetchError instanceof Error ? fetchError.message : 'Failed to download image';
                console.error(`[ImageDownload] Error:`, fetchError);
                throw new common_1.HttpException(msg, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
            }
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : 'Failed to download image';
            console.error(`[ImageDownload] Error:`, error);
            const statusCode = error instanceof common_1.HttpException ? error.getStatus() : common_1.HttpStatus.INTERNAL_SERVER_ERROR;
            throw new common_1.HttpException(msg, statusCode);
        }
    }
};
exports.ImageDownloadController = ImageDownloadController;
__decorate([
    (0, common_1.Get)('download'),
    __param(0, (0, common_1.Query)('url')),
    __param(1, (0, common_1.Query)('filename')),
    __param(2, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], ImageDownloadController.prototype, "downloadImage", null);
exports.ImageDownloadController = ImageDownloadController = __decorate([
    (0, common_1.Controller)('ai/images')
], ImageDownloadController);
//# sourceMappingURL=image-download.controller.js.map