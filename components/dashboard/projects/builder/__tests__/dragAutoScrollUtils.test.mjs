import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeDragAutoScrollStep,
  computeEdgeScrollSpeed,
  isEligibleDragDataTransfer,
  isPointerInsideRect,
} from '../shared/dragAutoScrollUtils.js';

test('isPointerInsideRect validates bounds and rejects synthetic (0,0) drag-end coords', () => {
  const rect = { left: 0, right: 500, top: 0, bottom: 500 };
  assert.equal(isPointerInsideRect(0, 0, rect), false);
  assert.equal(isPointerInsideRect(10, 10, rect), true);
  assert.equal(isPointerInsideRect(-1, 10, rect), false);
  assert.equal(isPointerInsideRect(501, 10, rect), false);
});

test('computeEdgeScrollSpeed detects edges, direction, progressive speed, short containers, and central deadzone', () => {
  const args = { edgeStart: 100, edgeEnd: 700, threshold: 88, maxSpeedPerSec: 1100 };

  // Outside container -> 0
  assert.equal(computeEdgeScrollSpeed({ ...args, pointer: 50 }), 0);
  assert.equal(computeEdgeScrollSpeed({ ...args, pointer: 750 }), 0);

  // Center zone -> 0
  assert.equal(computeEdgeScrollSpeed({ ...args, pointer: 400 }), 0);
  assert.equal(computeEdgeScrollSpeed({ ...args, pointer: 188 }), 0);
  assert.equal(computeEdgeScrollSpeed({ ...args, pointer: 612 }), 0);

  // Top edge -> negative, faster closer to edgeStart
  const nearTop = computeEdgeScrollSpeed({ ...args, pointer: 168 });
  const veryNearTop = computeEdgeScrollSpeed({ ...args, pointer: 108 });
  assert.ok(nearTop < 0);
  assert.ok(veryNearTop < nearTop);

  // Bottom edge -> positive, faster closer to edgeEnd
  const nearBottom = computeEdgeScrollSpeed({ ...args, pointer: 632 });
  const veryNearBottom = computeEdgeScrollSpeed({ ...args, pointer: 692 });
  assert.ok(nearBottom > 0);
  assert.ok(veryNearBottom > nearBottom);

  // Short scroll container (120px tall < 2 * 88px) caps threshold cleanly to 60px
  assert.ok(
    computeEdgeScrollSpeed({ edgeStart: 0, edgeEnd: 120, threshold: 88, maxSpeedPerSec: 1100, pointer: 30 }) < 0,
  );
  assert.equal(
    computeEdgeScrollSpeed({ edgeStart: 0, edgeEnd: 120, threshold: 88, maxSpeedPerSec: 1100, pointer: 60 }),
    0,
  );
  assert.ok(
    computeEdgeScrollSpeed({ edgeStart: 0, edgeEnd: 120, threshold: 88, maxSpeedPerSec: 1100, pointer: 90 }) > 0,
  );
});

test('computeDragAutoScrollStep uses time-based dtSeconds, clamps boundaries, and supports horizontal overflow', () => {
  const containerRect = { top: 100, bottom: 700, left: 200, right: 1000 };

  // At scrollTop === 0, upward edge does not produce negative scroll
  assert.deepEqual(
    computeDragAutoScrollStep({
      pointerX: 500,
      pointerY: 110,
      containerRect,
      scrollTop: 0,
      scrollLeft: 0,
      scrollHeight: 2000,
      scrollWidth: 800,
      clientHeight: 600,
      clientWidth: 800,
      dtSeconds: 0.016,
    }),
    { dx: 0, dy: 0 },
  );

  // At scrollTop === maxScrollTop, downward edge stops
  assert.deepEqual(
    computeDragAutoScrollStep({
      pointerX: 500,
      pointerY: 690,
      containerRect,
      scrollTop: 1400,
      scrollLeft: 0,
      scrollHeight: 2000,
      scrollWidth: 800,
      clientHeight: 600,
      clientWidth: 800,
      dtSeconds: 0.016,
    }),
    { dx: 0, dy: 0 },
  );

  // Time-based scaling: larger dtSeconds yields larger scroll step (clamped to maxFrameDtSec)
  const step16ms = computeDragAutoScrollStep({
    pointerX: 500,
    pointerY: 690,
    containerRect,
    scrollTop: 200,
    scrollHeight: 2000,
    clientHeight: 600,
    dtSeconds: 0.016,
  });
  const step32ms = computeDragAutoScrollStep({
    pointerX: 500,
    pointerY: 690,
    containerRect,
    scrollTop: 200,
    scrollHeight: 2000,
    clientHeight: 600,
    dtSeconds: 0.032,
  });
  assert.ok(step16ms.dy > 0);
  assert.ok(step32ms.dy > step16ms.dy);

  // Horizontal overflow enabled -> scrolls horizontally near right edge
  const horiz = computeDragAutoScrollStep({
    pointerX: 990,
    pointerY: 400,
    containerRect,
    scrollTop: 200,
    scrollLeft: 50,
    scrollHeight: 2000,
    scrollWidth: 1600,
    clientHeight: 600,
    clientWidth: 800,
    dtSeconds: 0.016,
    horizontal: true,
  });
  assert.ok(horiz.dx > 0);
  assert.equal(horiz.dy, 0);
});

test('isEligibleDragDataTransfer accepts builder MIME types and rejects unrelated/file drags', () => {
  assert.equal(
    isEligibleDragDataTransfer(
      { types: ['application/x-studio-block-index'] },
      ['application/x-studio-block-index', 'application/x-studio-library-type'],
    ),
    true,
  );
  assert.equal(
    isEligibleDragDataTransfer(
      { types: ['Files'] },
      ['application/x-studio-block-index', 'application/x-studio-library-type'],
    ),
    false,
  );
  assert.equal(isEligibleDragDataTransfer(null, ['application/x-studio-block-index']), false);
});
