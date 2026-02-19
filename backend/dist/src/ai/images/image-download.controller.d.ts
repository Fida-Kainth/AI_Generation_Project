import { Response } from 'express';
export declare class ImageDownloadController {
    downloadImage(imageUrl: string, filename: string, res: Response): Promise<void>;
}
