import React from 'react';
import { Link } from 'react-router-dom';

import Photo from '../Photo';

import breadboardWires from 'url:/src/assets/media/oaks/breadboard-wires.jpg';
import nineSensors from 'url:/src/assets/media/oaks/nine-sensors.jpg';
import pumpAndTees from 'url:/src/assets/media/oaks/pump-and-tees.jpg';
import solderedBoard from 'url:/src/assets/media/oaks/soldered-board.jpg';
import valves from 'url:/src/assets/media/oaks/valves.jpg';
import wiredSeedlings from 'url:/src/assets/media/oaks/wired-seedlings.jpg';

const Oaks4 = () => (
  <div className="container">
    <article className="content">
      <div className="main">
        <h1 className="blog_title">The Oaks, pt 4: Nine Sensors</h1>
        <p>
          A Raspberry Pi can&apos;t read these moisture sensors directly. They
          need a little translator board in between, and the translator boards
          come with their pins loose in the bag. So step one was soldering.
        </p>
        <p>
          My soldering iron ran on batteries, and it was not up to the job. I
          dug up a plug-in one, and it was barely better: I did the first pin in
          what I&apos;ll call a questionable way, which is to melt the solder
          onto the iron, then dab it on the pin and hope. So I went to the store
          and bought a real one. Much better!
        </p>
        <Photo
          src={solderedBoard}
          alt="Close-up of a small blue circuit board with a row of ten shiny solder joints, held in a metal clip"
          width={1200}
          height={900}
        >
          The finished board. The big blob on the left is the questionable one.
        </Photo>
        <p>
          The first sensor went into the first pot, and it worked. A number!
          From a tree! Then the rest of the parts showed up, and I spent an
          evening on the rug with the other eight.
        </p>
        <Photo
          src={nineSensors}
          alt="A column of black moisture sensors with their cables, lined up on a red patterned rug next to a white breadboard"
          width={900}
          height={1200}
        >
          Before.
        </Photo>
        <Photo
          src={breadboardWires}
          alt="The same breadboard buried under a tangle of red, orange, yellow, green, blue, and white wires"
          width={900}
          height={1200}
        >
          After.
        </Photo>
        <p>
          Amazingly, they all worked. Two of them were swapped, which I found
          out by dipping one in a cup of water and watching the wrong pot get
          wet. And then, right at the end of the night, the Pi dropped off the
          WiFi, and that took another hour to figure out. :/
        </p>
        <Photo
          src={wiredSeedlings}
          alt="Nine oak seedlings in black pots under a grow light, each with a sensor and colorful wires, and a small fan hanging to the left"
          width={1200}
          height={676}
        >
          All nine, wired up, with a fan for a bit of a breeze.
        </Photo>
        <p>
          Now every pot reports in every ten minutes, and you can{' '}
          <Link to="/programming/oaks">see the readings for yourself</Link>. One
          thing I&apos;ve learned: the number depends a lot on where you stick
          the sensor. I moved one in the same pot and it went from 38% to 69%.
          So I trust the direction more than the number. A line going slowly
          down is a pot drying out.
        </p>
        <p>
          You may have noticed that nothing in this post has watered a plant.
          Correct! The Pi is keeping a diary of when it would have watered, and
          I&apos;m still the one holding the watering can. But the pump and the
          tubing are coming together, and the first few valves are here.
        </p>
        <Photo
          src={pumpAndTees}
          alt="A small pump connected to a chain of four black T-shaped tube splitters, next to a coil of clear tubing"
          width={900}
          height={1200}
        />
        <Photo
          src={valves}
          alt="Four small metal and white plastic valves lined up on a desk, each with a short piece of clear tube and red and black wires"
          width={1200}
          height={900}
        >
          Four valves down, five to go.
        </Photo>
        <p>
          Next comes the part with actual water in it. I&apos;ll be testing that
          with the hoses in a bucket.
        </p>
        <hr />
        <p>
          Previously: <Link to="/blog/oaks-3">pt 3, Permission to Build</Link>
        </p>
      </div>
    </article>
  </div>
);

export default Oaks4;
