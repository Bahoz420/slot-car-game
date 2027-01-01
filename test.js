// node test.js
const assert = require("node:assert/strict");
const { TRACK, buildLane, poseAt, newCar, step, drive } = require("./physics.js");
const near = (a, b, what) => assert.ok(Math.abs(a - b) < 1e-6, `${what}: ${a} is not ${b}`);
const DT = 1 / 240;

const middle = buildLane(TRACK, 0);
near(middle.end.x, 0, "the loop closes in x");
near(middle.end.y, 0, "the loop closes in y");
near(middle.end.heading, 2 * Math.PI, "the loop closes in direction");

const lanes = [buildLane(TRACK, -4.5), buildLane(TRACK, 4.5)];
assert.ok(lanes[0].length > lanes[1].length, "the outer slot is longer");
for (const lane of lanes) {
  for (const p of lane.pieces.slice(1)) { // no jump where two pieces meet
    const a = poseAt(lane, p.start - 1e-9), b = poseAt(lane, p.start + 1e-9);
    near(a.x, b.x, "x at a joint");
    near(a.y, b.y, "y at a joint");
  }
  near(poseAt(lane, lane.length + 7).x, poseAt(lane, 7).x, "the second lap is the first");
}

function race(lane, throttle, seconds) {
  const car = newCar();
  let worst = 0;
  for (let t = 0; t < seconds && !car.off; t += DT) {
    step(car, lane, throttle(car), DT);
    worst = Math.max(worst, Math.abs(car.slide));
  }
  return { laps: car.distance / lane.length, off: car.off, worst };
}

for (const lane of lanes) {
  const flat = race(lane, () => 1, 60);
  assert.ok(flat.off && flat.laps < 1, "full throttle ends in a curve");
  const computer = race(lane, (c) => drive(c, lane, 0.85), 120);
  assert.ok(!computer.off, "the computer stays on the track for two minutes");
  const timid = race(lane, () => 0.35, 120);
  assert.ok(!timid.off && timid.laps < computer.laps, "a constant third of the throttle is safe but slower");
  console.log(`slot of ${lane.length.toFixed(0)} cm: computer ${(120 / computer.laps).toFixed(2)} s a lap (slide ${computer.worst.toFixed(2)}), timid ${(120 / timid.laps).toFixed(2)} s`);
}
const parked = newCar();
step(parked, lanes[0], 0, DT);
assert.equal(parked.distance, 0, "no throttle, no movement");
console.log("ok");
