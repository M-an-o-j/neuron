import { useState, useRef, useEffect } from 'react';
import { Brain } from 'lucide-react';

export default function NeuralNetworkViz() {
  // Network structure: 2 inputs -> 3 hidden1 -> 3 hidden2 -> 1 output
  const [inputs, setInputs] = useState([0.5, 0.3]);
  const [activationFn, setActivationFn] = useState('sigmoid');
  
  // Weights: [from][to]
  const [w1, setW1] = useState([
    [0.5, 0.3, 0.8],
    [0.2, 0.9, 0.1]
  ]);
  const [w2, setW2] = useState([
    [0.4, 0.6, 0.2],
    [0.7, 0.1, 0.5],
    [0.3, 0.8, 0.4]
  ]);
  const [w3, setW3] = useState([[0.6], [0.3], [0.9]]);
  
  // Biases
  const [b1, setB1] = useState([0.1, 0.2, 0.15]);
  const [b2, setB2] = useState([0.05, 0.1, 0.08]);
  const [b3, setB3] = useState([0.2]);
  
  // Refs for neuron positions
  const neuronRefs = useRef({});
  const [positions, setPositions] = useState({});
  
  // Activation functions
  const sigmoid = (x) => 1 / (1 + Math.exp(-x));
  const tanh = (x) => Math.tanh(x);
  const relu = (x) => Math.max(0, x);
  const leakyRelu = (x) => x > 0 ? x : 0.01 * x;
  const linear = (x) => x;
  
  const activationFunctions = {
    sigmoid,
    tanh,
    relu,
    linear
  };
  
  const activate = (x) => activationFunctions[activationFn](x);
  
  // Forward pass
  const calculate = () => {
    // Hidden layer 1
    const h1 = b1.map((bias, i) => {
      const sum = inputs.reduce((acc, inp, j) => acc + inp * w1[j][i], 0) + bias;
      return activate(sum);
    });
    
    // Hidden layer 2
    const h2 = b2.map((bias, i) => {
      const sum = h1.reduce((acc, h, j) => acc + h * w2[j][i], 0) + bias;
      return activate(sum);
    });
    
    // Output layer
    const output = b3.map((bias, i) => {
      const sum = h2.reduce((acc, h, j) => acc + h * w3[j][i], 0) + bias;
      return activate(sum);
    });
    
    return { h1, h2, output };
  };
  
  const { h1, h2, output } = calculate();
  
  useEffect(() => {
    const newPositions = {};
    Object.keys(neuronRefs.current).forEach(key => {
      const element = neuronRefs.current[key];
      if (element) {
        const rect = element.getBoundingClientRect();
        const parent = element.closest('.network-container');
        if (parent) {
          const parentRect = parent.getBoundingClientRect();
          newPositions[key] = {
            x: rect.left - parentRect.left + rect.width / 2,
            y: rect.top - parentRect.top + rect.height / 2
          };
        }
      }
    });
    setPositions(newPositions);
  }, [inputs, h1, h2, output]);
  
  const updateWeight = (layer, from, to, value) => {
    const val = parseFloat(value) || 0;
    if (layer === 1) {
      const newW = [...w1];
      newW[from][to] = val;
      setW1(newW);
    } else if (layer === 2) {
      const newW = [...w2];
      newW[from][to] = val;
      setW2(newW);
    } else {
      const newW = [...w3];
      newW[from][to] = val;
      setW3(newW);
    }
  };
  
  const updateBias = (layer, idx, value) => {
    const val = parseFloat(value) || 0;
    if (layer === 1) {
      const newB = [...b1];
      newB[idx] = val;
      setB1(newB);
    } else if (layer === 2) {
      const newB = [...b2];
      newB[idx] = val;
      setB2(newB);
    } else {
      const newB = [...b3];
      newB[idx] = val;
      setB3(newB);
    }
  };
  
  const updateInput = (idx, value) => {
    const newInputs = [...inputs];
    newInputs[idx] = parseFloat(value) || 0;
    setInputs(newInputs);
  };
  
  const Neuron = ({ value, label, refKey }) => (
    <div 
      ref={el => neuronRefs.current[refKey] = el}
      className="flex flex-col items-center"
    >
      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold shadow-lg">
        {value.toFixed(3)}
      </div>
      <span className="text-xs mt-1 text-gray-600">{label}</span>
    </div>
  );
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Brain className="w-8 h-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-800">Neural Network Visualizer</h1>
          </div>
          <p className="text-gray-600">Adjust weights, biases, and activation function to see real-time calculations</p>
        </div>
        
        {/* Activation Function Selector */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6 max-w-2xl mx-auto">
          <h3 className="text-lg font-semibold mb-4 text-gray-800 text-center">Activation Function</h3>
          <div className="flex flex-wrap justify-center gap-3">
            {Object.keys(activationFunctions).map((fn) => (
              <button
                key={fn}
                onClick={() => setActivationFn(fn)}
                className={`px-6 py-2 rounded-lg font-medium transition-all ${
                  activationFn === fn
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {fn === 'sigmoid' && 'Sigmoid σ(x)'}
                {fn === 'tanh' && 'Tanh'}
                {fn === 'relu' && 'ReLU'}
                {fn === 'leakyRelu' && 'Leaky ReLU'}
                {fn === 'linear' && 'Linear'}
              </button>
            ))}
          </div>
          <div className="mt-4 text-center text-sm text-gray-600">
            {activationFn === 'sigmoid' && 'σ(x) = 1 / (1 + e^(-x)) - Output: (0, 1)'}
            {activationFn === 'tanh' && 'tanh(x) = (e^x - e^(-x)) / (e^x + e^(-x)) - Output: (-1, 1)'}
            {activationFn === 'relu' && 'ReLU(x) = max(0, x) - Output: [0, ∞)'}
            {activationFn === 'leakyRelu' && 'Leaky ReLU(x) = x if x > 0 else 0.01x - Output: (-∞, ∞)'}
            {activationFn === 'linear' && 'Linear(x) = x - Output: (-∞, ∞)'}
          </div>
        </div>
        
        {/* Network Visualization */}
        <div className="bg-white rounded-xl shadow-xl p-8 mb-8 overflow-x-auto">
          <div className="network-container relative" style={{ minWidth: '900px', minHeight: '400px' }}>
            <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 0 }}>
              {/* Lines from Input to Hidden1 */}
              {inputs.map((_, i) => 
                h1.map((_, j) => {
                  const from = positions[`input-${i}`];
                  const to = positions[`h1-${j}`];
                  if (!from || !to) return null;
                  const weight = w1[i][j];
                  const opacity = Math.abs(weight);
                  const color = weight >= 0 ? '#3b82f6' : '#ef4444';
                  return (
                    <line
                      key={`i-h1-${i}-${j}`}
                      x1={from.x}
                      y1={from.y}
                      x2={to.x}
                      y2={to.y}
                      stroke={color}
                      strokeWidth={Math.abs(weight) * 2 + 0.5}
                      opacity={opacity * 0.6}
                    />
                  );
                })
              )}
              
              {/* Lines from Hidden1 to Hidden2 */}
              {h1.map((_, i) => 
                h2.map((_, j) => {
                  const from = positions[`h1-${i}`];
                  const to = positions[`h2-${j}`];
                  if (!from || !to) return null;
                  const weight = w2[i][j];
                  const opacity = Math.abs(weight);
                  const color = weight >= 0 ? '#3b82f6' : '#ef4444';
                  return (
                    <line
                      key={`h1-h2-${i}-${j}`}
                      x1={from.x}
                      y1={from.y}
                      x2={to.x}
                      y2={to.y}
                      stroke={color}
                      strokeWidth={Math.abs(weight) * 2 + 0.5}
                      opacity={opacity * 0.6}
                    />
                  );
                })
              )}
              
              {/* Lines from Hidden2 to Output */}
              {h2.map((_, i) => {
                const from = positions[`h2-${i}`];
                const to = positions[`output-0`];
                if (!from || !to) return null;
                const weight = w3[i][0];
                const opacity = Math.abs(weight);
                const color = weight >= 0 ? '#3b82f6' : '#ef4444';
                return (
                  <line
                    key={`h2-o-${i}`}
                    x1={from.x}
                    y1={from.y}
                    x2={to.x}
                    y2={to.y}
                    stroke={color}
                    strokeWidth={Math.abs(weight) * 2 + 0.5}
                    opacity={opacity * 0.6}
                  />
                );
              })}
            </svg>
            
            <div className="relative z-10 flex justify-around items-center" style={{ minHeight: '400px' }}>
              {/* Input Layer */}
              <div className="flex flex-col gap-12 items-center">
                <h3 className="text-sm font-semibold text-gray-700 text-center mb-4">Input Layer</h3>
                <div className="flex flex-col gap-16">
                  {inputs.map((val, i) => (
                    <Neuron key={i} value={val} label={`I${i + 1}`} refKey={`input-${i}`} />
                  ))}
                </div>
              </div>
              
              {/* Hidden Layer 1 */}
              <div className="flex flex-col gap-8 items-center">
                <h3 className="text-sm font-semibold text-gray-700 text-center mb-4">Hidden Layer 1</h3>
                <div className="flex flex-col gap-10">
                  {h1.map((val, i) => (
                    <Neuron key={i} value={val} label={`H1-${i + 1}`} refKey={`h1-${i}`} />
                  ))}
                </div>
              </div>
              
              {/* Hidden Layer 2 */}
              <div className="flex flex-col gap-8 items-center">
                <h3 className="text-sm font-semibold text-gray-700 text-center mb-4">Hidden Layer 2</h3>
                <div className="flex flex-col gap-10">
                  {h2.map((val, i) => (
                    <Neuron key={i} value={val} label={`H2-${i + 1}`} refKey={`h2-${i}`} />
                  ))}
                </div>
              </div>
              
              {/* Output Layer */}
              <div className="flex flex-col items-center">
                <h3 className="text-sm font-semibold text-gray-700 text-center mb-4">Output Layer</h3>
                <div 
                  ref={el => neuronRefs.current['output-0'] = el}
                  className="flex flex-col items-center"
                >
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white font-bold shadow-lg text-lg">
                    {output[0].toFixed(3)}
                  </div>
                  <span className="text-xs mt-1 text-gray-600">Output</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Inputs */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">Input Values</h3>
            {inputs.map((val, i) => (
              <div key={i} className="mb-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Input {i + 1}: {val.toFixed(3)}
                </label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={val}
                  onChange={(e) => updateInput(i, e.target.value)}
                  className="w-full"
                />
              </div>
            ))}
          </div>
          
          {/* Weights Input -> Hidden1 */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">Weights: Input → Hidden1</h3>
            <div className="grid grid-cols-3 gap-2 text-xs">
              {w1.map((row, i) => 
                row.map((val, j) => (
                  <input
                    key={`${i}-${j}`}
                    type="number"
                    step="0.1"
                    value={val}
                    onChange={(e) => updateWeight(1, i, j, e.target.value)}
                    className="border rounded px-2 py-1"
                    placeholder={`I${i + 1}→H1-${j + 1}`}
                  />
                ))
              )}
            </div>
          </div>
          
          {/* Biases Hidden1 */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">Biases: Hidden Layer 1</h3>
            <div className="grid grid-cols-3 gap-2">
              {b1.map((val, i) => (
                <input
                  key={i}
                  type="number"
                  step="0.1"
                  value={val}
                  onChange={(e) => updateBias(1, i, e.target.value)}
                  className="border rounded px-2 py-1 text-sm"
                  placeholder={`B H1-${i + 1}`}
                />
              ))}
            </div>
          </div>
          
          {/* Weights Hidden1 -> Hidden2 */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">Weights: Hidden1 → Hidden2</h3>
            <div className="grid grid-cols-3 gap-2 text-xs">
              {w2.map((row, i) => 
                row.map((val, j) => (
                  <input
                    key={`${i}-${j}`}
                    type="number"
                    step="0.1"
                    value={val}
                    onChange={(e) => updateWeight(2, i, j, e.target.value)}
                    className="border rounded px-2 py-1"
                    placeholder={`H1-${i + 1}→H2-${j + 1}`}
                  />
                ))
              )}
            </div>
          </div>
          
          {/* Biases Hidden2 */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">Biases: Hidden Layer 2</h3>
            <div className="grid grid-cols-3 gap-2">
              {b2.map((val, i) => (
                <input
                  key={i}
                  type="number"
                  step="0.1"
                  value={val}
                  onChange={(e) => updateBias(2, i, e.target.value)}
                  className="border rounded px-2 py-1 text-sm"
                  placeholder={`B H2-${i + 1}`}
                />
              ))}
            </div>
          </div>
          
          {/* Weights Hidden2 -> Output */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">Weights: Hidden2 → Output</h3>
            <div className="grid grid-cols-3 gap-2 text-xs">
              {w3.map((row, i) => 
                row.map((val, j) => (
                  <input
                    key={`${i}-${j}`}
                    type="number"
                    step="0.1"
                    value={val}
                    onChange={(e) => updateWeight(3, i, j, e.target.value)}
                    className="border rounded px-2 py-1"
                    placeholder={`H2-${i + 1}→O`}
                  />
                ))
              )}
            </div>
          </div>
          
          {/* Bias Output */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">Bias: Output Layer</h3>
            <input
              type="number"
              step="0.1"
              value={b3[0]}
              onChange={(e) => updateBias(3, 0, e.target.value)}
              className="border rounded px-3 py-2 w-full"
              placeholder="Output Bias"
            />
          </div>
        </div>
        
        <div className="mt-6 text-center text-sm text-gray-600">
          <p>Current activation: <strong>{activationFn}</strong> - Change above to see how different functions affect the network output</p>
        </div>
      </div>
    </div>
  );
}