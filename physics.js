// Slot car physics without a picture: the track, one car, a computer driver. Lengths in cm, time in seconds.
// Works in the browser (global `slotcar`) and in Node.js (require("./physics.js")). No dependencies.
(function () {
  "use strict";

  // Change the track here. Curves: positive angle = right turn, in degrees. test.js checks that the loop closes.
  const TRACK = [
    { length: 100 }, { radius: 30, angle: 90 }, { length: 40 }, { radius: 20, angle: 180 }, { length: 10 },
    { radius: 20, angle: -90 }, { length: 20 }, { radius: 20, angle: -90 }, { length: 10 }, { radius: 20, angle: 90 },
    { length: 50 }, { radius: 30, angle: 90 }, { length: 30 }, { radius: 30, angle: 90 }, { length: 40 },
  ];

  const CAR = {
    power: 330,     // acceleration at a standstill with the throttle fully open, cm/s²
    topSpeed: 270,  // where the motor's pull has faded to nothing, cm/s
    brake: 3.2,     // the motor brakes when you let go: speed lost per second, as a multiple of the speed
    grip: 1000,     // sideways acceleration at which the tail hangs out by one radian, cm/s²
    stiffness: 130, // how hard the tyres pull the tail back in
    damping: 9,     // how fast it stops swinging
    maxSlide: 0.9,  // tail angle in radians at which the pin leaves the slot
  };

  const rad = Math.PI / 180;

  /** One slot, `offset` cm to the right of the middle. The inner slot of a curve is shorter and tighter than the outer one. */
  function buildLane(track, offset) {
    let x = 0, y = 0, heading = 0, start = 0;
    const pieces = track.map((t) => {
      const turn = t.radius ? Math.sign(t.angle) : 0;
      const radius = t.radius ? t.radius - turn * offset : Infinity;
      const length = t.radius ? radius * Math.abs(t.angle) * rad : t.length;
      const p = { x: x - Math.sin(heading) * offset, y: y + Math.cos(heading) * offset, heading, turn, radius, length, start };
      if (turn) {
        const next = heading + t.angle * rad;
        x += turn * t.radius * (Math.sin(next) - Math.sin(heading));
        y -= turn * t.radius * (Math.cos(next) - Math.cos(heading));
        heading = next;
      } else {
        x += Math.cos(heading) * t.length;
        y += Math.sin(heading) * t.length;
      }
      start += length;
      return p;
    });
    return { pieces, length: start, end: { x, y, heading } };
  }

  function pieceAt(lane, distance) {
    const s = ((distance % lane.length) + lane.length) % lane.length;
    const p = lane.pieces.findLast((q) => q.start <= s);
    return { p, along: s - p.start };
  }

  /** Where the slot is after `distance` cm, and which way it points. */
  function poseAt(lane, distance) {
    const { p, along } = pieceAt(lane, distance);
    if (!p.turn) return { x: p.x + Math.cos(p.heading) * along, y: p.y + Math.sin(p.heading) * along, heading: p.heading };
    const heading = p.heading + (p.turn * along) / p.radius;
    return { x: p.x + p.turn * p.radius * (Math.sin(heading) - Math.sin(p.heading)), y: p.y - p.turn * p.radius * (Math.cos(heading) - Math.cos(p.heading)), heading };
  }

  const newCar = (distance = 0) => ({ distance, speed: 0, slide: 0, slideSpeed: 0, off: false });

  /** Moves the car by dt seconds. throttle: 0 to 1. Returns true in the step in which it flies off. */
  function step(car, lane, throttle, dt) {
    if (car.off) return false;
    const pull = CAR.power * throttle * (1 - car.speed / CAR.topSpeed);
    const drag = CAR.brake * car.speed * (1 - throttle);
    car.speed = Math.max(0, car.speed + (pull - drag) * dt);
    car.distance += car.speed * dt;
    // In a curve the car wants to go straight on. The pin holds the nose, so the tail swings out like a spring.
    const { p } = pieceAt(lane, car.distance);
    const sideways = p.turn ? (-p.turn * car.speed * car.speed) / p.radius : 0;
    car.slideSpeed += (CAR.stiffness * (sideways / CAR.grip - car.slide) - CAR.damping * car.slideSpeed) * dt;
    car.slide += car.slideSpeed * dt;
    car.off = Math.abs(car.slide) > CAR.maxSlide;
    return car.off;
  }

  /** The computer driver: full throttle until it has to brake for the next curve. skill 1 is on the limit. */
  function drive(car, lane, skill) {
    for (let ahead = 0; ahead < 90; ahead += 3) {
      const { p } = pieceAt(lane, car.distance + ahead);
      if (!p.turn) continue;
      const safe = skill * Math.sqrt(0.75 * CAR.maxSlide * CAR.grip * p.radius);
      if (car.speed - CAR.brake * ahead * 0.8 > safe) return 0; // letting go costs `brake` cm/s per cm travelled
    }
    return 1;
  }

  const api = { TRACK, CAR, buildLane, poseAt, newCar, step, drive };
  if (typeof module !== "undefined") module.exports = api;
  else globalThis.slotcar = api;
})();
