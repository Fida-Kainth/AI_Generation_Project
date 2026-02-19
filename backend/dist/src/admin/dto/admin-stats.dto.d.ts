export declare enum StatsPeriod {
    DAILY = "daily",
    WEEKLY = "weekly",
    MONTHLY = "monthly",
    YEARLY = "yearly"
}
export declare class AdminStatsQueryDto {
    startDate?: string;
    endDate?: string;
    period?: StatsPeriod;
}
export interface SystemHealthDto {
    database: {
        status: 'healthy' | 'degraded' | 'down';
        responseTime: number;
        connections: number;
    };
    services: {
        [key: string]: {
            status: 'healthy' | 'degraded' | 'down';
            responseTime?: number;
            lastCheck: Date;
        };
    };
    system: {
        cpu: number;
        memory: number;
        disk: number;
        uptime: number;
    };
}
