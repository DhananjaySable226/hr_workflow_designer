import React, { useState, useEffect } from 'react';
import { ReactFlowProvider } from 'reactflow';
import Toolbar from './components/Toolbar/Toolbar';
import Sidebar from './components/Sidebar/Sidebar';
import WorkflowCanvas from './components/WorkflowCanvas/WorkflowCanvas';
import NodeEditor from './components/NodeEditor/NodeEditor';
import SimulationPanel from './components/SimulationPanel/SimulationPanel';
import useWorkflowStore from './store/workflowStore';
import { workflowAPI } from './api/workflowAPI';
import './App.css';

function App() {
  const [showSimulation, setShowSimulation] = useState(false);
  const { setAutomations } = useWorkflowStore();

  useEffect(() => {
    const fetchAutomations = async () => {
      try {
        const data = await workflowAPI.getAutomations();
        setAutomations(data);
      } catch (error) {
        console.error('Failed to fetch automations:', error);
        setAutomations([
          { id: 'send_email', label: 'Send Email', params: ['to', 'subject', 'body'] },
          { id: 'generate_doc', label: 'Generate Document', params: ['template', 'recipient'] },
          { id: 'create_ticket', label: 'Create Ticket', params: ['title', 'priority'] },
          { id: 'send_notification', label: 'Send Notification', params: ['recipient', 'message'] },
        ]);
      }
    };

    fetchAutomations();
  }, [setAutomations]);

  return (
    <div className="app">
      <Toolbar onSimulate={() => setShowSimulation(true)} />
      <div className="app-body">
        <Sidebar />
        <div className="canvas-container">
          <ReactFlowProvider>
            <WorkflowCanvas />
          </ReactFlowProvider>
        </div>
        <NodeEditor />
      </div>
      {showSimulation && <SimulationPanel onClose={() => setShowSimulation(false)} />}
    </div>
  );
}

export default App;
