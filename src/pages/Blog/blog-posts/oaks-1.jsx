import React from 'react';
import { Link } from 'react-router-dom';

import Photo from '../Photo';

import potsUnderThePiano from 'url:/src/assets/media/oaks/pots-under-the-piano.jpg';

const Oaks1 = () => (
  <div className="container">
    <article className="content">
      <div className="main">
        <h1 className="blog_title">The Oaks, pt 1: Pots of Dirt</h1>
        <p>
          The acorns came in the mail in early October. About sixteen of them,
          coast live oak (<i>Quercus agrifolia</i>), which is the tree that gave
          me the idea of having a bonsai in the first place.
        </p>
        <p>
          You can buy a bonsai that somebody else has already spent years on. I
          went with acorns. It&apos;ll be ten years or so before this looks like
          anything, so the best time to start was right away.
        </p>
        <p>
          First they go in a bowl of water for a day. The ones that sink are
          good, and the ones that float are probably hollow, or have a weevil
          living in them. Then they wait in the fridge in a damp bag, because an
          acorn that dries out is a dead acorn.
        </p>
        <p>
          An oak sends down one long root before it bothers with anything above
          ground, so the pots are skinny and tall. They got a gritty mix that
          drains fast, and I tried a few different recipes. That&apos;s what the
          flags are for. Each acorn goes in on its side, about an inch down, one
          to a pot. Then you water it, and then you have a lot of pots of dirt.
        </p>
        <Photo
          src={potsUnderThePiano}
          alt="Three rows of tall black pots full of soil, with little red, white, blue, and green flags, sitting on a towel under a red piano"
          width={1200}
          height={900}
        >
          Planting day. They lived under the piano.
        </Photo>
        <p>
          And then nothing happens, for a long time. What I&apos;d read said one
          to three months before you see a shoot. The root is busy down there
          the whole time (supposedly!), but you can&apos;t dig one up to check,
          because the new root snaps. So there&apos;s no way to tell a pot
          that&apos;s doing great from a pot with a dead acorn in it. They look
          exactly the same. They look like dirt.
        </p>
        <p>
          Which made the watering kind of nerve-wracking. Too much and the acorn
          rots. Too little and it dries out. The official technique is to stick
          your finger in and water when the top inch is dry, every few days.
          Less than a week in, I checked on them and was pretty sure I&apos;d
          already let them get too dry. Turns out they dry out faster than every
          three days. Had I just killed all of them? No idea! Ask me in two
          months.
        </p>
        <p>So I watered the dirt, and I waited.</p>
        <hr />
        <p>
          Next: <Link to="/blog/oaks-2">pt 2, Seven! No, Nine</Link>
        </p>
      </div>
    </article>
  </div>
);

export default Oaks1;
