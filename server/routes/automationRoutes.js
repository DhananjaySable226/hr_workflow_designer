import express from 'express';

const router = express.Router();

const automations = [
    {
        id: 'send_email',
        label: 'Send Email',
        params: ['to', 'subject', 'body'],
        description: 'Send an email to specified recipient'
    },
    {
        id: 'generate_doc',
        label: 'Generate Document',
        params: ['template', 'recipient'],
        description: 'Generate a document from template'
    },
    {
        id: 'create_ticket',
        label: 'Create Support Ticket',
        params: ['title', 'priority', 'assignee'],
        description: 'Create a support ticket in the system'
    },
    {
        id: 'send_notification',
        label: 'Send Notification',
        params: ['recipient', 'message', 'channel'],
        description: 'Send notification via specified channel'
    },
    {
        id: 'update_database',
        label: 'Update Database',
        params: ['table', 'field', 'value'],
        description: 'Update a database record'
    },
    {
        id: 'generate_report',
        label: 'Generate Report',
        params: ['reportType', 'dateRange', 'recipients'],
        description: 'Generate and send a report'
    },
    {
        id: 'schedule_meeting',
        label: 'Schedule Meeting',
        params: ['participants', 'datetime', 'duration'],
        description: 'Schedule a calendar meeting'
    },
];

router.get('/automations', (req, res) => {
    res.json(automations);
});

router.post('/simulate', (req, res) => {
    const { nodes, edges } = req.body;

    if (!nodes || !edges) {
        return res.status(400).json({ error: 'Nodes and edges are required' });
    }

    const steps = [];
    let currentNodeId = null;

    const startNode = nodes.find(n => n.type === 'start');
    if (!startNode) {
        return res.status(400).json({ error: 'No start node found' });
    }

    currentNodeId = startNode.id;
    const visited = new Set();
    const executionOrder = [];

    const queue = [startNode];
    while (queue.length > 0) {
        const node = queue.shift();
        if (visited.has(node.id)) continue;

        visited.add(node.id);
        executionOrder.push(node);

        const outgoingEdges = edges.filter(e => e.source === node.id);
        outgoingEdges.forEach(edge => {
            const targetNode = nodes.find(n => n.id === edge.target);
            if (targetNode && !visited.has(targetNode.id)) {
                queue.push(targetNode);
            }
        });
    }

    executionOrder.forEach((node, index) => {
        const delay = Math.random() * 500 + 100;

        let stepDetails = '';
        switch (node.type) {
            case 'start':
                stepDetails = `Workflow started: ${node.data.label || 'Untitled'}`;
                break;
            case 'task':
                stepDetails = `Task assigned to ${node.data.assignee || 'Unassigned'}${node.data.dueDate ? ` | Due: ${node.data.dueDate}` : ''
                    }`;
                break;
            case 'approval':
                stepDetails = `Awaiting approval from ${node.data.approverRole || 'Manager'}${node.data.autoApproveThreshold
                        ? ` | Auto-approve threshold: ${node.data.autoApproveThreshold}`
                        : ''
                    }`;
                break;
            case 'automated':
                stepDetails = node.data.actionLabel
                    ? `Executing: ${node.data.actionLabel}`
                    : 'Automated action executing';
                if (node.data.actionParams) {
                    const params = Object.entries(node.data.actionParams)
                        .map(([k, v]) => `${k}: ${v}`)
                        .join(', ');
                    stepDetails += ` | Parameters: ${params}`;
                }
                break;
            case 'end':
                stepDetails = node.data.endMessage || 'Workflow completed successfully';
                break;
            default:
                stepDetails = 'Processing step';
        }

        steps.push({
            nodeId: node.id,
            title: node.data.label || node.type,
            type: node.type,
            details: stepDetails,
            status: 'completed',
            duration: Math.round(delay),
        });
    });

    const totalDuration = steps.reduce((sum, step) => sum + step.duration, 0);

    res.json({
        steps,
        summary: {
            totalSteps: steps.length,
            totalDuration,
            status: 'success',
            executedAt: new Date().toISOString(),
        },
    });
});

export default router;
