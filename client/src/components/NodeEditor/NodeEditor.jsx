import React, { useState, useEffect } from 'react';
import useWorkflowStore from '../../store/workflowStore';
import './NodeEditor.css';

const NodeEditor = () => {
    const { selectedNode, updateNode, deleteNode, automations } = useWorkflowStore();
    const [formData, setFormData] = useState({});

    useEffect(() => {
        if (selectedNode) {
            setFormData(selectedNode.data || {});
        }
    }, [selectedNode]);

    if (!selectedNode) {
        return (
            <div className="node-editor-empty">
                <p>Select a node to edit its properties</p>
            </div>
        );
    }

    const handleInputChange = (field, value) => {
        const newData = { ...formData, [field]: value };
        setFormData(newData);
        updateNode(selectedNode.id, newData);
    };

    const handleMetadataChange = (index, key, value) => {
        const metadata = [...(formData.metadata || [])];
        metadata[index] = { ...metadata[index], [key]: value };
        handleInputChange('metadata', metadata);
    };

    const addMetadata = () => {
        const metadata = [...(formData.metadata || []), { key: '', value: '' }];
        handleInputChange('metadata', metadata);
    };

    const removeMetadata = (index) => {
        const metadata = (formData.metadata || []).filter((_, i) => i !== index);
        handleInputChange('metadata', metadata);
    };

    const handleDelete = () => {
        if (window.confirm('Are you sure you want to delete this node?')) {
            deleteNode(selectedNode.id);
        }
    };

    const renderStartNodeForm = () => (
        <>
            <div className="form-group">
                <label>Title *</label>
                <input
                    type="text"
                    value={formData.label || ''}
                    onChange={(e) => handleInputChange('label', e.target.value)}
                    placeholder="Start workflow"
                />
            </div>
            <div className="form-group">
                <label>Description</label>
                <textarea
                    value={formData.description || ''}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    placeholder="Workflow entry point"
                    rows="3"
                />
            </div>
            <div className="form-group">
                <label>Metadata (Key-Value Pairs)</label>
                {(formData.metadata || []).map((item, index) => (
                    <div key={index} className="metadata-row">
                        <input
                            type="text"
                            placeholder="Key"
                            value={item.key || ''}
                            onChange={(e) => handleMetadataChange(index, 'key', e.target.value)}
                        />
                        <input
                            type="text"
                            placeholder="Value"
                            value={item.value || ''}
                            onChange={(e) => handleMetadataChange(index, 'value', e.target.value)}
                        />
                        <button onClick={() => removeMetadata(index)} className="btn-remove">×</button>
                    </div>
                ))}
                <button onClick={addMetadata} className="btn-add">+ Add Metadata</button>
            </div>
        </>
    );

    const renderTaskNodeForm = () => (
        <>
            <div className="form-group">
                <label>Title *</label>
                <input
                    type="text"
                    value={formData.label || ''}
                    onChange={(e) => handleInputChange('label', e.target.value)}
                    placeholder="Task name"
                />
            </div>
            <div className="form-group">
                <label>Description</label>
                <textarea
                    value={formData.description || ''}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    placeholder="Task description"
                    rows="3"
                />
            </div>
            <div className="form-group">
                <label>Assignee *</label>
                <input
                    type="text"
                    value={formData.assignee || ''}
                    onChange={(e) => handleInputChange('assignee', e.target.value)}
                    placeholder="Employee name or ID"
                />
            </div>
            <div className="form-group">
                <label>Due Date</label>
                <input
                    type="date"
                    value={formData.dueDate || ''}
                    onChange={(e) => handleInputChange('dueDate', e.target.value)}
                />
            </div>
            <div className="form-group">
                <label>Priority</label>
                <select
                    value={formData.priority || 'medium'}
                    onChange={(e) => handleInputChange('priority', e.target.value)}
                >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                </select>
            </div>
            <div className="form-group">
                <label>Custom Fields</label>
                {(formData.metadata || []).map((item, index) => (
                    <div key={index} className="metadata-row">
                        <input
                            type="text"
                            placeholder="Field name"
                            value={item.key || ''}
                            onChange={(e) => handleMetadataChange(index, 'key', e.target.value)}
                        />
                        <input
                            type="text"
                            placeholder="Field value"
                            value={item.value || ''}
                            onChange={(e) => handleMetadataChange(index, 'value', e.target.value)}
                        />
                        <button onClick={() => removeMetadata(index)} className="btn-remove">×</button>
                    </div>
                ))}
                <button onClick={addMetadata} className="btn-add">+ Add Field</button>
            </div>
        </>
    );

    const renderApprovalNodeForm = () => (
        <>
            <div className="form-group">
                <label>Title *</label>
                <input
                    type="text"
                    value={formData.label || ''}
                    onChange={(e) => handleInputChange('label', e.target.value)}
                    placeholder="Approval step name"
                />
            </div>
            <div className="form-group">
                <label>Description</label>
                <textarea
                    value={formData.description || ''}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    placeholder="What needs approval"
                    rows="3"
                />
            </div>
            <div className="form-group">
                <label>Approver Role *</label>
                <select
                    value={formData.approverRole || ''}
                    onChange={(e) => handleInputChange('approverRole', e.target.value)}
                >
                    <option value="">Select role</option>
                    <option value="Manager">Manager</option>
                    <option value="HRBP">HRBP</option>
                    <option value="Director">Director</option>
                    <option value="VP">VP</option>
                    <option value="CEO">CEO</option>
                </select>
            </div>
            <div className="form-group">
                <label>Auto-approve Threshold</label>
                <input
                    type="number"
                    value={formData.autoApproveThreshold || ''}
                    onChange={(e) => handleInputChange('autoApproveThreshold', e.target.value)}
                    placeholder="e.g., 1000 (amount in currency)"
                />
                <small>Auto-approve if value is below this threshold</small>
            </div>
            <div className="form-group">
                <label>Require Comments</label>
                <input
                    type="checkbox"
                    checked={formData.requireComments || false}
                    onChange={(e) => handleInputChange('requireComments', e.target.checked)}
                />
            </div>
        </>
    );

    const renderAutomatedNodeForm = () => (
        <>
            <div className="form-group">
                <label>Title *</label>
                <input
                    type="text"
                    value={formData.label || ''}
                    onChange={(e) => handleInputChange('label', e.target.value)}
                    placeholder="Automated action name"
                />
            </div>
            <div className="form-group">
                <label>Action Type *</label>
                <select
                    value={formData.actionId || ''}
                    onChange={(e) => {
                        const selectedAction = automations.find(a => a.id === e.target.value);
                        handleInputChange('actionId', e.target.value);
                        handleInputChange('actionLabel', selectedAction?.label || '');
                        handleInputChange('actionParams', {});
                    }}
                >
                    <option value="">Select action</option>
                    {automations.map((automation) => (
                        <option key={automation.id} value={automation.id}>
                            {automation.label}
                        </option>
                    ))}
                </select>
            </div>
            {formData.actionId && (
                <div className="form-group">
                    <label>Action Parameters</label>
                    {automations
                        .find((a) => a.id === formData.actionId)
                        ?.params.map((param) => (
                            <div key={param} className="param-input">
                                <label>{param}</label>
                                <input
                                    type="text"
                                    value={formData.actionParams?.[param] || ''}
                                    onChange={(e) =>
                                        handleInputChange('actionParams', {
                                            ...formData.actionParams,
                                            [param]: e.target.value,
                                        })
                                    }
                                    placeholder={`Enter ${param}`}
                                />
                            </div>
                        ))}
                </div>
            )}
            <div className="form-group">
                <label>Delay (seconds)</label>
                <input
                    type="number"
                    value={formData.delay || 0}
                    onChange={(e) => handleInputChange('delay', e.target.value)}
                    placeholder="0"
                />
            </div>
        </>
    );

    const renderEndNodeForm = () => (
        <>
            <div className="form-group">
                <label>Title *</label>
                <input
                    type="text"
                    value={formData.label || ''}
                    onChange={(e) => handleInputChange('label', e.target.value)}
                    placeholder="Workflow complete"
                />
            </div>
            <div className="form-group">
                <label>End Message</label>
                <textarea
                    value={formData.endMessage || ''}
                    onChange={(e) => handleInputChange('endMessage', e.target.value)}
                    placeholder="Completion message"
                    rows="3"
                />
            </div>
            <div className="form-group">
                <label>Generate Summary</label>
                <input
                    type="checkbox"
                    checked={formData.generateSummary || false}
                    onChange={(e) => handleInputChange('generateSummary', e.target.checked)}
                />
                <small>Generate a workflow execution summary</small>
            </div>
            <div className="form-group">
                <label>Send Notification</label>
                <input
                    type="checkbox"
                    checked={formData.sendNotification || false}
                    onChange={(e) => handleInputChange('sendNotification', e.target.checked)}
                />
            </div>
        </>
    );

    const renderFormByType = () => {
        switch (selectedNode.type) {
            case 'start':
                return renderStartNodeForm();
            case 'task':
                return renderTaskNodeForm();
            case 'approval':
                return renderApprovalNodeForm();
            case 'automated':
                return renderAutomatedNodeForm();
            case 'end':
                return renderEndNodeForm();
            default:
                return <p>Unknown node type</p>;
        }
    };

    return (
        <div className="node-editor">
            <div className="node-editor-header">
                <h3>
                    {selectedNode.type.charAt(0).toUpperCase() + selectedNode.type.slice(1)} Node
                </h3>
                <button onClick={handleDelete} className="btn-delete">
                    Delete
                </button>
            </div>
            <div className="node-editor-body">
                {renderFormByType()}
            </div>
        </div>
    );
};

export default NodeEditor;
