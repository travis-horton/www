import React from 'react';
import { Link } from 'react-router-dom';

import Photo from '../Photo';

import firstLeaves from 'url:/src/assets/media/oaks/first-leaves.jpg';
import potsOutside from 'url:/src/assets/media/oaks/pots-outside.jpg';

const Oaks2 = () => (
  <div className="container">
    <article className="content">
      <div className="main">
        <h1 className="blog_title">The Oaks, pt 2: Seven Seedlings!</h1>
        <p>
          The day before Thanksgiving I had seven seedlings! It had been 46 days
          since I planted them, and I was starting from &quot;I may have killed
          all of these&quot;, so I was pretty excited. That&apos;s a little
          under half of the acorns, and I&apos;m holding out hope that a few
          more will come up.
        </p>
        <Photo
          src={firstLeaves}
          alt="A young oak seedling with three shiny, spiky, holly-like leaves in a black pot, with a smaller sprout in the pot behind it"
          width={900}
          height={1200}
        >
          One of the seven.
        </Photo>
        <p>
          They look like little holly plants right now, which I didn&apos;t
          expect, but apparently that&apos;s just what the baby leaves look
          like.
        </p>
        <p>
          So now the watering is a little more serious, because there&apos;s
          actually something to kill. The pots drain out the bottom and they
          live on the carpet in the sunroom, so I have to take all of them
          outside to water them: carry them out, water each one by hand, let
          them drain, and carry them all back in. And then do it again a few
          days later, because (as I learned) they dry out fast.
        </p>
        <Photo
          src={potsOutside}
          alt="Looking straight down at eighteen black pots on a concrete slab, about half with green seedlings, next to a green watering can and the toe of a shoe"
          width={900}
          height={1200}
        >
          Outside for a watering. The flags are for the different soil mixes.
        </Photo>
        <p>
          That&apos;s fine when I&apos;m home, but I&apos;m going to be gone for
          longer stretches, and the trees need water every few days whether
          I&apos;m here or not. I could ask someone to do it, but I don&apos;t
          really want to put anyone else in charge of them. I&apos;m still not
          totally sure how much water they need myself, so I don&apos;t know
          what I&apos;d even tell someone else to do.
        </p>
        <p>
          The other problem is light. The days are getting pretty short, and now
          that the seedlings are up they need a lot of it, so I think I need to
          get a grow light.
        </p>
        <p>
          Anyway, I have a Raspberry Pi, and I&apos;ve started thinking about
          whether it could do the watering for me...
        </p>
        <hr />
        <p>
          Previously: <Link to="/blog/oaks-1">pt 1, Pots of Dirt</Link>
          <br />
          Next: <Link to="/blog/oaks-3">pt 3, The Shelf and the Rig</Link>
        </p>
      </div>
    </article>
  </div>
);

export default Oaks2;
