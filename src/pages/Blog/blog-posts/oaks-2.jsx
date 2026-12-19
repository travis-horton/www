import React from 'react';
import { Link } from 'react-router-dom';

import Photo from '../Photo';

import firstLeaves from 'url:/src/assets/media/oaks/first-leaves.jpg';
import potsOutside from 'url:/src/assets/media/oaks/pots-outside.jpg';

const Oaks2 = () => (
  <div className="container">
    <article className="content">
      <div className="main">
        <h1 className="blog_title">The Oaks, pt 2: Seven! No, Nine</h1>
        <p>
          The day before Thanksgiving, forty-six days after I planted them, I
          had seven seedlings. Oh my goodness! Seven!
        </p>
        <p>
          A couple of weeks later I took a picture from above, counted again,
          and it was nine. So about half of the acorns made it, even after the
          early drought.
        </p>
        <Photo
          src={firstLeaves}
          alt="A young oak seedling with three shiny, spiky, holly-like leaves in a black pot, with a smaller sprout in the pot behind it"
          width={900}
          height={1200}
        >
          Baby coast live oak leaves look a lot like holly.
        </Photo>
        <p>
          Now, about the watering. These are tall pots that drain out of the
          bottom, and they were living on carpet. So every time they needed
          water, all of them had to go outside. Carry the pots out, water each
          one by hand, let them drain, carry the pots back in. Then do it again
          in a few days, because they dry out fast.
        </p>
        <Photo
          src={potsOutside}
          alt="Looking straight down at eighteen black pots on a concrete slab, about half with green seedlings, next to a green watering can and the toe of a shoe"
          width={900}
          height={1200}
        >
          Watering day. The flags are the different soil mixes.
        </Photo>
        <p>
          It&apos;s honestly a nice little chore. But I like to travel, and
          I&apos;d like to be gone for longer stretches. An oak tree
          doesn&apos;t care about that. It wants a drink every few days for, you
          know, the rest of its life.
        </p>
        <p>
          The normal solution is to ask a friend. But I didn&apos;t really want
          to put somebody else in charge of this. I&apos;m not even sure how
          much water they need, so what would I write on the note? &quot;Put
          your finger in all of these, and use your judgment&quot;? And if one
          died, they&apos;d feel terrible, and it would probably have been my
          fault anyway.
        </p>
        <p>
          There was one more problem: light. It was December, the days were
          short, and the seedlings were stretching out long and skinny toward
          the window.
        </p>
        <p>
          So they needed water, and light, and somebody around who never goes
          anywhere. And I had a Raspberry Pi...
        </p>
        <hr />
        <p>
          Previously: <Link to="/blog/oaks-1">pt 1, Pots of Dirt</Link>
          <br />
          Next: <Link to="/blog/oaks-3">pt 3, Permission to Build</Link>
        </p>
      </div>
    </article>
  </div>
);

export default Oaks2;
