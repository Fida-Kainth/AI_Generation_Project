export interface PythonScraperConfig {
    platform: string;
    keyword: string;
    googlePages: number;
    replyLimit: number;
    groqApiKey: string;
    jobId: string;
}
export interface ScraperProgress {
    status: string;
    progress: number;
    totalComments: number;
    totalReplies: number;
    message?: string;
}
export declare class PythonScraperService {
    private readonly logger;
    private readonly scriptsDir;
    private readonly pythonCommand;
    runScraper(config: PythonScraperConfig, onProgress?: (progress: ScraperProgress) => void): Promise<any>;
    runParallelScrapers(configs: PythonScraperConfig[], onProgress?: (platform: string, progress: ScraperProgress) => void): Promise<Record<string, any>>;
    private getScriptPath;
    checkPythonDependencies(): Promise<{
        installed: boolean;
        missing: string[];
    }>;
    private runPythonScript;
    setupChromeProfile(): Promise<any>;
}
