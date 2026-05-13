/**
 * Disk Scheduling Algorithm Engine
 * Each algorithm returns: { order: number[], steps: { from, to, cost }[], totalSeek: number }
 */

function buildResult(order) {
  const steps = [];
  let totalSeek = 0;
  for (let i = 0; i < order.length - 1; i++) {
    const cost = Math.abs(order[i + 1] - order[i]);
    steps.push({ from: order[i], to: order[i + 1], cost });
    totalSeek += cost;
  }
  return { order, steps, totalSeek };
}

export function fcfs(requests, head) {
  const order = [head, ...requests];
  return buildResult(order);
}

export function sstf(requests, head) {
  const order = [head];
  const remaining = [...requests];
  let current = head;

  while (remaining.length > 0) {
    let minDist = Infinity;
    let minIdx = -1;
    for (let i = 0; i < remaining.length; i++) {
      const dist = Math.abs(remaining[i] - current);
      if (dist < minDist) {
        minDist = dist;
        minIdx = i;
      }
    }
    current = remaining[minIdx];
    order.push(current);
    remaining.splice(minIdx, 1);
  }
  return buildResult(order);
}

export function scan(requests, head, direction, diskSize) {
  const order = [head];
  const sorted = [...requests].sort((a, b) => a - b);
  const left = sorted.filter(r => r < head);
  const right = sorted.filter(r => r >= head);

  if (direction === 'right') {
    order.push(...right);
    if (right.length === 0 || right[right.length - 1] !== diskSize - 1) {
      order.push(diskSize - 1);
    }
    order.push(...left.reverse());
  } else {
    order.push(...left.reverse());
    if (left.length === 0 || left[0] !== 0) {
      order.push(0);
    }
    order.push(...right);
  }
  return buildResult(order);
}

export function cscan(requests, head, direction, diskSize) {
  const order = [head];
  const sorted = [...requests].sort((a, b) => a - b);
  const left = sorted.filter(r => r < head);
  const right = sorted.filter(r => r >= head);

  if (direction === 'right') {
    order.push(...right);
    if (right.length === 0 || right[right.length - 1] !== diskSize - 1) {
      order.push(diskSize - 1);
    }
    if (left.length === 0 || left[0] !== 0) {
      order.push(0);
    }
    order.push(...left);
  } else {
    order.push(...left.reverse());
    if (left.length === 0 || left[0] !== 0) {
      order.push(0);
    }
    if (right.length === 0 || right[right.length - 1] !== diskSize - 1) {
      order.push(diskSize - 1);
    }
    order.push(...right.reverse());
  }
  return buildResult(order);
}

export function look(requests, head, direction) {
  const order = [head];
  const sorted = [...requests].sort((a, b) => a - b);
  const left = sorted.filter(r => r < head);
  const right = sorted.filter(r => r >= head);

  if (direction === 'right') {
    order.push(...right);
    order.push(...left.reverse());
  } else {
    order.push(...left.reverse());
    order.push(...right);
  }
  return buildResult(order);
}

export function clook(requests, head, direction) {
  const order = [head];
  const sorted = [...requests].sort((a, b) => a - b);
  const left = sorted.filter(r => r < head);
  const right = sorted.filter(r => r >= head);

  if (direction === 'right') {
    order.push(...right);
    order.push(...left);
  } else {
    order.push(...left.reverse());
    order.push(...right.reverse());
  }
  return buildResult(order);
}

export const algorithms = {
  FCFS: fcfs,
  SSTF: sstf,
  SCAN: scan,
  'C-SCAN': cscan,
  LOOK: look,
  'C-LOOK': clook,
};

export function runAlgorithm(name, requests, head, direction, diskSize) {
  const algo = algorithms[name];
  if (!algo) throw new Error(`Unknown algorithm: ${name}`);
  if (name === 'SCAN' || name === 'C-SCAN') {
    return algo(requests, head, direction, diskSize);
  }
  if (name === 'LOOK' || name === 'C-LOOK') {
    return algo(requests, head, direction);
  }
  return algo(requests, head);
}
