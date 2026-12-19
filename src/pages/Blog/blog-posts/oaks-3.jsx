import React from 'react';
import { Link } from 'react-router-dom';

import Photo from '../Photo';

import rigParts from 'url:/src/assets/media/oaks/rig-parts.jpg';
import shelfAndLight from 'url:/src/assets/media/oaks/shelf-and-light.jpg';

const Oaks3 = () => (
  <div className="container">
    <article className="content">
      <div className="main">
        <h1 className="blog_title">The Oaks, pt 3: Permission to Build</h1>
        <p>Here&apos;s the full parts list for an automatic oak waterer:</p>
        <ol>
          <li>permission from my wife</li>
          <li>a wire shelf</li>
          <li>a grow light</li>
          <li>a Raspberry Pi</li>
          <li>one pump</li>
          <li>nine tiny electric valves</li>
          <li>nine soil moisture sensors</li>
          <li>a whole lot of tubing</li>
        </ol>
        <p>
          The rest of the list is useless without number 1. Luckily, &quot;I
          would like to put a pump, a tub of water, and some electronics inside
          our house, for the trees&quot; is apparently a thing you can say to
          the right person. :)
        </p>
        <p>
          The shelf and the light came first, since the seedlings needed light
          more than anything. I put the shelf together, hung the lamp, moved
          everybody in, and then did a little string art to keep the pots from
          tipping over. They looked so happy!
        </p>
        <Photo
          src={shelfAndLight}
          alt="A wire shelf with a bright grow light hanging over rows of tall black pots with green seedlings, and a clear plastic tub underneath"
          width={900}
          height={1200}
        >
          The new place.
        </Photo>
        <p>
          You can buy a watering kit with a timer, and I looked at a few. But a
          timer waters on schedule whether or not the pot is dry, and my pots
          have different soil mixes, so they don&apos;t dry out at the same
          speed. I wanted something that checks each pot and waters only the
          thirsty ones.
        </p>
        <p>
          So the plan is one pump feeding one tube that splits into nine lines,
          with a little valve on each line. Every pot gets a moisture sensor.
          The Pi reads the sensors, and when a pot is too dry it opens that
          valve, runs the pump for a few seconds, and closes it again. The extra
          water drains through the pots into the tub underneath, which is also
          where the pump gets its water. Round and round.
        </p>
        <Photo
          src={rigParts}
          alt="Parts laid out on a desk: a moisture sensor, a small blue circuit board, a big blue relay board, a Raspberry Pi, a valve, a black T-shaped tube splitter, a coil of clear tubing, and a pump"
          width={1200}
          height={900}
        >
          One of everything. (The gray thing in the corner is a game controller.
          It isn&apos;t part of the plan.)
        </Photo>
        <p>
          The Pi is named <i>kasi</i>, which is toki pona for &quot;plant&quot;.
        </p>
        <p>
          Claude wrote the software, with me making the decisions, and most of
          it is about what happens when things go wrong. A pump, a tub of water,
          and a wood floor is a combination that deserves some paranoia. Only
          one valve can be open at a time. The pump can&apos;t run unless a
          valve is open. Every pot has a daily limit. If anything crashes, the
          pump goes off first and then the valves close. And until I tell it
          otherwise, it only writes down what it <i>would</i> have done, without
          touching any water.
        </p>
        <p>
          It had a whole simulated week of watering pretend plants before it met
          a real one. Then I had to actually wire the thing up.
        </p>
        <hr />
        <p>
          Previously: <Link to="/blog/oaks-2">pt 2, Seven! No, Nine</Link>
          <br />
          Next: <Link to="/blog/oaks-4">pt 4, Nine Sensors</Link>
        </p>
      </div>
    </article>
  </div>
);

export default Oaks3;
