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
        <p>
          The first step in building an automated watering system in your house
          is talking it over with your wife. It&apos;s a fair thing to have to
          ask about: I wanted to put a big wire shelf, a very bright light, a
          pump, a tub of water, and a bunch of wires inside the house, all for
          some trees that are about four inches tall. We had a pretty civil
          conversation about it (no convincing needed), and I got the OK, so on
          to the shopping. :)
        </p>
        <p>
          Also, I took a picture of the seedlings from above and counted again,
          and there are actually nine of them! So about half of the acorns made
          it, which I&apos;m really happy with.
        </p>
        <p>
          The shelf and the grow light came first, cause the seedlings were
          getting tall and skinny and leaning toward the window. I built the
          shelf, hung the lamp, and put the seedlings in there, and they looked
          so happy! Hehe. Then I made a little string art around the pots to
          hold them in the shelf more solidly.
        </p>
        <Photo
          src={shelfAndLight}
          alt="A wire shelf with a bright grow light hanging over rows of tall black pots with green seedlings, and a clear plastic tub underneath"
          width={900}
          height={1200}
        >
          The new setup.
        </Photo>
        <p>
          For the watering, I did look at the kits you can just buy.
          They&apos;re mostly on a timer, though, and since my pots have
          different soil mixes I assume they&apos;ll dry out at different
          speeds. I wanted something that would check each pot and only water
          the ones that need it (and honestly, I also just wanted to build the
          Raspberry Pi version).
        </p>
        <p>
          So here&apos;s the plan: there&apos;s one pump, and it pumps into one
          tube that gets split into nine lines, one per tree, and each line has
          its own little electric valve. Each pot also has a moisture sensor in
          it. The Pi checks the sensors, and if a pot is too dry it opens that
          pot&apos;s valve, runs the pump for a few seconds, and closes it back
          up. Whatever drains out the bottom goes into the tub underneath, and
          that&apos;s where the pump gets its water, so it just goes around and
          around.
        </p>
        <Photo
          src={rigParts}
          alt="Parts laid out on a desk: a moisture sensor, a small blue circuit board, a big blue relay board, a Raspberry Pi, a valve, a black T-shaped tube splitter, a coil of clear tubing, and a pump"
          width={1200}
          height={900}
        >
          One of each part (except the game controller in the corner, which is
          unrelated).
        </Photo>
        <p>
          I named the Pi <i>kasi</i>, which means &quot;plant&quot; in{' '}
          <Link to="/learn/toki-pona">toki pona</Link>.
        </p>
        <p>
          I had claude write the software, and we spent most of that time on
          what happens when something goes wrong, because I really don&apos;t
          want to come home to a flooded floor. Only one valve can be open at a
          time, the pump can&apos;t run unless a valve is open, and each pot has
          a maximum amount of water it can get in a day. If the program crashes,
          it turns off the pump and then closes the valves. And for now
          it&apos;s in a practice mode: it writes down when it would have
          watered, but it doesn&apos;t actually do it.
        </p>
        <p>
          Well, that all worked great on pretend plants. Now I have to wire up
          the real ones.
        </p>
        <hr />
        <p>
          Previously: <Link to="/blog/oaks-2">pt 2, Seven Seedlings!</Link>
          <br />
          Next: <Link to="/blog/oaks-4">pt 4, Nine Sensors</Link>
        </p>
      </div>
    </article>
  </div>
);

export default Oaks3;
