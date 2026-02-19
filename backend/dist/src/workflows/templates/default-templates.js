"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEFAULT_WORKFLOW_TEMPLATES = void 0;
const queue_constants_1 = require("../../queue/queue.constants");
const workflows_constants_1 = require("../workflows.constants");
exports.DEFAULT_WORKFLOW_TEMPLATES = [
    {
        slug: workflows_constants_1.AUTOMATION_TEMPLATE_SLUGS.PRO,
        name: 'Pro Campaign Automation',
        plan: 'pro',
        description: 'Full automation pipeline for pro-tier campaigns. Generates keywords, content, creatives, social posts, outreach scripts, and analytics setup automatically.',
        metadata: {
            version: '1.0.0',
            createdBy: 'system',
        },
        steps: [
            {
                id: 'collect_keywords',
                name: 'Collect Keyword Intelligence',
                description: 'Research and store targeted keywords for the campaign.',
                queue: queue_constants_1.QueueName.KEYWORDS,
                jobName: 'keywords.generate',
            },
            {
                id: 'generate_long_form_content',
                name: 'Generate Long-form Content',
                description: 'Create cornerstone content using researched keywords.',
                queue: queue_constants_1.QueueName.CONTENT,
                jobName: 'content.generate',
                dependsOn: ['collect_keywords'],
            },
            {
                id: 'generate_creatives',
                name: 'Generate Visual Creatives',
                description: 'Produce campaign visuals informed by the business profile and content.',
                queue: queue_constants_1.QueueName.IMAGE,
                jobName: 'image.generate',
                dependsOn: ['generate_long_form_content'],
            },
            {
                id: 'prepare_social_calendar',
                name: 'Prepare Social Media Calendar',
                description: 'Create platform-specific posts and schedule recommendations.',
                queue: queue_constants_1.QueueName.SOCIAL,
                jobName: 'social.generate',
                dependsOn: ['collect_keywords', 'generate_long_form_content', 'generate_creatives'],
                payload: {
                    platforms: ['FACEBOOK', 'INSTAGRAM', 'LINKEDIN', 'TWITTER'],
                },
            },
            {
                id: 'launch_prospect_outreach',
                name: 'Launch Prospect Outreach',
                description: 'Craft outreach messaging for interested prospects based on keywords and content.',
                queue: queue_constants_1.QueueName.OUTREACH,
                jobName: 'outreach.execute',
                dependsOn: ['collect_keywords', 'generate_long_form_content'],
            },
            {
                id: 'setup_analytics',
                name: 'Setup Analytics & Monitoring',
                description: 'Create analytics plan and monitoring cadence for continuous optimization.',
                queue: queue_constants_1.QueueName.ANALYTICS,
                jobName: 'analytics.configure',
                dependsOn: ['collect_keywords', 'prepare_social_calendar'],
            },
        ],
    },
];
//# sourceMappingURL=default-templates.js.map