import React from 'react';
import { Play, CheckSquare, UserCheck, Zap, StopCircle } from 'lucide-react';
import './Sidebar.css';

const nodeDefinitions = [
    { type: 'start', label: 'Start Node', icon: Play, color: '#10b981', description: 'Workflow entry point' },
    { type: 'task', label: 'Task Node', icon: CheckSquare, color: '#3b82f6', description: 'Human task' },
    { type: 'approval', label: 'Approval Node', icon: UserCheck, color: '#f59e0b', description: 'Manager/HR approval' },
    { type: 'automated', label: 'Automated Step', icon: Zap, color: '#8b5cf6', description: 'System action' },
    { type: 'end', label: 'End Node', icon: StopCircle, color: '#ef4444', description: 'Workflow completion' },
];

const Sidebar = () => {
    const onDragStart = (event, nodeType) => {
        event.dataTransfer.setData('application/reactflow', nodeType);
        event.dataTransfer.effectAllowed = 'move';
    };

    return (
        <div className="sidebar">
            <div className="sidebar-header">
                <h3>Workflow Nodes</h3>
                <p>Drag nodes onto the canvas</p>
            </div>
            <div className="sidebar-nodes">
                {nodeDefinitions.map((node) => {
                    const Icon = node.icon;
                    return (
                        <div
                            key={node.type}
                            className="sidebar-node"
                            draggable
                            onDragStart={(e) => onDragStart(e, node.type)}
                            style={{ borderLeftColor: node.color }}
                        >
                            <div className="sidebar-node-icon" style={{ color: node.color }}>
                                <Icon size={24} />
                            </div>
                            <div className="sidebar-node-content">
                                <div className="sidebar-node-label">{node.label}</div>
                                <div className="sidebar-node-description">{node.description}</div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default Sidebar;
