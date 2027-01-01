# Slot car game for the browser (open source, JavaScript)

A small slot car racing game with one button: hold to accelerate, let go before the curves. Too fast, and the tail swings out until the car flies off the track. Ten laps against the computer.

**[Play it now](https://bahoz420.github.io/slot-car-game/)**, on a computer or a phone. No download, no sign-up, no ads.

[![Slot car track from above, an orange and a turquoise car in the curves](screenshot.png)](https://bahoz420.github.io/slot-car-game/)

*Deutsch: [siehe unten](#deutsch)*

## What is in here

| File | What it does |
|---|---|
| [physics.js](physics.js) | track, car and computer driver, about 95 lines without any drawing, works in Node.js too |
| [index.html](index.html) | the game: picture on a canvas, controls, motor sound, laps |
| [test.js](test.js) | checks that the track closes, that full throttle ends in a curve and that the computer stays on for two minutes |

No libraries and no build step. Download the repo, open `index.html`, change something, reload.

## Build your own track

The track is a list at the top of `physics.js`. Lengths are in cm, a positive angle turns right:

```js
const TRACK = [
  { length: 100 },              // a straight
  { radius: 30, angle: 90 },    // a right-hand curve
  { radius: 20, angle: -90 },   // a left-hand curve
  // ...
];
```

`node test.js` tells you whether the loop closes. If the track gets bigger, adjust `BOX` in `index.html`, the part of the table that is shown.

## How the physics works

A slot car cannot steer. The slot holds the nose, and the only question is how far the tail swings out.

1. **Motor.** It pulls hardest at a standstill and fades towards the top speed: `pull = power × throttle × (1 − speed / topSpeed)`. Let go, and the motor brakes in proportion to the speed.
2. **Curve.** The car wants to go straight on. The sideways acceleration is `speed² / radius`. Twice as fast means four times the force.
3. **Tail.** It behaves like a spring with damping: the force pushes it out, the tyres pull it back. So it reacts a moment late, which gives you a warning before you lose the car.
4. **Off.** When the tail hangs out by more than 0.9 radians (about 52 degrees), the pin leaves the slot.

In a steady curve that gives a speed limit: `speed = √(maxSlide × grip × radius)`. With the values here that is 134 cm/s in a 20 cm curve and 164 cm/s in a 30 cm curve. In a quick curve you can be faster for a moment, because the tail needs time to swing. The computer driver uses the same formula, looks 90 cm ahead and lets go in time.

Each car has its own slot. The inner one is shorter but tighter, as on a real track, so both are about equally fast.

## Deutsch

Kleines Autorennbahn-Spiel für den Browser: Taste oder Bildschirm halten gibt Gas, vor der Kurve loslassen. Wer zu schnell ist, fliegt raus. Zehn Runden gegen den Computer, ohne Download und ohne Werbung: [hier spielen](https://bahoz420.github.io/slot-car-game/). Der Code ist frei, die Strecke ist eine kurze Liste am Anfang von `physics.js` und lässt sich leicht umbauen.

## About

Made by the developers of [Racr: Slot Car](https://racr.fluxera.us), a 3D slot car game for Android with loops, jumps, a story that starts in 1984, races for two to six players on one device and online races. The iPhone version is on its way. This mini game was written from scratch and shares no code with it.

License: [MIT](LICENSE). Build a track you like? Show it in an issue.
