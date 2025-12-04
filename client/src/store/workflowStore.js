import { create } from 'zustand';

const useWorkflowStore = create((set, get) => ({
    nodes: [],
    edges: [],
    selectedNode: null,
    automations: [],

    setNodes: (nodes) => set({ nodes }),
    setEdges: (edges) => set({ edges }),

    applyNodeChanges: (changes) => set((state) => {
        let newNodes = [...state.nodes];
        changes.forEach(change => {
            if (change.type === 'add') {
                newNodes = [...newNodes, ...change.items];
            } else if (change.type === 'remove') {
                newNodes = newNodes.filter(node => !change.ids.includes(node.id));
            } else if (change.type === 'reset') {
                newNodes = change.nodes;
            }
        });
        return { nodes: newNodes };
    }),

    applyEdgeChanges: (changes) => set((state) => {
        let newEdges = [...state.edges];
        changes.forEach(change => {
            if (change.type === 'add') {
                newEdges = [...newEdges, ...change.items];
            } else if (change.type === 'remove') {
                newEdges = newEdges.filter(edge => !change.ids.includes(edge.id));
            } else if (change.type === 'reset') {
                newEdges = change.edges;
            }
        });
        return { edges: newEdges };
    }),

    addNode: (node) => set((state) => ({
        nodes: [...state.nodes, node]
    })),

    updateNode: (id, data) => set((state) => ({
        nodes: state.nodes.map((node) =>
            node.id === id ? { ...node, data: { ...node.data, ...data } } : node
        ),
    })),

    deleteNode: (id) => set((state) => {
        const nodeChanges = [{ type: 'remove', ids: [id] }];
        const edgeChanges = [{
            type: 'remove',
            ids: state.edges
                .filter(edge => edge.source === id || edge.target === id)
                .map(edge => edge.id)
        }];

        let newNodes = [...state.nodes];
        let newEdges = [...state.edges];

        nodeChanges.forEach(change => {
            if (change.type === 'remove') {
                newNodes = newNodes.filter(node => !change.ids.includes(node.id));
            }
        });

        edgeChanges.forEach(change => {
            if (change.type === 'remove' && change.ids.length > 0) {
                newEdges = newEdges.filter(edge => !change.ids.includes(edge.id));
            }
        });

        return {
            nodes: newNodes,
            edges: newEdges,
            selectedNode: state.selectedNode?.id === id ? null : state.selectedNode,
        };
    }),

    deleteEdge: (id) => set((state) => ({
        edges: state.edges.filter((edge) => edge.id !== id),
    })),

    setSelectedNode: (node) => set({ selectedNode: node }),

    setAutomations: (automations) => set({ automations }),

    clearWorkflow: () => set({ nodes: [], edges: [], selectedNode: null }),

    exportWorkflow: () => {
        const { nodes, edges } = get();
        return JSON.stringify({ nodes, edges }, null, 2);
    },

    importWorkflow: (workflowJson) => {
        try {
            const { nodes, edges } = JSON.parse(workflowJson);
            set({ nodes, edges, selectedNode: null });
            return true;
        } catch (error) {
            console.error('Invalid workflow JSON:', error);
            return false;
        }
    },
}));

export default useWorkflowStore;
