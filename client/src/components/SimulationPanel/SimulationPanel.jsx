import React, { useState } from 'react';
import { workflowAPI } from '../../api/workflowAPI';
import useWorkflowStore from '../../store/workflowStore';
import { Play, X, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import './SimulationPanel.css';

const SimulationPanel = ({ onClose }) => {
    const { nodes, edges } = useWorkflowStore();
    const [simulationResult, setSimulationResult] = useState(null);
    const [isRunning, setIsRunning] = useState(false);
    const [errors, setErrors] = useState([]);

    const validateWorkflow = () => {
        const validationErrors = [];

        const startNodes = nodes.filter(n => n.type === 'start');
        if (startNodes.length === 0) {
            validationErrors.push('Workflow must have at least one Start node');
        }
        if (startNodes.length > 1) {
            validationErrors.push('Workflow should have only one Start node');
        }

        const endNodes = nodes.filter(n => n.type === 'end');
        if (endNodes.length === 0) {
            validationErrors.push('Workflow must have at least one End node');
        }

        const connectedNodeIds = new Set();
        edges.forEach(edge => {
            connectedNodeIds.add(edge.source);
            connectedNodeIds.add(edge.target);
        });

        const disconnectedNodes = nodes.filter(
            node => !connectedNodeIds.has(node.id) && nodes.length > 1
        );

        if (disconnectedNodes.length > 0) {
            validationErrors.push(
                `Disconnected nodes: ${disconnectedNodes.map(n => n.data.label || n.type).join(', ')}`
            );
        }

        const hasOutgoingEdge = (nodeId) => edges.some(e => e.source === nodeId);
        const hasIncomingEdge = (nodeId) => edges.some(e => e.target === nodeId);

        startNodes.forEach(node => {
            if (hasIncomingEdge(node.id)) {
                validationErrors.push('Start node cannot have incoming connections');
            }
        });

        endNodes.forEach(node => {
            if (hasOutgoingEdge(node.id)) {
                validationErrors.push('End node cannot have outgoing connections');
            }
        });

        return validationErrors;
    };

    const runSimulation = async () => {
        setIsRunning(true);
        setErrors([]);
        setSimulationResult(null);

        const validationErrors = validateWorkflow();
        if (validationErrors.length > 0) {
            setErrors(validationErrors);
            setIsRunning(false);
            return;
        }

        try {
            const workflow = { nodes, edges };
            const result = await workflowAPI.simulateWorkflow(workflow);
            setSimulationResult(result);
        } catch (error) {
            setErrors(['Failed to simulate workflow: ' + error.message]);
        } finally {
            setIsRunning(false);
        }
    };

    const getStepIcon = (status) => {
        switch (status) {
            case 'completed':
                return <CheckCircle size={16} color="#10b981" />;
            case 'pending':
                return <Clock size={16} color="#f59e0b" />;
            case 'error':
                return <AlertCircle size={16} color="#ef4444" />;
            default:
                return <Clock size={16} color="#6b7280" />;
        }
    };

    return (
        <div className="simulation-panel-overlay">
            <div className="simulation-panel">
                <div className="simulation-header">
                    <h2>Test Workflow</h2>
                    <button onClick={onClose} className="close-btn">
                        <X size={20} />
                    </button>
                </div>

                <div className="simulation-body">
                    <div className="simulation-info">
                        <p>
                            <strong>Nodes:</strong> {nodes.length} | <strong>Connections:</strong> {edges.length}
                        </p>
                    </div>

                    {errors.length > 0 && (
                        <div className="validation-errors">
                            <div className="error-header">
                                <AlertCircle size={18} />
                                <span>Validation Errors</span>
                            </div>
                            <ul>
                                {errors.map((error, index) => (
                                    <li key={index}>{error}</li>
                                ))}
                            </ul>
                        </div>
                    )}

                    <button
                        onClick={runSimulation}
                        disabled={isRunning || nodes.length === 0}
                        className="run-btn"
                    >
                        <Play size={18} />
                        {isRunning ? 'Running Simulation...' : 'Run Simulation'}
                    </button>

                    {simulationResult && (
                        <div className="simulation-results">
                            <h3>Execution Log</h3>
                            <div className="execution-timeline">
                                {simulationResult.steps.map((step, index) => (
                                    <div key={index} className="execution-step">
                                        <div className="step-icon">{getStepIcon(step.status)}</div>
                                        <div className="step-content">
                                            <div className="step-header">
                                                <span className="step-number">Step {index + 1}</span>
                                                <span className={`step-status status-${step.status}`}>
                                                    {step.status}
                                                </span>
                                            </div>
                                            <div className="step-title">{step.title}</div>
                                            <div className="step-details">{step.details}</div>
                                            {step.duration && (
                                                <div className="step-duration">Duration: {step.duration}ms</div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {simulationResult.summary && (
                                <div className="simulation-summary">
                                    <h4>Summary</h4>
                                    <p>Total Duration: {simulationResult.summary.totalDuration}ms</p>
                                    <p>Status: {simulationResult.summary.status}</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SimulationPanel;
