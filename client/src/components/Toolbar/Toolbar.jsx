import React from 'react';
import { Download, Upload, Play, Trash2, Save } from 'lucide-react';
import useWorkflowStore from '../../store/workflowStore';
import './Toolbar.css';

const Toolbar = ({ onSimulate }) => {
    const { clearWorkflow, exportWorkflow, importWorkflow, nodes } = useWorkflowStore();

    const handleExport = () => {
        const workflowJson = exportWorkflow();
        const blob = new Blob([workflowJson], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `workflow-${Date.now()}.json`;
        link.click();
        URL.revokeObjectURL(url);
    };

    const handleImport = () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    const success = importWorkflow(event.target.result);
                    if (success) {
                        alert('Workflow imported successfully!');
                    } else {
                        alert('Failed to import workflow. Invalid file format.');
                    }
                };
                reader.readAsText(file);
            }
        };
        input.click();
    };

    const handleClear = () => {
        if (window.confirm('Are you sure you want to clear the entire workflow?')) {
            clearWorkflow();
        }
    };

    return (
        <div className="toolbar">
            <div className="toolbar-left">
                <h1>HR Workflow Designer</h1>
            </div>
            <div className="toolbar-right">
                <button onClick={handleImport} className="toolbar-btn">
                    <Upload size={18} />
                    Import
                </button>
                <button onClick={handleExport} className="toolbar-btn" disabled={nodes.length === 0}>
                    <Download size={18} />
                    Export
                </button>
                <button onClick={onSimulate} className="toolbar-btn primary" disabled={nodes.length === 0}>
                    <Play size={18} />
                    Test Workflow
                </button>
                <button onClick={handleClear} className="toolbar-btn danger" disabled={nodes.length === 0}>
                    <Trash2 size={18} />
                    Clear
                </button>
            </div>
        </div>
    );
};

export default Toolbar;
