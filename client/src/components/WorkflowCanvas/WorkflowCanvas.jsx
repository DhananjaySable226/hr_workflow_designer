import React, { useCallback, useRef } from 'react';
import ReactFlow, {
    MiniMap,
    Controls,
    Background,
    addEdge,
    BackgroundVariant,
    useNodesState,
    useEdgesState,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { nodeTypes } from '../nodes/CustomNodes';
import useWorkflowStore from '../../store/workflowStore';

let nodeId = 0;
const getId = () => `node_${nodeId++}`;

const WorkflowCanvas = () => {
    const reactFlowWrapper = useRef(null);
    const [rfNodes, setRfNodes, onNodesChangeInternal] = useNodesState([]);
    const [rfEdges, setRfEdges, onEdgesChangeInternal] = useEdgesState([]);

    const {
        nodes: storeNodes,
        edges: storeEdges,
        setNodes: setStoreNodes,
        setEdges: setStoreEdges,
        applyNodeChanges,
        applyEdgeChanges,
        setSelectedNode,
        selectedNode,
        deleteNode: storeDeleteNode,
    } = useWorkflowStore();

    const onNodesChange = useCallback(
        (changes) => {
            onNodesChangeInternal(changes);
            applyNodeChanges(changes);

            changes.forEach(change => {
                if (change.type === 'remove') {
                    if (selectedNode && change.ids.includes(selectedNode.id)) {
                        setSelectedNode(null);
                    }
                }
            });
        },
        [onNodesChangeInternal, applyNodeChanges, selectedNode, setSelectedNode]
    );

    const onEdgesChange = useCallback(
        (changes) => {
            onEdgesChangeInternal(changes);
            applyEdgeChanges(changes);
        },
        [onEdgesChangeInternal, applyEdgeChanges]
    );

    const onConnect = useCallback(
        (params) => {
            setRfEdges((eds) => addEdge({ ...params, animated: true }, eds));
        },
        [setRfEdges]
    );

    const onDragOver = useCallback((event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
    }, []);

    const onDrop = useCallback(
        (event) => {
            event.preventDefault();

            const reactFlowBounds = reactFlowWrapper.current.getBoundingClientRect();
            const type = event.dataTransfer.getData('application/reactflow');

            if (typeof type === 'undefined' || !type) {
                return;
            }

            const position = {
                x: event.clientX - reactFlowBounds.left - 100,
                y: event.clientY - reactFlowBounds.top - 30,
            };

            const newNode = {
                id: getId(),
                type,
                position,
                data: {
                    label: type.charAt(0).toUpperCase() + type.slice(1) + ' Node',
                    subtitle: '',
                },
            };

            setRfNodes((nds) => nds.concat(newNode));
            setStoreNodes([...rfNodes, newNode]);
        },
        [setRfNodes, setStoreNodes, rfNodes]
    );

    const onNodeClick = useCallback(
        (event, node) => {
            setSelectedNode(node);
        },
        [setSelectedNode]
    );

    const onPaneClick = useCallback(() => {
        setSelectedNode(null);
    }, [setSelectedNode]);

    React.useEffect(() => {
        setStoreNodes(rfNodes);
    }, [rfNodes, setStoreNodes]);

    React.useEffect(() => {
        setStoreEdges(rfEdges);
    }, [rfEdges, setStoreEdges]);

    React.useEffect(() => {
        if (storeNodes.length === 0 && rfNodes.length > 0) {
            setRfNodes([]);
        }
        if (storeEdges.length === 0 && rfEdges.length > 0) {
            setRfEdges([]);
        }

        if (storeNodes.length < rfNodes.length) {
            const deletedNodes = rfNodes.filter(rfNode =>
                !storeNodes.find(storeNode => storeNode.id === rfNode.id)
            );

            if (deletedNodes.length > 0) {
                const deletedNodeIds = deletedNodes.map(node => node.id);
                setRfNodes(prev => prev.filter(node => !deletedNodeIds.includes(node.id)));
            }
        }

        if (storeEdges.length < rfEdges.length) {
            const deletedEdges = rfEdges.filter(rfEdge =>
                !storeEdges.find(storeEdge => storeEdge.id === rfEdge.id)
            );

            if (deletedEdges.length > 0) {
                const deletedEdgeIds = deletedEdges.map(edge => edge.id);
                setRfEdges(prev => prev.filter(edge => !deletedEdgeIds.includes(edge.id)));
            }
        }
    }, [storeNodes, storeEdges, rfNodes, rfEdges, setRfNodes, setRfEdges]);

    return (
        <div ref={reactFlowWrapper} style={{ width: '100%', height: '100%' }}>
            <ReactFlow
                nodes={rfNodes}
                edges={rfEdges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                onDrop={onDrop}
                onDragOver={onDragOver}
                onNodeClick={onNodeClick}
                onPaneClick={onPaneClick}
                nodeTypes={nodeTypes}
                fitView
                attributionPosition="bottom-left"
            >
                <Background variant={BackgroundVariant.Dots} gap={16} size={1} />
                <Controls />
                <MiniMap
                    nodeStrokeColor={(n) => {
                        const colors = {
                            start: '#10b981',
                            task: '#3b82f6',
                            approval: '#f59e0b',
                            automated: '#8b5cf6',
                            end: '#ef4444',
                        };
                        return colors[n.type] || '#3b82f6';
                    }}
                    nodeColor={(n) => {
                        const colors = {
                            start: '#d1fae5',
                            task: '#dbeafe',
                            approval: '#fef3c7',
                            automated: '#ede9fe',
                            end: '#fee2e2',
                        };
                        return colors[n.type] || '#dbeafe';
                    }}
                    nodeBorderRadius={8}
                />
            </ReactFlow>
        </div>
    );
};

export default WorkflowCanvas;
