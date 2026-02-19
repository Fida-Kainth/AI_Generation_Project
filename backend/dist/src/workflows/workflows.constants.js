"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WORKFLOW_QUEUE_SEQUENCE = exports.AUTOMATION_TEMPLATE_SLUGS = exports.WORKFLOW_JOB_NAMES = void 0;
const queue_constants_1 = require("../queue/queue.constants");
exports.WORKFLOW_JOB_NAMES = {
    DISPATCH: 'workflow.dispatch',
    REFRESH: 'workflow.refresh',
};
exports.AUTOMATION_TEMPLATE_SLUGS = {
    PRO: 'pro-campaign-automation',
};
exports.WORKFLOW_QUEUE_SEQUENCE = [
    queue_constants_1.QueueName.KEYWORDS,
    queue_constants_1.QueueName.CONTENT,
    queue_constants_1.QueueName.IMAGE,
    queue_constants_1.QueueName.SOCIAL,
    queue_constants_1.QueueName.OUTREACH,
    queue_constants_1.QueueName.ANALYTICS,
];
//# sourceMappingURL=workflows.constants.js.map