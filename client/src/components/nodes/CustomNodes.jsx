import React from 'react';
import { Handle, Position } from 'reactflow';
import { Play, CheckSquare, UserCheck, Zap, StopCircle } from 'lucide-react';

const nodeIcons = {
    start: Play,
    task: CheckSquare,
    approval: UserCheck,
    automated: Zap,
    end: StopCircle,
};

const nodeColors = {
    start: '#10b981',
    task: '#3b82f6',
    approval: '#f59e0b',
    automated: '#8b5cf6',
    end: '#ef4444',
};

const CustomNode = ({ data, type }) => {
    const Icon = nodeIcons[type] || CheckSquare;
    const color = nodeColors[type] || '#3b82f6';

    return (
        <div
            style={{
                padding: '12px 16px',
                borderRadius: '8px',
                border: `2px solid ${color}`,
                background: 'white',
                minWidth: '180px',
                boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
            }}
        >
            {type !== 'start' && (
                <Handle
                    type="target"
                    position={Position.Top}
                    style={{ background: color }}
                />
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Icon size={20} color={color} />
                <div>
                    <div style={{ fontWeight: 'bold', fontSize: '14px' }}>
                        {data.label || type.charAt(0).toUpperCase() + type.slice(1)}
                    </div>
                    {data.subtitle && (
                        <div style={{ fontSize: '12px', color: '#666', marginTop: '2px' }}>
                            {data.subtitle}
                        </div>
                    )}
                </div>
            </div>

            {type !== 'end' && (
                <Handle
                    type="source"
                    position={Position.Bottom}
                    style={{ background: color }}
                />
            )}
        </div>
    );
};

export const StartNode = (props) => <CustomNode {...props} type="start" />;
export const TaskNode = (props) => <CustomNode {...props} type="task" />;
export const ApprovalNode = (props) => <CustomNode {...props} type="approval" />;
export const AutomatedNode = (props) => <CustomNode {...props} type="automated" />;
export const EndNode = (props) => <CustomNode {...props} type="end" />;

export const nodeTypes = {
    start: StartNode,
    task: TaskNode,
    approval: ApprovalNode,
    automated: AutomatedNode,
    end: EndNode,
};
