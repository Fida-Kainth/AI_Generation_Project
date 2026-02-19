"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var PythonScraperService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PythonScraperService = void 0;
const common_1 = require("@nestjs/common");
const child_process_1 = require("child_process");
const path_1 = require("path");
let PythonScraperService = PythonScraperService_1 = class PythonScraperService {
    constructor() {
        this.logger = new common_1.Logger(PythonScraperService_1.name);
        this.scriptsDir = (0, path_1.join)(__dirname, '..', '..', '..', '..');
        this.pythonCommand = process.platform === 'win32' ? 'py' : 'python3';
    }
    async runScraper(config, onProgress) {
        const scriptPath = this.getScriptPath(config.platform);
        this.logger.log(`Running ${config.platform} scraper with keyword: ${config.keyword}`);
        return new Promise((resolve, reject) => {
            const args = [
                scriptPath,
                '--api-key', config.groqApiKey,
                '--keyword', config.keyword,
                '--google-pages', config.googlePages.toString(),
                '--reply-limit', config.replyLimit.toString(),
                '--job-id', config.jobId,
                '--headless',
            ];
            const pythonProcess = (0, child_process_1.spawn)(this.pythonCommand, args, {
                cwd: this.scriptsDir,
                env: {
                    ...process.env,
                    PYTHONIOENCODING: 'utf-8',
                },
            });
            let outputData = '';
            let errorData = '';
            pythonProcess.stdout.on('data', (data) => {
                const chunk = data.toString();
                outputData += chunk;
                try {
                    const lines = chunk.split('\n');
                    for (const line of lines) {
                        if (line.startsWith('PROGRESS:')) {
                            const progressData = JSON.parse(line.substring(9));
                            if (onProgress) {
                                onProgress(progressData);
                            }
                        }
                    }
                }
                catch (err) {
                }
                this.logger.debug(`Python output: ${chunk}`);
            });
            pythonProcess.stderr.on('data', (data) => {
                errorData += data.toString();
                this.logger.warn(`Python error: ${data}`);
            });
            pythonProcess.on('close', (code) => {
                if (code === 0) {
                    try {
                        const lines = outputData.trim().split('\n');
                        let jsonResult = null;
                        for (let i = lines.length - 1; i >= Math.max(0, lines.length - 5); i--) {
                            try {
                                jsonResult = JSON.parse(lines[i]);
                                if (jsonResult && typeof jsonResult === 'object') {
                                    break;
                                }
                            }
                            catch {
                                continue;
                            }
                        }
                        if (jsonResult) {
                            resolve(jsonResult);
                        }
                        else {
                            resolve({
                                success: true,
                                output: outputData,
                                totalComments: 0,
                                totalReplies: 0
                            });
                        }
                    }
                    catch {
                        resolve({
                            success: true,
                            output: outputData,
                            totalComments: 0,
                            totalReplies: 0
                        });
                    }
                }
                else {
                    reject(new Error(`Python script exited with code ${code}: ${errorData}`));
                }
            });
            pythonProcess.on('error', (error) => {
                reject(error);
            });
        });
    }
    async runParallelScrapers(configs, onProgress) {
        this.logger.log(`Running ${configs.length} scrapers in parallel`);
        const scraperPromises = configs.map(async (config) => {
            try {
                const result = await this.runScraper(config, (progress) => {
                    if (onProgress) {
                        onProgress(config.platform, progress);
                    }
                });
                return { platform: config.platform, result, error: null };
            }
            catch (error) {
                this.logger.error(`Scraper failed for ${config.platform}:`, error);
                return {
                    platform: config.platform,
                    result: null,
                    error: error instanceof Error ? error.message : String(error)
                };
            }
        });
        const results = await Promise.all(scraperPromises);
        const resultMap = {};
        for (const { platform, result, error } of results) {
            resultMap[platform] = error ? { error } : result;
        }
        return resultMap;
    }
    getScriptPath(platform) {
        const scriptMap = {
            FACEBOOK: 'facebook_scraper.py',
            LINKEDIN: 'linkedin_scraper.py',
            REDDIT: 'reddit_scraper.py',
            TWITTER: 'twitter_scraper.py',
            INSTAGRAM: 'instagram_scraper.py',
            TIKTOK: 'tiktok_scraper.py',
        };
        const scriptName = scriptMap[platform.toUpperCase()];
        if (!scriptName) {
            throw new Error(`Unsupported platform: ${platform}`);
        }
        return (0, path_1.join)(this.scriptsDir, scriptName);
    }
    async checkPythonDependencies() {
        const requiredPackages = [
            'undetected-chromedriver',
            'selenium',
            'pandas',
            'groq',
            'pyperclip',
        ];
        try {
            const checkScript = `
import sys
try:
    import undetected_chromedriver
    import selenium
    import pandas
    import groq
    import pyperclip
    print("OK")
except ImportError as e:
    print(f"MISSING: {e}")
    sys.exit(1)
`;
            const result = await this.runPythonScript(checkScript);
            return { installed: true, missing: [] };
        }
        catch (error) {
            this.logger.error('Python dependencies check failed:', error);
            return { installed: false, missing: requiredPackages };
        }
    }
    runPythonScript(script) {
        return new Promise((resolve, reject) => {
            const pythonProcess = (0, child_process_1.spawn)(this.pythonCommand, ['-c', script]);
            let output = '';
            pythonProcess.stdout.on('data', (data) => {
                output += data.toString();
            });
            pythonProcess.on('close', (code) => {
                if (code === 0) {
                    resolve(output.trim());
                }
                else {
                    reject(new Error(`Script failed with code ${code}`));
                }
            });
        });
    }
    async setupChromeProfile() {
        const scriptPath = (0, path_1.join)(this.scriptsDir, 'setup_chrome_profile.py');
        this.logger.log('Starting Chrome profile setup');
        return new Promise((resolve, reject) => {
            const pythonProcess = (0, child_process_1.spawn)(this.pythonCommand, [scriptPath], {
                cwd: this.scriptsDir,
                detached: true,
            });
            let outputData = '';
            let errorData = '';
            pythonProcess.stdout.on('data', (data) => {
                const chunk = data.toString();
                outputData += chunk;
                this.logger.log(`Profile setup: ${chunk}`);
            });
            pythonProcess.stderr.on('data', (data) => {
                errorData += data.toString();
                this.logger.error(`Profile setup error: ${data.toString()}`);
            });
            setTimeout(() => {
                resolve({
                    started: true,
                    pid: pythonProcess.pid,
                    message: 'Chrome profile setup started'
                });
            }, 1000);
        });
    }
};
exports.PythonScraperService = PythonScraperService;
exports.PythonScraperService = PythonScraperService = PythonScraperService_1 = __decorate([
    (0, common_1.Injectable)()
], PythonScraperService);
//# sourceMappingURL=python-scraper.service.js.map