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
          The acorns came in the mail at the beginning of October: about 16 of
          them, coast live oak (<i>Quercus agrifolia</i>). I had been looking at
          a different kind of oak that would handle the Boise winters better,
          but the coast live oak is the tree that got me excited about having a
          bonsai in the first place, so I went with that one.
        </p>
        <p>
          You can buy a bonsai that someone else has already put the years into,
          but I wanted to start from the very beginning. It&apos;ll probably be
          ten years before it looks like much of anything, so I figured I&apos;d
          better get going.
        </p>
        <p>
          I soaked them in water for a day (the ones that float are usually
          hollow, or have a weevil in them), put them in the fridge in a damp
          bag cause they can&apos;t dry out, and ordered a couple of the things
          I needed. Then I went to Zamzows to pick up the rest, and I was ready
          to go! Woohoo!
        </p>
        <p>
          The planting itself was pretty easy. Oaks send down one long root
          before they do anything above ground, so the pots are the skinny, tall
          kind. I tried a few different soil mixes, all of them pretty gritty so
          they&apos;d drain well, and put in little flags so I&apos;d know which
          was which. Then one acorn per pot, on its side, about an inch down,
          and a good watering.
        </p>
        <Photo
          src={potsUnderThePiano}
          alt="Three rows of tall black pots full of soil, with little red, white, blue, and green flags, sitting on a towel under a red piano"
          width={1200}
          height={900}
        >
          Planting day. They live under the piano for now.
        </Photo>
        <p>
          And then you wait. What I&apos;d read said anywhere from one to three
          months before anything shows up, so patience is key. The root is
          supposed to be growing down there that whole time, but you can&apos;t
          dig one up to check on it because the root breaks really easily. So I
          have a bunch of pots of dirt, and no way to know if anything is
          actually happening in any of them.
        </p>
        <p>
          The part I&apos;m really unsure about is the water: too much and the
          acorns rot, too little and they dry out. I&apos;m supposed to stick a
          finger in every few days and water them if the top inch is dry. Well,
          I checked on them six days in and I think I had already let them get
          too dry; they dry out faster than every three days, it turns out. So I
          may have killed all of them in the first week, but I won&apos;t find
          that out for another couple of months. Ah well. I watered them, and
          I&apos;ll have to be more consistent about it.
        </p>
        <p>We&apos;ll see!</p>
        <hr />
        <p>
          Next: <Link to="/blog/oaks-2">pt 2, Seven Seedlings!</Link>
        </p>
      </div>
    </article>
  </div>
);

export default Oaks1;
