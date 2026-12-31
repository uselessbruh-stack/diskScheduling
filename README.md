# Disk Scheduling Simulator

An interactive educational tool for visualizing and comparing Operating System disk scheduling algorithms. Understand how different scheduling strategies affect disk seek time and I/O performance.

![Disk Scheduling Simulator preview](./preview.png)

## Overview

Disk Scheduling Simulator is a web-based visualization platform that helps students and developers understand various disk scheduling algorithms used in operating systems. It provides interactive simulations comparing different algorithms side-by-side to demonstrate their performance characteristics and trade-offs.

## Features

- **Multiple Scheduling Algorithms**:
  - FCFS (First Come First Served)
  - SSTF (Shortest Seek Time First)
  - SCAN
  - C-SCAN (Circular SCAN)
  - LOOK
  - C-LOOK (Circular LOOK)
  
- **Interactive Visualization**: Real-time visualization of disk head movement and seek operations
- **Performance Metrics**: Compare total seek time and average rotational latency
- **Step-by-Step Simulation**: Watch algorithm execution step-by-step
- **Customizable Parameters**: Set disk size, head position, and request patterns
- **Algorithm Comparison**: Compare multiple algorithms simultaneously
- **Educational Focus**: Learn algorithm characteristics and trade-offs

## Tech Stack

- **Frontend**: React 19.2
- **Build Tool**: Vite 8.0
- **Styling**: Tailwind CSS 4.2
- **Language**: JavaScript (JSX)
- **Linting**: ESLint with React rules

## Installation

### Prerequisites
- Node.js 16+ and npm

### Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd diskScheduling
```

2. Install dependencies:
```bash
npm install
```

## Usage

### Development Mode

```bash
npm run dev
```

Open your browser and navigate to `http://localhost:5173`

### Production Build

```bash
npm run build
```

### Lint Code

```bash
npm run lint
```

### Preview Build

```bash
npm run preview
```

## Project Structure

```
diskScheduling/
├── src/
│   ├── components/      # React components for visualization
│   ├── assets/          # Static assets and images
│   ├── App.jsx          # Main application component
│   ├── main.jsx         # Application entry point
│   ├── index.css        # Global styles
│   └── algorithms.js    # Disk scheduling algorithm implementations
├── public/              # Public static files
├── index.html           # HTML entry point
├── vite.config.js       # Vite configuration
├── eslint.config.js     # ESLint configuration
├── package.json         # Project metadata and dependencies
└── README.md
```

## Disk Scheduling Algorithms Explained

### FCFS (First Come First Served)
- Processes requests in the order they arrive
- Simple but inefficient for large disk queues
- High seek times

### SSTF (Shortest Seek Time First)
- Selects the request with minimum seek time from current head position
- Reduces average seek time
- Can cause starvation of distant requests

### SCAN
- Disk head moves in one direction, servicing all requests
- When reaching the end, reverses direction
- Fair distribution, eliminates starvation
- Also called "Elevator Algorithm"

### C-SCAN (Circular SCAN)
- Head moves in one direction only
- When reaching the end, returns to the beginning without servicing
- More uniform wait times than SCAN

### LOOK
- Similar to SCAN but doesn't go all the way to the disk ends
- Head reverses when no more requests in current direction
- More efficient than SCAN

### C-LOOK (Circular LOOK)
- Combines LOOK and C-SCAN concepts
- More efficient for typical workloads

## Performance Metrics

The simulator tracks and displays:
- **Total Seek Time**: Sum of all head movements
- **Average Seek Time**: Mean seek time per request
- **Maximum Seek Time**: Longest single seek operation
- **Head Movement**: Visual representation of disk head path

## Interactive Scenarios

1. **Uniform Distribution**: Requests spread evenly across disk
2. **Clustered Requests**: Requests concentrated in specific regions
3. **Edge Cases**: Extreme scenarios to test algorithm behavior
4. **Custom Patterns**: Create your own request sequences

## Learning Objectives

- Understand disk I/O operations and scheduling
- Compare algorithm performance characteristics
- Learn about seek time optimization
- Understand starvation and fairness issues
- Apply algorithm knowledge to real-world scenarios

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

## Performance

- Optimized React rendering with hooks
- Efficient algorithm implementations
- Smooth animations and transitions
- Low memory footprint for large disk sizes

## Contributing

Contributions are welcome! Please feel free to submit issues and pull requests.

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Future Enhancements

- N-Step SCAN algorithm
- Deadline scheduling algorithms
- Priority-based scheduling
- I/O queue simulation
- Advanced performance metrics
- Export simulation data
- Real disk workload traces

## References

- Abraham Silberschatz, Peter B. Galvin, Greg Gagne - "Operating System Concepts"
- Disk Scheduling Algorithms research papers
- I/O Performance optimization techniques

## Educational Uses

- Operating Systems courses and labs
- Computer Science curriculum
- Self-paced learning of disk I/O concepts
- Interactive demonstrations in lectures
- Performance analysis and optimization studies
