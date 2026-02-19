import { KeywordScannerService } from './keyword-scanner.service';
interface AuthRequest extends Request {
    user: {
        sub: string;
        userId?: string;
        email: string;
        role: string;
    };
}
export declare class KeywordScannerController {
    private readonly keywordScannerService;
    constructor(keywordScannerService: KeywordScannerService);
    scanKeyword(body: {
        keyword: string;
        platforms: string[];
    }, req: AuthRequest): Promise<{
        success: boolean;
        error: string;
        results: never[];
        totalResults: number;
        keyword?: undefined;
        platforms?: undefined;
    } | {
        success: boolean;
        keyword: string;
        platforms: string[];
        results: import("./keyword-scanner.service").KeywordResult[];
        totalResults: number;
        error?: undefined;
    }>;
    chat(body: {
        message: string;
        context: any;
    }, req: AuthRequest): Promise<{
        success: boolean;
        response: string;
    }>;
}
export {};
