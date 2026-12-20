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
          The Pi can&apos;t read the moisture sensors by itself; it needs a
          little converter board in between, and those come with the pins not
          attached. So I had to do some soldering.
        </p>
        <p>
          My soldering iron is a battery-powered one, and it just didn&apos;t
          get hot enough. I found another one in the house that plugs in, and
          that was only a little better. I ended up doing the first pin in a
          pretty questionable way: I melted the solder on the iron and then
          touched it to the pin. Eventually I gave up and went and bought a new
          one, and that made it so much easier.
        </p>
        <Photo
          src={solderedBoard}
          alt="Close-up of a small blue circuit board with a row of ten shiny solder joints, held in a metal clip"
          width={1200}
          height={900}
        >
          That big blob on the left is the questionable one.
        </Photo>
        <p>
          I got one sensor working in one pot, and a couple of days later most
          of the rest of the parts showed up, so I sat down on the rug and did
          the other eight in one night.
        </p>
        <Photo
          src={nineSensors}
          alt="A column of black moisture sensors with their cables, lined up on a red patterned rug next to a white breadboard"
          width={900}
          height={1200}
        >
          Before...
        </Photo>
        <Photo
          src={breadboardWires}
          alt="The same breadboard buried under a tangle of red, orange, yellow, green, blue, and white wires"
          width={900}
          height={1200}
        >
          ...and after.
        </Photo>
        <p>
          They all worked! I did have two of them swapped, which I figured out
          when I dipped one in a cup of water and a different pot said it was
          wet. And then the Pi&apos;s WiFi stopped working near the end of the
          night, and that took an hour to debug. :/ But I got it all set up
          eventually, and I put in a little fan too.
        </p>
        <Photo
          src={wiredSeedlings}
          alt="Nine oak seedlings in black pots under a grow light, each with a sensor and colorful wires, and a small fan hanging to the left"
          width={1200}
          height={676}
        >
          All nine hooked up, with the fan on the left.
        </Photo>
        <p>
          So now all nine pots get checked every ten minutes, and you can
          actually <Link to="/programming/oaks">see the readings here</Link>.
          One thing I&apos;ve learned is that the number depends a lot on
          exactly where the sensor is: I took one out and put it back in the
          same pot, and it went from 38% to 69%. So I don&apos;t really trust
          the number itself, but if it&apos;s slowly going down, then that pot
          is drying out.
        </p>
        <p>
          It&apos;s not watering anything yet, so I&apos;m still doing that part
          by hand. But I&apos;ve got the pump hooked up to the first few
          splitters, and four of the nine valves are here.
        </p>
        <Photo
          src={pumpAndTees}
          alt="A small pump connected to a chain of four black T-shaped tube splitters, next to a coil of clear tubing"
          width={1200}
          height={900}
        />
        <Photo
          src={valves}
          alt="Four small metal and white plastic valves lined up on a desk, each with a short piece of clear tube and red and black wires"
          width={1200}
          height={900}
        >
          Four down, five to go.
        </Photo>
        <p>
          Next I have to put it all together and test it with the tubes in a
          bucket before I let it anywhere near the trees. I&apos;ll write
          another one of these when there&apos;s actual water involved!
        </p>
        <hr />
        <p>
          Previously: <Link to="/blog/oaks-3">pt 3, The Shelf and the Rig</Link>
        </p>
      </div>
    </article>
  </div>
);

export default Oaks4;
