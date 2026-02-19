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
var WorkflowsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkflowsService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
const queue_service_1 = require("../queue/queue.service");
const queue_constants_1 = require("../queue/queue.constants");
const workflows_constants_1 = require("./workflows.constants");
const default_templates_1 = require("./templates/default-templates");
const ai_service_1 = require("../ai/ai.service");
const seo_service_1 = require("../ai/seo/seo.service");
const image_generation_service_1 = require("../ai/images/image-generation.service");
const social_automation_service_1 = require("../ai/social-media/social-automation.service");
const linkedin_service_1 = require("../integrations/social/linkedin.service");
const instagram_service_1 = require("../integrations/social/instagram.service");
const twitter_service_1 = require("../integrations/social/twitter.service");
const facebook_service_1 = require("../integrations/social/facebook.service");
const notifications_service_1 = require("../notifications/notifications.service");
let WorkflowsService = WorkflowsService_1 = class WorkflowsService {
    constructor(prisma, queue, aiService, seoService, imageService, socialAutomation, linkedinService, instagramService, twitterService, facebookService, notifications) {
        this.prisma = prisma;
        this.queue = queue;
        this.aiService = aiService;
        this.seoService = seoService;
        this.imageService = imageService;
        this.socialAutomation = socialAutomation;
        this.linkedinService = linkedinService;
        this.instagramService = instagramService;
        this.twitterService = twitterService;
        this.facebookService = facebookService;
        this.notifications = notifications;
        this.logger = new common_1.Logger(WorkflowsService_1.name);
    }
    async onModuleInit() {
        try {
            await this.syncTemplates();
        }
        catch (error) {
            this.logger.error(`Failed to sync workflow templates: ${error?.message}`, error?.stack);
        }
    }
    async startCampaignAutomation(input) {
        try {
            const template = await this.resolveTemplate(input.plan);
            if (!template) {
                this.logger.warn(`No workflow template found for plan "${input.plan}". Skipping automation for campaign ${input.campaignId}`);
                return null;
            }
            const existingRun = await this.prisma.workflowRun.findFirst({
                where: {
                    campaignId: input.campaignId,
                    status: {
                        in: [client_1.WorkflowRunStatus.PENDING, client_1.WorkflowRunStatus.ACTIVE, client_1.WorkflowRunStatus.PAUSED],
                    },
                },
            });
            if (existingRun) {
                this.logger.log(`Existing workflow run ${existingRun.id} found for campaign ${input.campaignId}. Reusing run.`);
                return existingRun;
            }
            const metadata = {
                plan: input.plan,
                goals: input.goals ?? [],
                focusKeywords: input.focusKeywords ?? [],
                businessProfile: input.businessProfile ?? null,
                audienceProfile: input.audienceProfile ?? null,
            };
            const run = await this.prisma.workflowRun.create({
                data: {
                    campaignId: input.campaignId,
                    userId: input.userId,
                    templateId: template.id,
                    status: client_1.WorkflowRunStatus.PENDING,
                    progress: 0,
                    metadata: this.ensureJsonInput(metadata),
                },
            });
            const steps = template.steps ?? [];
            if (!steps.length) {
                this.logger.warn(`Template "${template.slug}" has no steps defined. Marking workflow ${run.id} as completed.`);
                await this.prisma.workflowRun.update({
                    where: { id: run.id },
                    data: {
                        status: client_1.WorkflowRunStatus.COMPLETED,
                        progress: 1,
                        startedAt: new Date(),
                        completedAt: new Date(),
                    },
                });
                return run;
            }
            await this.prisma.$transaction(steps.map((step) => this.prisma.workflowJob.create({
                data: {
                    runId: run.id,
                    stepId: step.id,
                    queueName: step.queue,
                    jobName: step.jobName,
                    status: client_1.WorkflowJobStatus.PENDING,
                    maxAttempts: step.payload?.maxAttempts ?? null,
                    payload: step.payload ?? {},
                    metadata: {
                        stepId: step.id,
                        name: step.name,
                        description: step.description,
                        dependsOn: step.dependsOn ?? [],
                        continueOnFail: step.continueOnFail ?? false,
                    },
                },
            })));
            await this.queue.addJob(queue_constants_1.QueueName.WORKFLOW, workflows_constants_1.WORKFLOW_JOB_NAMES.DISPATCH, {
                runId: run.id,
                reason: 'initial',
            });
            this.logger.log(`Started automation workflow ${run.id} for campaign ${input.campaignId} using template "${template.slug}".`);
            return run;
        }
        catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to start automation for campaign ${input.campaignId}: ${message}`, error instanceof Error ? error.stack : undefined);
            return null;
        }
    }
    async dispatchWorkflow(payload) {
        const run = await this.prisma.workflowRun.findUnique({
            where: { id: payload.runId },
            include: { jobs: true },
        });
        if (!run) {
            this.logger.warn(`Workflow run ${payload.runId} not found. Skipping dispatch.`);
            return;
        }
        if (run.status === client_1.WorkflowRunStatus.PAUSED) {
            this.logger.debug(`Workflow run ${run.id} is paused. Dispatch deferred until resume.`);
            return;
        }
        const completedStatuses = new Set([
            client_1.WorkflowRunStatus.CANCELLED,
            client_1.WorkflowRunStatus.COMPLETED,
            client_1.WorkflowRunStatus.FAILED,
        ]);
        if (completedStatuses.has(run.status)) {
            this.logger.debug(`Workflow run ${run.id} is ${run.status}. No dispatch required.`);
            return;
        }
        if (run.status === client_1.WorkflowRunStatus.PENDING) {
            await this.prisma.workflowRun.update({
                where: { id: run.id },
                data: {
                    status: client_1.WorkflowRunStatus.ACTIVE,
                    startedAt: run.startedAt ?? new Date(),
                },
            });
        }
        const jobByStepId = new Map();
        run.jobs.forEach((job) => {
            const meta = (job.metadata ?? {});
            const stepId = meta.stepId ?? job.id;
            jobByStepId.set(stepId, job);
        });
        const readyJobs = run.jobs.filter((job) => {
            if (job.status !== client_1.WorkflowJobStatus.PENDING) {
                return false;
            }
            const meta = (job.metadata ?? {});
            const dependsOn = Array.isArray(meta.dependsOn) ? meta.dependsOn : [];
            return dependsOn.every((dependencyId) => {
                const dependencyJob = jobByStepId.get(dependencyId);
                return dependencyJob?.status === client_1.WorkflowJobStatus.COMPLETED;
            });
        });
        if (!readyJobs.length) {
            await this.finalizeRunIfComplete(run.id);
            return;
        }
        const now = new Date();
        await this.prisma.$transaction(readyJobs.map((job) => this.prisma.workflowJob.update({
            where: { id: job.id },
            data: {
                status: client_1.WorkflowJobStatus.QUEUED,
                scheduledFor: now,
            },
        })));
        for (const job of readyJobs) {
            const meta = (job.metadata ?? {});
            const queuePayload = {
                runId: run.id,
                jobId: job.id,
                stepId: meta.stepId ?? job.id,
                queue: job.queueName ?? queue_constants_1.QueueName.KEYWORDS,
                jobName: job.jobName ?? 'unknown',
                payload: (job.payload ?? {}),
                continueOnFail: Boolean(meta.continueOnFail),
            };
            if (!job.queueName || !job.jobName) {
                throw new Error(`Job ${job.id} is missing required queueName or jobName`);
            }
            await this.queue.addJob(job.queueName, job.jobName, queuePayload);
            this.logger.debug(`Queued job ${job.jobName} (${job.id}) in queue "${job.queueName}" for workflow ${run.id}.`);
        }
    }
    async processKeywordJob(payload) {
        await this.markJobRunning(payload);
        try {
            const context = await this.getWorkflowContext(payload.runId);
            if (!context.campaign) {
                throw new Error('Campaign is required for keyword research workflow');
            }
            const campaign = context.campaign;
            const topic = campaign.description ||
                context.businessProfile?.primaryProductOrService ||
                campaign.name;
            const keywordResults = await this.seoService.researchKeywords(topic);
            const keywords = keywordResults.map((item) => item.keyword);
            await Promise.all(keywordResults.map((item) => this.prisma.campaignKeyword.upsert({
                where: {
                    campaignId_keyword: {
                        campaignId: campaign.id,
                        keyword: item.keyword,
                    },
                },
                update: {
                    score: item.difficulty,
                    searchVolume: item.volume,
                    competition: this.parseCompetitionScore(item.competition),
                    costPerClick: item.cpc,
                    metadata: this.ensureJsonInput({ trends: item.trends }),
                    status: client_1.CampaignKeywordStatus.COMPLETED,
                },
                create: {
                    campaignId: campaign.id,
                    keyword: item.keyword,
                    score: item.difficulty,
                    searchVolume: item.volume,
                    competition: this.parseCompetitionScore(item.competition),
                    costPerClick: item.cpc,
                    metadata: this.ensureJsonInput({ trends: item.trends }),
                    status: client_1.CampaignKeywordStatus.COMPLETED,
                },
            })));
            await this.mergeRunMetadata(context.runId, {
                focusKeywords: this.mergeUniqueStrings(context.focusKeywords, keywords, 15),
            });
            await this.markJobCompleted(payload, {
                keywordsGenerated: keywords.length,
                keywords,
            });
        }
        catch (error) {
            await this.handleJobFailure(payload, error);
        }
    }
    async processContentJob(payload) {
        await this.markJobRunning(payload);
        try {
            const context = await this.getWorkflowContext(payload.runId);
            if (!context.campaign) {
                throw new Error('Campaign is required for content generation workflow');
            }
            const campaign = context.campaign;
            const focusKeywords = context.focusKeywords.length > 0
                ? context.focusKeywords
                : await this.getTopKeywords(campaign.id);
            const topic = campaign.description || focusKeywords[0] || `${campaign.name} campaign`;
            const result = await this.aiService.generateBlogPost(context.user.id, topic, {
                keywords: focusKeywords,
                tone: context.businessProfile?.brandVoice ?? 'professional',
                campaignId: campaign.id,
            });
            const contentId = result.data?.id;
            if (contentId) {
                await this.prisma.campaignAsset.create({
                    data: {
                        campaignId: campaign.id,
                        userId: context.user.id,
                        assetType: client_1.CampaignAssetType.CONTENT,
                        sourceType: 'AI_CONTENT',
                        sourceId: contentId,
                        title: result.data?.title ?? `${campaign.name} long-form content`,
                        status: client_1.CampaignAssetStatus.READY,
                        metadata: this.ensureJsonInput({
                            keywords: focusKeywords,
                            prompt: result.data?.prompt,
                            tokensUsed: result.usage?.tokensUsed ?? 0,
                            cost: result.usage?.cost ?? 0,
                        }),
                    },
                });
            }
            await this.markJobCompleted(payload, {
                contentId,
                tokensUsed: result.usage?.tokensUsed,
                cost: result.usage?.cost,
            });
        }
        catch (error) {
            await this.handleJobFailure(payload, error);
        }
    }
    async processImageJob(payload) {
        await this.markJobRunning(payload);
        try {
            const context = await this.getWorkflowContext(payload.runId);
            if (!context.campaign) {
                throw new Error('Campaign is required for image generation workflow');
            }
            const campaign = context.campaign;
            const focusKeywords = context.focusKeywords.length > 0
                ? context.focusKeywords
                : await this.getTopKeywords(campaign.id);
            const promptParts = [
                `Marketing campaign visuals for ${context.businessProfile?.companyName ?? campaign.name}`,
            ];
            if (context.businessProfile?.industry) {
                promptParts.push(`Industry: ${context.businessProfile.industry}`);
            }
            if (context.audienceProfile?.description) {
                promptParts.push(`Target audience: ${context.audienceProfile.description}`);
            }
            if (focusKeywords.length) {
                promptParts.push(`Highlight concepts: ${focusKeywords.slice(0, 5).join(', ')}`);
            }
            if (context.businessProfile?.brandVoice) {
                promptParts.push(`Brand tone: ${context.businessProfile.brandVoice}`);
            }
            const prompt = promptParts.join('. ');
            const imageResult = await this.imageService.generateImages(prompt, {
                n: 3,
                size: '1024x1024',
            });
            const assets = await Promise.all((imageResult.images ?? []).map((image, index) => this.prisma.campaignAsset.create({
                data: {
                    campaignId: campaign.id,
                    userId: context.user.id,
                    assetType: client_1.CampaignAssetType.IMAGE,
                    sourceType: 'AI_IMAGE',
                    sourceId: image.url ?? image.b64_json ?? undefined,
                    title: `${campaign.name} creative ${index + 1}`,
                    url: image.url,
                    status: client_1.CampaignAssetStatus.READY,
                    metadata: this.ensureJsonInput({
                        prompt,
                        revisedPrompt: image.revised_prompt,
                        tokensUsed: imageResult.tokensUsed,
                        cost: imageResult.cost,
                    }),
                },
            })));
            await this.markJobCompleted(payload, {
                prompt,
                generatedImages: assets.length,
            });
        }
        catch (error) {
            await this.handleJobFailure(payload, error);
        }
    }
    async processSocialJob(payload) {
        await this.markJobRunning(payload);
        try {
            const context = await this.getWorkflowContext(payload.runId);
            if (!context.campaign) {
                throw new Error('Campaign is required for social media workflow');
            }
            const campaign = context.campaign;
            const focusKeywords = context.focusKeywords.length > 0
                ? context.focusKeywords
                : await this.getTopKeywords(campaign.id);
            const platforms = Array.isArray(payload.payload?.platforms)
                ? payload.payload.platforms
                : ['FACEBOOK', 'INSTAGRAM', 'LINKEDIN'];
            const generated = [];
            const scheduledPosts = [];
            for (const platform of platforms) {
                const response = await this.aiService.generateSocialContent(context.user.id, platform, campaign.id, {
                    campaignId: campaign.id,
                    keywords: focusKeywords,
                    goals: context.goals,
                    tone: context.businessProfile?.brandVoice ?? 'engaging',
                    scheduledAt: null,
                });
                if (response.success && response.data) {
                    generated.push(platform);
                    scheduledPosts.push({ platform, postId: response.data.id });
                    await this.prisma.campaignAsset.create({
                        data: {
                            campaignId: campaign.id,
                            userId: context.user.id,
                            assetType: client_1.CampaignAssetType.SOCIAL_POST,
                            sourceType: 'SOCIAL_POST',
                            sourceId: response.data.id,
                            title: `${platform} post`,
                            status: client_1.CampaignAssetStatus.READY,
                            metadata: this.ensureJsonInput({
                                platform,
                                keywords: focusKeywords,
                                engagement: response.engagement,
                            }),
                        },
                    });
                }
            }
            const scheduledResults = await this.scheduleSocialPublications(context, scheduledPosts);
            await this.markJobCompleted(payload, {
                platformsGenerated: generated,
                scheduled: scheduledResults,
            });
        }
        catch (error) {
            await this.handleJobFailure(payload, error);
        }
    }
    async scheduleSocialPublications(context, posts) {
        if (!posts.length) {
            return [];
        }
        const summaries = [];
        for (const { platform, postId } of posts) {
            const post = await this.prisma.socialPost.findUnique({
                where: { id: postId },
                include: { campaign: true },
            });
            if (!post) {
                summaries.push({
                    platform,
                    accountsScheduled: 0,
                    postId,
                    scheduledAt: null,
                });
                continue;
            }
            const accounts = await this.prisma.socialMediaAccount.findMany({
                where: {
                    userId: context.user.id,
                    platform: platform,
                    isActive: true,
                },
            });
            if (accounts.length === 0) {
                this.logger.warn(`No connected ${platform} accounts for user ${context.user.id}. Post ${postId} remains in draft.`);
                summaries.push({
                    platform,
                    accountsScheduled: 0,
                    postId,
                    scheduledAt: null,
                });
                continue;
            }
            const optimal = await this.socialAutomation.getOptimalPostingTime(context.user.id, platform);
            const scheduledDate = optimal?.datetime ?? new Date();
            const delay = Math.max(scheduledDate.getTime() - Date.now(), 0);
            await this.prisma.socialPost.update({
                where: { id: postId },
                data: {
                    scheduledAt: scheduledDate,
                    autoScheduled: true,
                    status: client_1.PostStatus.SCHEDULED,
                    performanceData: this.ensureJsonInput({
                        ...post.performanceData,
                        scheduledByWorkflow: context.runId,
                        scheduledReasoning: optimal?.reasoning,
                    }),
                },
            });
            for (const account of accounts) {
                const stepId = `publish.${platform.toLowerCase()}.${account.id}.${postId}`;
                const job = await this.prisma.workflowJob.create({
                    data: {
                        runId: context.runId,
                        stepId: stepId,
                        queueName: queue_constants_1.QueueName.SOCIAL,
                        jobName: 'social.publish',
                        status: client_1.WorkflowJobStatus.QUEUED,
                        scheduledFor: scheduledDate,
                        metadata: this.ensureJsonInput({
                            stepId,
                            platform,
                            accountId: account.id,
                            accountUsername: account.username,
                            continueOnFail: true,
                        }),
                        payload: this.ensureJsonInput({
                            platform,
                            postId,
                            accountId: account.id,
                        }),
                    },
                });
                await this.queue.addJob(queue_constants_1.QueueName.SOCIAL, 'social.publish', {
                    runId: context.runId,
                    jobId: job.id,
                    stepId,
                    queue: queue_constants_1.QueueName.SOCIAL,
                    jobName: 'social.publish',
                    payload: {
                        platform,
                        postId,
                        accountId: account.id,
                    },
                    continueOnFail: true,
                    postId,
                    accountId: account.id,
                    scheduledAt: scheduledDate.toISOString(),
                }, {
                    delay,
                });
            }
            summaries.push({
                platform,
                accountsScheduled: accounts.length,
                postId,
                scheduledAt: scheduledDate.toISOString(),
            });
            await this.updateRunProgress(context.runId);
        }
        return summaries;
    }
    async processSocialPublishJob(payload) {
        await this.markJobRunning(payload);
        try {
            const [post, account, run] = await Promise.all([
                this.prisma.socialPost.findUnique({
                    where: { id: payload.postId },
                    include: {
                        user: true,
                        campaign: true,
                    },
                }),
                this.prisma.socialMediaAccount.findUnique({
                    where: { id: payload.accountId },
                }),
                this.prisma.workflowRun.findUnique({
                    where: { id: payload.runId },
                    include: { campaign: true, user: true, jobs: true },
                }),
            ]);
            if (!post) {
                throw new Error(`Social post ${payload.postId} not found`);
            }
            if (!account) {
                throw new Error(`Social media account ${payload.accountId} not found`);
            }
            if (!account.accessToken) {
                throw new Error(`No access token stored for account ${payload.accountId}`);
            }
            if (!account.platformUserId) {
                throw new Error(`Account ${payload.accountId} is missing platform user identifier`);
            }
            const platform = account.platform;
            const postText = this.buildSocialPostText(post);
            const mediaUrls = this.parseMediaUrls(post.mediaUrls);
            let publishResponse;
            switch (platform) {
                case 'LINKEDIN': {
                    const authorUrn = this.buildLinkedInAuthorUrn(account.platformUserId);
                    publishResponse = await this.linkedinService.publishPost(account.accessToken, {
                        authorUrn,
                        text: postText,
                        media: mediaUrls.length > 0
                            ? mediaUrls.map((url) => ({
                                media: url,
                                status: 'READY',
                                description: post.caption ?? undefined,
                                title: post.campaignId ? post.campaignId : undefined,
                            }))
                            : undefined,
                        visibility: 'PUBLIC',
                    });
                    break;
                }
                case 'FACEBOOK': {
                    publishResponse = await this.facebookService.publishPagePost(account.accessToken, account.platformUserId, {
                        message: postText,
                        imageUrl: mediaUrls[0],
                        scheduledPublishTime: payload.scheduledAt ? new Date(payload.scheduledAt) : undefined,
                    });
                    break;
                }
                case 'INSTAGRAM': {
                    if (mediaUrls.length === 0) {
                        throw new Error('Instagram posts require at least one media asset');
                    }
                    publishResponse = await this.instagramService.publishPost(account.accessToken, account.platformUserId, {
                        caption: postText,
                        imageUrl: mediaUrls[0],
                        scheduledPublishTime: payload.scheduledAt ? new Date(payload.scheduledAt) : undefined,
                    });
                    break;
                }
                case 'TWITTER': {
                    publishResponse = await this.twitterService.postTweet(postText, {});
                    break;
                }
                default:
                    throw new Error(`Unsupported platform ${platform} for automated publishing`);
            }
            const platformPostId = publishResponse?.id ||
                publishResponse?.post_id ||
                publishResponse?.postId ||
                publishResponse?.updateUrl ||
                publishResponse?.tweetId ||
                null;
            await this.prisma.socialPost.update({
                where: { id: post.id },
                data: {
                    status: client_1.PostStatus.PUBLISHED,
                    postedAt: new Date(),
                    platformPostId,
                    performanceData: this.ensureJsonInput({
                        ...post.performanceData,
                        publishedAt: new Date().toISOString(),
                        publishedViaAccount: account.username,
                        publishResponse,
                    }),
                },
            });
            await this.markJobCompleted(payload, {
                platform,
                accountId: account.id,
                postId: post.id,
                platformPostId,
            });
            if (run) {
                await this.notifications.notifyWorkflowUpdate({
                    runId: payload.runId,
                    jobId: payload.jobId,
                    campaignName: run.campaign?.name,
                    userEmail: run.user?.email,
                    message: `Published ${platform} post for campaign ${run.campaign?.name ?? ''}`,
                    severity: 'info',
                });
            }
        }
        catch (error) {
            await this.handleJobFailure(payload, error);
        }
    }
    buildSocialPostText(post) {
        const sections = [];
        if (post.content) {
            sections.push(post.content.trim());
        }
        if (post.caption && post.caption.trim().length > 0) {
            sections.push(post.caption.trim());
        }
        if (post.hashtags) {
            const tags = post.hashtags
                .split(/\s+/)
                .map((tag) => tag.trim())
                .filter(Boolean)
                .map((tag) => (tag.startsWith('#') ? tag : `#${tag}`));
            if (tags.length > 0) {
                sections.push(tags.join(' '));
            }
        }
        return sections.join('\n\n').trim();
    }
    parseMediaUrls(mediaUrls) {
        if (!mediaUrls) {
            return [];
        }
        return mediaUrls
            .split(',')
            .map((url) => url.trim())
            .filter((url) => url.length > 0);
    }
    buildLinkedInAuthorUrn(platformUserId) {
        if (!platformUserId) {
            throw new Error('LinkedIn account is missing platform user identifier');
        }
        const trimmed = platformUserId.trim();
        if (trimmed.startsWith('urn:')) {
            return trimmed;
        }
        if (/^\d+$/.test(trimmed)) {
            return `urn:li:organization:${trimmed}`;
        }
        return `urn:li:organization:${trimmed}`;
    }
    async processOutreachJob(payload) {
        await this.markJobRunning(payload);
        try {
            const context = await this.getWorkflowContext(payload.runId);
            if (!context.campaign) {
                throw new Error('Campaign is required for outreach workflow');
            }
            const campaign = context.campaign;
            const focusKeywords = context.focusKeywords.length > 0
                ? context.focusKeywords
                : await this.getTopKeywords(campaign.id);
            const prospectMessage = await this.aiService.generateEmailContent(context.user.id, 'prospecting outreach', 'qualified lead', {
                campaignId: campaign.id,
                keywords: focusKeywords,
                tone: context.businessProfile?.brandVoice ?? 'consultative',
                offers: context.goals,
            });
            const asset = await this.prisma.campaignAsset.create({
                data: {
                    campaignId: campaign.id,
                    userId: context.user.id,
                    assetType: client_1.CampaignAssetType.DOCUMENT,
                    sourceType: 'AI_EMAIL',
                    sourceId: prospectMessage.data?.id,
                    title: `${campaign.name} outreach sequence`,
                    status: client_1.CampaignAssetStatus.READY,
                    metadata: this.ensureJsonInput({
                        purpose: 'outreach',
                        keywords: focusKeywords,
                        tokensUsed: prospectMessage.usage?.tokensUsed,
                        cost: prospectMessage.usage?.cost,
                        rawContent: prospectMessage.data?.content,
                    }),
                },
            });
            await this.markJobCompleted(payload, {
                outreachAssetId: asset.id,
            });
        }
        catch (error) {
            await this.handleJobFailure(payload, error);
        }
    }
    async processAnalyticsJob(payload) {
        await this.markJobRunning(payload);
        try {
            const context = await this.getWorkflowContext(payload.runId);
            if (!context.campaign) {
                throw new Error('Campaign is required for analytics workflow');
            }
            const campaign = context.campaign;
            const analytics = await this.aiService.getAnalytics(context.user.id, campaign.id);
            const asset = await this.prisma.campaignAsset.create({
                data: {
                    campaignId: campaign.id,
                    userId: context.user.id,
                    assetType: client_1.CampaignAssetType.DATASET,
                    sourceType: 'AI_ANALYTICS',
                    title: `${campaign.name} analytics setup`,
                    status: client_1.CampaignAssetStatus.READY,
                    metadata: this.ensureJsonInput({
                        analytics,
                        configuredAt: new Date().toISOString(),
                    }),
                },
            });
            await this.markJobCompleted(payload, {
                analyticsAssetId: asset.id,
            });
        }
        catch (error) {
            await this.handleJobFailure(payload, error);
        }
    }
    async listRuns(user, status) {
        const where = {};
        if (!this.isAdmin(user)) {
            where.userId = user.sub;
        }
        if (status) {
            where.status = status;
        }
        const runs = await this.prisma.workflowRun.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            take: 50,
            include: {
                campaign: { select: { id: true, name: true } },
                jobs: {
                    select: {
                        id: true,
                        status: true,
                        jobName: true,
                        queueName: true,
                        createdAt: true,
                        updatedAt: true,
                    },
                },
            },
        });
        return runs.map((run) => {
            const totalJobs = run.jobs.length;
            const failedJobs = run.jobs.filter((job) => job.status === client_1.WorkflowJobStatus.FAILED).length;
            const queuedJobs = run.jobs.filter((job) => job.status === client_1.WorkflowJobStatus.QUEUED).length;
            return {
                id: run.id,
                status: run.status,
                progress: run.progress ?? 0,
                startedAt: run.startedAt,
                completedAt: run.completedAt,
                pausedAt: run.pausedAt,
                campaign: run.campaign,
                templateId: run.templateId,
                totalJobs,
                failedJobs,
                queuedJobs,
                metadata: run.metadata,
                createdAt: run.createdAt,
            };
        });
    }
    async getRunById(runId, user) {
        const run = await this.prisma.workflowRun.findUnique({
            where: { id: runId },
            include: {
                campaign: { select: { id: true, name: true } },
                user: { select: { id: true, email: true } },
                jobs: {
                    orderBy: { createdAt: 'asc' },
                },
            },
        });
        if (!run) {
            throw new common_1.NotFoundException(`Workflow run ${runId} not found`);
        }
        this.ensureRunAccess(run, user);
        return run;
    }
    async pauseRun(runId, user) {
        const run = await this.prisma.workflowRun.findUnique({ where: { id: runId } });
        if (!run) {
            throw new common_1.NotFoundException(`Workflow run ${runId} not found`);
        }
        this.ensureRunAccess(run, user);
        if (run.status === client_1.WorkflowRunStatus.COMPLETED ||
            run.status === client_1.WorkflowRunStatus.CANCELLED ||
            run.status === client_1.WorkflowRunStatus.FAILED) {
            throw new common_1.ForbiddenException('Cannot pause a terminal workflow run');
        }
        return this.prisma.workflowRun.update({
            where: { id: runId },
            data: {
                status: client_1.WorkflowRunStatus.PAUSED,
                pausedAt: new Date(),
            },
        });
    }
    async resumeRun(runId, user) {
        const run = await this.prisma.workflowRun.findUnique({ where: { id: runId } });
        if (!run) {
            throw new common_1.NotFoundException(`Workflow run ${runId} not found`);
        }
        this.ensureRunAccess(run, user);
        if (run.status !== client_1.WorkflowRunStatus.PAUSED) {
            throw new common_1.ForbiddenException('Only paused workflows can be resumed');
        }
        const updated = await this.prisma.workflowRun.update({
            where: { id: runId },
            data: {
                status: client_1.WorkflowRunStatus.ACTIVE,
                pausedAt: null,
                startedAt: run.startedAt ?? new Date(),
            },
        });
        try {
            await this.queue.addJob(queue_constants_1.QueueName.WORKFLOW, workflows_constants_1.WORKFLOW_JOB_NAMES.DISPATCH, {
                runId,
                reason: 'manual',
            });
            this.logger.log(`Successfully queued dispatch job for workflow run ${runId}`);
        }
        catch (error) {
            this.logger.error(`Failed to queue dispatch job for workflow run ${runId}: ${error instanceof Error ? error.message : String(error)}`, error instanceof Error ? error.stack : undefined);
        }
        return updated;
    }
    async retryJob(jobId, user) {
        const job = await this.prisma.workflowJob.findUnique({
            where: { id: jobId },
            include: {
                run: true,
            },
        });
        if (!job || !job.run) {
            throw new common_1.NotFoundException(`Workflow job ${jobId} not found`);
        }
        this.ensureRunAccess(job.run, user);
        if (job.status !== client_1.WorkflowJobStatus.FAILED &&
            job.status !== client_1.WorkflowJobStatus.CANCELLED &&
            job.status !== client_1.WorkflowJobStatus.SKIPPED) {
            throw new common_1.ForbiddenException('Only failed, cancelled, or skipped jobs can be retried');
        }
        const metadata = (job.metadata ?? {});
        const payloadData = job.payload && typeof job.payload === 'object'
            ? job.payload
            : {};
        const stepId = metadata.stepId ?? job.id;
        const continueOnFail = Boolean(metadata.continueOnFail);
        const updatedJob = await this.prisma.workflowJob.update({
            where: { id: job.id },
            data: {
                status: client_1.WorkflowJobStatus.QUEUED,
                errorMessage: null,
                startedAt: null,
                completedAt: null,
                failedAt: null,
                scheduledFor: new Date(),
                attempts: 0,
            },
        });
        if (!job.queueName || !job.jobName) {
            throw new Error(`Job ${job.id} is missing required queueName or jobName for retry`);
        }
        try {
            await this.queue.addJob(job.queueName, job.jobName, {
                runId: job.runId,
                jobId: job.id,
                stepId,
                queue: job.queueName,
                jobName: job.jobName,
                payload: payloadData,
                continueOnFail,
            }, {
                delay: 0,
            });
            this.logger.log(`Successfully queued retry job ${job.id} for workflow run ${job.runId}`);
        }
        catch (error) {
            this.logger.error(`Failed to queue retry job ${job.id} for workflow run ${job.runId}: ${error instanceof Error ? error.message : String(error)}`, error instanceof Error ? error.stack : undefined);
            await this.prisma.workflowJob.update({
                where: { id: job.id },
                data: {
                    status: client_1.WorkflowJobStatus.FAILED,
                    errorMessage: `Failed to queue job: ${error instanceof Error ? error.message : String(error)}`,
                    failedAt: new Date(),
                },
            });
            throw new common_1.InternalServerErrorException(`Failed to queue retry job: ${error instanceof Error ? error.message : String(error)}`);
        }
        await this.updateRunProgress(job.runId);
        return updatedJob;
    }
    ensureRunAccess(run, user) {
        if (!user) {
            throw new common_1.ForbiddenException('Authentication required');
        }
        if (this.isAdmin(user)) {
            return;
        }
        if (run.userId !== user.sub) {
            throw new common_1.ForbiddenException('You do not have access to this workflow');
        }
    }
    isAdmin(user) {
        return user?.role === 'ADMIN';
    }
    async syncTemplates() {
        await Promise.all(default_templates_1.DEFAULT_WORKFLOW_TEMPLATES.map((template) => this.prisma.campaignWorkflowTemplate.upsert({
            where: { slug: template.slug },
            update: {
                name: template.name,
                description: template.description,
                plan: template.plan,
                isActive: true,
                steps: this.ensureJsonInput(template.steps),
                metadata: this.ensureJsonInput(template.metadata),
            },
            create: {
                slug: template.slug,
                name: template.name,
                description: template.description,
                plan: template.plan,
                steps: this.ensureJsonInput(template.steps),
                metadata: this.ensureJsonInput(template.metadata),
            },
        })));
    }
    async resolveTemplate(plan) {
        if (!plan) {
            return this.prisma.campaignWorkflowTemplate.findFirst({
                where: { slug: workflows_constants_1.AUTOMATION_TEMPLATE_SLUGS.PRO, isActive: true },
            });
        }
        const template = await this.prisma.campaignWorkflowTemplate.findFirst({
            where: {
                isActive: true,
                OR: [{ plan: plan.toLowerCase() }, { slug: plan.toLowerCase() }],
            },
        });
        if (template) {
            return template;
        }
        return this.prisma.campaignWorkflowTemplate.findFirst({
            where: { slug: workflows_constants_1.AUTOMATION_TEMPLATE_SLUGS.PRO, isActive: true },
        });
    }
    async getWorkflowContext(runId) {
        const run = await this.prisma.workflowRun.findUnique({
            where: { id: runId },
            include: {
                campaign: true,
                user: true,
                jobs: true,
            },
        });
        if (!run) {
            throw new Error(`Workflow run ${runId} not found`);
        }
        const metadata = (run.metadata ?? {}) || {};
        return {
            runId,
            campaign: run.campaign ? {
                id: run.campaign.id,
                name: run.campaign.name,
                type: run.campaign.type,
                plan: run.campaign.plan ?? null,
                description: run.campaign.description,
                settings: run.campaign.settings,
            } : null,
            user: {
                id: run.user.id,
                email: run.user.email,
                name: run.user.name,
                company: run.user.company,
            },
            goals: Array.isArray(metadata.goals) ? metadata.goals : [],
            focusKeywords: Array.isArray(metadata.focusKeywords) ? metadata.focusKeywords : [],
            businessProfile: metadata.businessProfile ?? undefined,
            audienceProfile: metadata.audienceProfile ?? undefined,
        };
    }
    async mergeRunMetadata(runId, updates) {
        const run = await this.prisma.workflowRun.findUnique({
            where: { id: runId },
            select: { metadata: true },
        });
        const existing = (run?.metadata ?? {}) || {};
        const merged = {
            ...existing,
            ...updates,
        };
        await this.prisma.workflowRun.update({
            where: { id: runId },
            data: {
                metadata: this.ensureJsonInput(merged),
            },
        });
    }
    mergeUniqueStrings(base, additions, limit) {
        const seen = new Set();
        const merged = [];
        for (const value of [...base, ...additions]) {
            const normalized = value.trim();
            if (!normalized)
                continue;
            if (seen.has(normalized.toLowerCase()))
                continue;
            seen.add(normalized.toLowerCase());
            merged.push(normalized);
            if (limit && merged.length >= limit)
                break;
        }
        return merged;
    }
    parseCompetitionScore(value) {
        if (typeof value === 'number') {
            return value;
        }
        if (typeof value === 'string') {
            const normalized = value.toLowerCase();
            if (normalized.includes('high'))
                return 0.85;
            if (normalized.includes('medium'))
                return 0.6;
            if (normalized.includes('low'))
                return 0.3;
            const parsed = Number.parseFloat(normalized);
            if (!Number.isNaN(parsed)) {
                return parsed;
            }
        }
        return null;
    }
    ensureJsonInput(value) {
        if (value === undefined || value === null) {
            return client_1.Prisma.JsonNull;
        }
        if (value instanceof Date) {
            return value.toISOString();
        }
        if (Array.isArray(value)) {
            return value.map((item) => item instanceof Date ? item.toISOString() : item);
        }
        if (typeof value === 'object') {
            const transformed = {};
            for (const [key, val] of Object.entries(value)) {
                if (val instanceof Date) {
                    transformed[key] = val.toISOString();
                }
                else if (Array.isArray(val)) {
                    transformed[key] = val.map((entry) => entry instanceof Date ? entry.toISOString() : entry);
                }
                else {
                    transformed[key] = val;
                }
            }
            return transformed;
        }
        return value;
    }
    async markJobRunning(payload) {
        await this.prisma.workflowJob.update({
            where: { id: payload.jobId },
            data: {
                status: client_1.WorkflowJobStatus.RUNNING,
                startedAt: new Date(),
                attempts: { increment: 1 },
            },
        });
    }
    async markJobCompleted(payload, result) {
        await this.prisma.workflowJob.update({
            where: { id: payload.jobId },
            data: {
                status: client_1.WorkflowJobStatus.COMPLETED,
                completedAt: new Date(),
                result: this.ensureJsonInput(result ?? {}),
            },
        });
        await this.updateRunProgress(payload.runId);
        await this.queue.addJob(queue_constants_1.QueueName.WORKFLOW, workflows_constants_1.WORKFLOW_JOB_NAMES.DISPATCH, {
            runId: payload.runId,
            reason: 'job-completed',
        });
    }
    async handleJobFailure(payload, error) {
        const message = error instanceof Error ? error.message : String(error);
        const stack = error instanceof Error ? error.stack : undefined;
        await this.prisma.workflowJob.update({
            where: { id: payload.jobId },
            data: {
                status: client_1.WorkflowJobStatus.FAILED,
                failedAt: new Date(),
                errorMessage: message,
                error: stack,
            },
        });
        await this.updateRunProgress(payload.runId);
        const run = await this.prisma.workflowRun.findUnique({
            where: { id: payload.runId },
            include: { campaign: true, user: true },
        });
        if (run) {
            await this.notifications.notifyWorkflowFailure({
                runId: payload.runId,
                jobId: payload.jobId,
                campaignName: run.campaign?.name,
                userEmail: run.user?.email,
                message: message,
                errorStack: stack,
                severity: payload.continueOnFail ? 'warning' : 'critical',
            });
        }
        if (payload.continueOnFail) {
            this.logger.warn(`Job ${payload.jobName} (${payload.jobId}) failed but is marked continueOnFail. Dispatching next steps.`);
            await this.queue.addJob(queue_constants_1.QueueName.WORKFLOW, workflows_constants_1.WORKFLOW_JOB_NAMES.DISPATCH, {
                runId: payload.runId,
                reason: 'job-completed',
            });
        }
        else {
            await this.prisma.workflowRun.update({
                where: { id: payload.runId },
                data: {
                    status: client_1.WorkflowRunStatus.FAILED,
                    completedAt: new Date(),
                },
            });
            this.logger.error(`Job ${payload.jobName} (${payload.jobId}) failed. Marked workflow ${payload.runId} as FAILED. Error: ${message}`, stack);
        }
        throw error;
    }
    async updateRunProgress(runId) {
        const [jobs, run] = await Promise.all([
            this.prisma.workflowJob.findMany({
                where: { runId },
                select: { status: true },
            }),
            this.prisma.workflowRun.findUnique({
                where: { id: runId },
                select: { metadata: true },
            }),
        ]);
        if (!jobs.length) {
            return;
        }
        const total = jobs.length;
        const completed = jobs.filter((job) => job.status === client_1.WorkflowJobStatus.COMPLETED).length;
        const failed = jobs.filter((job) => job.status === client_1.WorkflowJobStatus.FAILED).length;
        const progress = completed / total;
        const metadata = {
            ...((run?.metadata ?? {}) || {}),
            totalJobs: total,
            completedJobs: completed,
            failedJobs: failed,
        };
        await this.prisma.workflowRun.update({
            where: { id: runId },
            data: {
                progress,
                metadata: this.ensureJsonInput(metadata),
            },
        });
        if (completed === total) {
            await this.prisma.workflowRun.update({
                where: { id: runId },
                data: {
                    status: client_1.WorkflowRunStatus.COMPLETED,
                    completedAt: new Date(),
                    progress: 1,
                },
            });
        }
    }
    async finalizeRunIfComplete(runId) {
        const jobs = await this.prisma.workflowJob.findMany({
            where: { runId },
            select: { status: true },
        });
        if (!jobs.length) {
            return;
        }
        const allCompleted = jobs.every((job) => job.status === client_1.WorkflowJobStatus.COMPLETED);
        const anyFailed = jobs.some((job) => job.status === client_1.WorkflowJobStatus.FAILED);
        if (allCompleted) {
            await this.prisma.workflowRun.update({
                where: { id: runId },
                data: {
                    status: client_1.WorkflowRunStatus.COMPLETED,
                    completedAt: new Date(),
                    progress: 1,
                },
            });
        }
        else if (anyFailed) {
            await this.prisma.workflowRun.update({
                where: { id: runId },
                data: {
                    status: client_1.WorkflowRunStatus.FAILED,
                    completedAt: new Date(),
                },
            });
        }
    }
    async getTopKeywords(campaignId, limit = 10) {
        const keywords = await this.prisma.campaignKeyword.findMany({
            where: { campaignId },
            orderBy: [
                { score: 'desc' },
                { searchVolume: 'desc' },
            ],
            take: limit,
            select: { keyword: true },
        });
        return keywords.map((item) => item.keyword);
    }
};
exports.WorkflowsService = WorkflowsService;
exports.WorkflowsService = WorkflowsService = WorkflowsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        queue_service_1.QueueService,
        ai_service_1.AIService,
        seo_service_1.SEOService,
        image_generation_service_1.ImageGenerationService,
        social_automation_service_1.SocialAutomationService,
        linkedin_service_1.LinkedInService,
        instagram_service_1.InstagramService,
        twitter_service_1.TwitterService,
        facebook_service_1.FacebookService,
        notifications_service_1.NotificationsService])
], WorkflowsService);
//# sourceMappingURL=workflows.service.js.map