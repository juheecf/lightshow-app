import { useState, useEffect } from "react";
import { ChromePicker } from "react-color";
import { saveAs } from "file-saver";

export default function App() {
  const [selectedBlock, setSelectedBlock] = useState(null);
  const [color, setColor] = useState("#ff0000");
  const [timeline, setTimeline] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);

  const blocks = ["S1","S2","S3","S4","A","B","C","AA","BB","CC"];

  const addEvent = () => {
    if (!selectedBlock) return;
    setTimeline([...timeline, {
      time: currentTime,
      blocks: [selectedBlock],
      color,
      effect: "pulse",
      duration: 2
    }]);
  };

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(timeline, null, 2)], { type: "application/json" });
    saveAs(blob, "lightshow.json");
  };

  useEffect(() => {
    let interval;
    if (isPlaying) {
      interval = setInterval(() => setCurrentTime(t => t+0.1), 100);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  const activeColors = {};
  timeline.forEach(ev => {
    if (currentTime >= ev.time && currentTime <= ev.time + ev.duration) {
      ev.blocks.forEach(b => activeColors[b] = ev.color);
    }
  });

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold mb-2">Lightstick Show Designer</h1>

      <svg width="400" height="300" className="border mb-4">
        {blocks.map((b, i) => (
          <rect
            key={b}
            x={50 + (i%5)*60}
            y={50 + Math.floor(i/5)*60}
            width="50"
            height="50"
            fill={activeColors[b] || "#e5e7eb"}
            stroke={selectedBlock===b ? "blue" : "black"}
            onClick={() => setSelectedBlock(b)}
          />
        ))}
        {blocks.map((b, i) => (
          <text
            key={b+"label"}
            x={50 + (i%5)*60 + 25}
            y={50 + Math.floor(i/5)*60 + 28}
            textAnchor="middle"
            fontSize="12"
          >
            {b}
          </text>
        ))}
      </svg>

      <ChromePicker color={color} onChange={c => setColor(c.hex)} />

      <button className="mt-2 px-3 py-1 bg-green-500 text-white rounded" onClick={addEvent}>
        Add Event
      </button>

      <pre className="mt-4 bg-gray-100 p-2 text-xs h-40 overflow-y-scroll">
        {JSON.stringify(timeline, null, 2)}
      </pre>

      <div className="flex gap-2 mt-2">
        <button className="px-3 py-1 bg-blue-500 text-white rounded"
                onClick={() => setIsPlaying(true)}>Play</button>
        <button className="px-3 py-1 bg-gray-500 text-white rounded"
                onClick={() => setIsPlaying(false)}>Pause</button>
        <button className="px-3 py-1 bg-red-500 text-white rounded"
                onClick={() => { setIsPlaying(false); setCurrentTime(0); }}>Stop</button>
      </div>
      <div className="mt-1 text-sm">Time: {currentTime.toFixed(1)}s</div>

      <button className="mt-4 px-3 py-1 bg-blue-600 text-white rounded" onClick={exportJSON}>
        Export JSON
      </button>
    </div>
  );
}
