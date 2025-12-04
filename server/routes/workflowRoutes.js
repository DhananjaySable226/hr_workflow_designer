import express from 'express';
import Workflow from '../models/Workflow.js';

const router = express.Router();

let workflowsMemory = [];

router.get('/', async (req, res) => {
    try {
        if (Workflow.db && Workflow.db.readyState === 1) {
            const workflows = await Workflow.find().sort({ createdAt: -1 });
            res.json(workflows);
        } else {
            res.json(workflowsMemory);
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/:id', async (req, res) => {
    try {
        if (Workflow.db && Workflow.db.readyState === 1) {
            const workflow = await Workflow.findById(req.params.id);
            if (!workflow) {
                return res.status(404).json({ error: 'Workflow not found' });
            }
            res.json(workflow);
        } else {
            const workflow = workflowsMemory.find(w => w.id === req.params.id);
            if (!workflow) {
                return res.status(404).json({ error: 'Workflow not found' });
            }
            res.json(workflow);
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/', async (req, res) => {
    try {
        const { name, description, nodes, edges } = req.body;

        if (Workflow.db && Workflow.db.readyState === 1) {
            const workflow = new Workflow({
                name: name || 'Untitled Workflow',
                description,
                nodes,
                edges,
            });
            await workflow.save();
            res.status(201).json(workflow);
        } else {
            const newWorkflow = {
                id: Date.now().toString(),
                name: name || 'Untitled Workflow',
                description,
                nodes,
                edges,
                createdAt: new Date(),
                updatedAt: new Date(),
            };
            workflowsMemory.push(newWorkflow);
            res.status(201).json(newWorkflow);
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.put('/:id', async (req, res) => {
    try {
        const { name, description, nodes, edges } = req.body;

        if (Workflow.db && Workflow.db.readyState === 1) {
            const workflow = await Workflow.findByIdAndUpdate(
                req.params.id,
                { name, description, nodes, edges, updatedAt: Date.now() },
                { new: true }
            );
            if (!workflow) {
                return res.status(404).json({ error: 'Workflow not found' });
            }
            res.json(workflow);
        } else {
            const index = workflowsMemory.findIndex(w => w.id === req.params.id);
            if (index === -1) {
                return res.status(404).json({ error: 'Workflow not found' });
            }
            workflowsMemory[index] = {
                ...workflowsMemory[index],
                name,
                description,
                nodes,
                edges,
                updatedAt: new Date(),
            };
            res.json(workflowsMemory[index]);
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        if (Workflow.db && Workflow.db.readyState === 1) {
            const workflow = await Workflow.findByIdAndDelete(req.params.id);
            if (!workflow) {
                return res.status(404).json({ error: 'Workflow not found' });
            }
            res.json({ message: 'Workflow deleted successfully' });
        } else {
            const index = workflowsMemory.findIndex(w => w.id === req.params.id);
            if (index === -1) {
                return res.status(404).json({ error: 'Workflow not found' });
            }
            workflowsMemory.splice(index, 1);
            res.json({ message: 'Workflow deleted successfully' });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
