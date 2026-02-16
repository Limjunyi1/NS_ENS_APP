import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Network } from 'vis-network';
import { DataSet } from 'vis-data';
import axios from 'axios';
import {
  Plus, Trash2, Upload, Info, MousePointer, ZoomIn, ZoomOut,
  Maximize2, AlertCircle, Check, X, ChevronDown, ChevronUp,
} from 'lucide-react';
import 'vis-network/styles/vis-network.css';

const GraphPage = () => {
  const container = useRef(null);
  const networkRef = useRef(null);
  const nodesRef = useRef(new DataSet([]));
  const edgesRef = useRef(new DataSet([]));
  const navigate = useNavigate();
  const location = useLocation();

  const [fromNode, setFromNode] = useState('');
  const [toNode, setToNode] = useState('');
  const [bulkText, setBulkText] = useState('');
  const [status, setStatus] = useState(null); // { type: 'success'|'error', message: string }
  const [showBulk, setShowBulk] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [nodeCount, setNodeCount] = useState(0);
  const [edgeCount, setEdgeCount] = useState(0);

  const updateCounts = useCallback(() => {
    setNodeCount(nodesRef.current.length);
    setEdgeCount(edgesRef.current.length);
  }, []);

  const showStatus = useCallback((type, message) => {
    setStatus({ type, message });
    setTimeout(() => setStatus(null), 3000);
  }, []);

  // Initialize vis-network
  useEffect(() => {
    if (!container.current) return;

    const options = {
      nodes: {
        shape: 'dot',
        size: 22,
        font: {
          size: 13,
          color: '#e2e8f0',
          face: 'Inter, system-ui, sans-serif',
        },
        borderWidth: 2,
        color: {
          background: '#6366f1',
          border: '#818cf8',
          highlight: {
            background: '#818cf8',
            border: '#a5b4fc',
          },
          hover: {
            background: '#7c7ef8',
            border: '#a5b4fc',
          },
        },
        shadow: {
          enabled: true,
          color: 'rgba(99, 102, 241, 0.3)',
          size: 10,
        },
      },
      edges: {
        width: 1.5,
        arrows: {
          to: { enabled: true, scaleFactor: 0.8 },
        },
        color: {
          color: '#475569',
          highlight: '#818cf8',
          hover: '#64748b',
        },
        smooth: {
          type: 'continuous',
          roundness: 0.2,
        },
      },
      physics: {
        enabled: true,
        solver: 'forceAtlas2Based',
        forceAtlas2Based: {
          gravitationalConstant: -40,
          centralGravity: 0.005,
          springLength: 150,
          springConstant: 0.04,
          damping: 0.4,
        },
        stabilization: {
          enabled: true,
          iterations: 200,
        },
      },
      interaction: {
        hover: true,
        tooltipDelay: 200,
        zoomView: true,
        dragView: true,
      },
      manipulation: {
        enabled: true,
        initiallyActive: false,
        addNode: function (data, callback) {
          let name = prompt('Enter ENS Name for new node:');
          if (name) {
            name = name.trim();
            if (!name.endsWith('.eth')) name += '.eth';
            data.id = name;
            data.label = name;
            callback(data);
            updateCounts();
          } else {
            callback(null);
          }
        },
        addEdge: function (data, callback) {
          if (data.from === data.to) {
            callback(null);
            return;
          }
          axios
            .post('/api/add_edge/', { from: data.from, to: data.to })
            .then((res) => {
              if (res.data.status === 'success') {
                callback(data);
                updateCounts();
              } else {
                showStatus('error', res.data.error || 'Failed to add edge');
                callback(null);
              }
            })
            .catch(() => {
              showStatus('error', 'Failed to add edge');
              callback(null);
            });
        },
        deleteEdge: function (data, callback) {
          const edgeId = data.edges[0];
          const edge = edgesRef.current.get(edgeId);
          if (!edge) {
            callback(null);
            return;
          }
          axios
            .post('/api/delete_edge/', { from: edge.from, to: edge.to })
            .then((res) => {
              if (res.data.status === 'success') {
                callback(data);
                updateCounts();
              } else {
                showStatus('error', res.data.error || 'Failed to delete edge');
                callback(null);
              }
            })
            .catch(() => {
              showStatus('error', 'Failed to delete edge');
              callback(null);
            });
        },
      },
    };

    const net = new Network(
      container.current,
      { nodes: nodesRef.current, edges: edgesRef.current },
      options
    );
    networkRef.current = net;

    // Double-click to navigate to profile
    net.on('doubleClick', (params) => {
      if (params.nodes.length > 0) {
        const nodeId = params.nodes[0];
        navigate(`/profile/${encodeURIComponent(nodeId)}`);
      }
    });

    // Fetch initial data
    axios
      .get('/api/graph_data/')
      .then((res) => {
        if (res.data.nodes && res.data.nodes.length > 0) {
          nodesRef.current.add(res.data.nodes);
        }
        if (res.data.edges && res.data.edges.length > 0) {
          // Add unique IDs to edges
          const edgesWithIds = res.data.edges.map((e, i) => ({
            ...e,
            id: `${e.from}->${e.to}`,
          }));
          edgesRef.current.add(edgesWithIds);
        }
        updateCounts();
      })
      .catch((err) => console.error('Error fetching graph data:', err));

    return () => {
      if (networkRef.current) {
        networkRef.current.destroy();
        networkRef.current = null;
      }
    };
  }, [navigate, updateCounts, showStatus]);

  // Add single edge
  const handleAddEdge = async (e) => {
    e.preventDefault();
    if (!fromNode.trim() || !toNode.trim()) return;

    const from = fromNode.trim().endsWith('.eth') ? fromNode.trim() : fromNode.trim() + '.eth';
    const to = toNode.trim().endsWith('.eth') ? toNode.trim() : toNode.trim() + '.eth';

    try {
      const res = await axios.post('/api/add_edge/', { from, to });
      if (res.data.status === 'success') {
        // Add nodes if they don't exist
        if (!nodesRef.current.get(from)) {
          nodesRef.current.add({ id: from, label: from });
        }
        if (!nodesRef.current.get(to)) {
          nodesRef.current.add({ id: to, label: to });
        }
        // Add edge if it doesn't exist
        const edgeId = `${from}->${to}`;
        if (!edgesRef.current.get(edgeId)) {
          edgesRef.current.add({ id: edgeId, from, to });
        }
        setFromNode('');
        setToNode('');
        updateCounts();
        showStatus('success', `Added: ${from} → ${to}`);
      }
    } catch (err) {
      showStatus('error', 'Failed to add edge');
    }
  };

  // Bulk add
  const processBulkAdd = useCallback(async (text) => {
    if (!text || !text.trim()) return;
    try {
      const res = await axios.post('/api/bulk_add/', { pairs: text });
      if (res.data.status === 'success' && res.data.added) {
        res.data.added.forEach(({ from, to }) => {
          if (!nodesRef.current.get(from)) {
            nodesRef.current.add({ id: from, label: from });
          }
          if (!nodesRef.current.get(to)) {
            nodesRef.current.add({ id: to, label: to });
          }
          const edgeId = `${from}->${to}`;
          if (!edgesRef.current.get(edgeId)) {
            edgesRef.current.add({ id: edgeId, from, to });
          }
        });
        updateCounts();
        showStatus('success', `Added ${res.data.added.length} connection(s)`);
        return true;
      }
    } catch (err) {
      showStatus('error', 'Failed to import connections');
    }
    return false;
  }, [updateCounts, showStatus]);

  const handleBulkAdd = async () => {
    const success = await processBulkAdd(bulkText);
    if (success) setBulkText('');
  };

  // Handle navigation with bulk data
  useEffect(() => {
    if (location.state?.bulkPairs) {
      processBulkAdd(location.state.bulkPairs);
      // Clear state to prevent re-running on refresh? 
      // React Router state persists on refresh usually, but we want it to run once.
      // Ideally we replace state, but for now this is fine as long as we don't loop.
      // Actually, we should probably clear the history state or just run it.
      // Since dependencies include processBulkAdd which is stable (useCallback), it runs once on mount/location change.
      window.history.replaceState({}, document.title);
    }
  }, [location.state, processBulkAdd]);

  // Graph controls
  const zoomIn = () => {
    if (networkRef.current) {
      const scale = networkRef.current.getScale();
      networkRef.current.moveTo({ scale: scale * 1.3 });
    }
  };

  const zoomOut = () => {
    if (networkRef.current) {
      const scale = networkRef.current.getScale();
      networkRef.current.moveTo({ scale: scale / 1.3 });
    }
  };

  const fitAll = () => {
    if (networkRef.current) {
      networkRef.current.fit({ animation: { duration: 500, easingFunction: 'easeInOutQuad' } });
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-4rem)] overflow-hidden">
      {/* Sidebar */}
      <aside className="w-full lg:w-80 flex-shrink-0 border-b lg:border-b-0 lg:border-r border-glass-border bg-dark-900/60 backdrop-blur-sm overflow-y-auto">
        <div className="p-5 space-y-5">
          {/* Title */}
          <div>
            <h1 className="font-heading text-xl font-bold text-text-primary">
              Social Graph
            </h1>
            <p className="text-xs text-text-muted mt-1">
              Visualize ENS friendship connections
            </p>
          </div>

          {/* Stats */}
          <div className="flex gap-3">
            <div className="flex-1 glass rounded-xl p-3 text-center">
              <div className="text-lg font-bold text-primary-light">{nodeCount}</div>
              <div className="text-[11px] text-text-muted uppercase tracking-wider">Nodes</div>
            </div>
            <div className="flex-1 glass rounded-xl p-3 text-center">
              <div className="text-lg font-bold text-secondary">{edgeCount}</div>
              <div className="text-[11px] text-text-muted uppercase tracking-wider">Edges</div>
            </div>
          </div>

          {/* Add Edge Form */}
          <div>
            <h3 className="text-xs font-medium uppercase tracking-wider text-text-muted mb-3">
              Add Connection
            </h3>
            <form onSubmit={handleAddEdge} className="space-y-2.5">
              <input
                type="text"
                value={fromNode}
                onChange={(e) => setFromNode(e.target.value)}
                placeholder="From (e.g. vitalik.eth)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-dark-800/80 border border-glass-border text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/25 transition-all duration-200"
              />
              <input
                type="text"
                value={toNode}
                onChange={(e) => setToNode(e.target.value)}
                placeholder="To (e.g. nick.eth)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-dark-800/80 border border-glass-border text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/25 transition-all duration-200"
              />
              <button
                type="submit"
                disabled={!fromNode.trim() || !toNode.trim()}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-dark disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium transition-all duration-200 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add Edge
              </button>
            </form>
          </div>

          {/* Bulk Add */}
          <div>
            <button
              onClick={() => setShowBulk(!showBulk)}
              className="flex items-center justify-between w-full text-xs font-medium uppercase tracking-wider text-text-muted hover:text-text-secondary transition-colors duration-200 cursor-pointer"
            >
              <span>Bulk Import</span>
              {showBulk ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
            {showBulk && (
              <div className="mt-3 space-y-2.5 animate-fade-in">
                <textarea
                  value={bulkText}
                  onChange={(e) => setBulkText(e.target.value)}
                  placeholder={"vitalik, nick\nbrantly, rainbowwallet\nens, nick"}
                  rows={4}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-dark-800/80 border border-glass-border text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/25 transition-all duration-200 resize-none font-mono text-xs"
                />
                <button
                  onClick={handleBulkAdd}
                  disabled={!bulkText.trim()}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl glass hover:bg-glass-hover disabled:opacity-40 disabled:cursor-not-allowed text-text-secondary hover:text-text-primary text-sm font-medium transition-all duration-200 cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  Import
                </button>
              </div>
            )}
          </div>

          {/* Help */}
          <div>
            <button
              onClick={() => setShowHelp(!showHelp)}
              className="flex items-center justify-between w-full text-xs font-medium uppercase tracking-wider text-text-muted hover:text-text-secondary transition-colors duration-200 cursor-pointer"
            >
              <span>Instructions</span>
              <Info className="w-3.5 h-3.5" />
            </button>
            {showHelp && (
              <div className="mt-3 space-y-2 text-xs text-text-muted animate-fade-in">
                <div className="flex items-start gap-2">
                  <MousePointer className="w-3.5 h-3.5 mt-0.5 text-text-muted flex-shrink-0" />
                  <span><strong className="text-text-secondary">Double-click</strong> a node to view its ENS profile</span>
                </div>
                <div className="flex items-start gap-2">
                  <Plus className="w-3.5 h-3.5 mt-0.5 text-text-muted flex-shrink-0" />
                  <span>Use the <strong className="text-text-secondary">toolbar</strong> above the graph to add/edit nodes and edges interactively</span>
                </div>
                <div className="flex items-start gap-2">
                  <Trash2 className="w-3.5 h-3.5 mt-0.5 text-text-muted flex-shrink-0" />
                  <span>Select an edge and press <strong className="text-text-secondary">Delete</strong> or use the toolbar to remove it</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Graph Area */}
      <div className="flex-1 relative">
        {/* Status toast */}
        {status && (
          <div
            className={`absolute top-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium shadow-lg animate-fade-in ${
              status.type === 'success'
                ? 'bg-success/15 text-success border border-success/20'
                : 'bg-error/15 text-error border border-error/20'
            }`}
          >
            {status.type === 'success' ? (
              <Check className="w-4 h-4" />
            ) : (
              <AlertCircle className="w-4 h-4" />
            )}
            {status.message}
          </div>
        )}

        {/* Graph controls */}
        <div className="absolute bottom-4 right-4 z-10 flex flex-col gap-1.5">
          <button
            onClick={zoomIn}
            className="p-2.5 rounded-xl glass hover:bg-glass-hover text-text-secondary hover:text-text-primary transition-all duration-200 cursor-pointer"
            title="Zoom in"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={zoomOut}
            className="p-2.5 rounded-xl glass hover:bg-glass-hover text-text-secondary hover:text-text-primary transition-all duration-200 cursor-pointer"
            title="Zoom out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={fitAll}
            className="p-2.5 rounded-xl glass hover:bg-glass-hover text-text-secondary hover:text-text-primary transition-all duration-200 cursor-pointer"
            title="Fit all"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>

        {/* Empty state */}
        {nodeCount === 0 && (
          <div className="absolute inset-0 flex items-center justify-center z-[1] pointer-events-none">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full glass mb-4">
                <Plus className="w-7 h-7 text-text-muted" />
              </div>
              <p className="text-text-muted text-sm">
                No connections yet.
                <br />
                Add pairs using the sidebar.
              </p>
            </div>
          </div>
        )}

        {/* Vis.js container */}
        <div
          ref={container}
          className="w-full h-full bg-dark-950/50"
        />
      </div>
    </div>
  );
};

export default GraphPage;
