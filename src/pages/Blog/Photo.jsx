import React from 'react';

// A photo in a post: it shrinks to fit the column, and its real size is
// given so the text doesn't jump when it loads.
const Photo = ({ src, alt, width, height, children }) => (
  <figure className="blog__photo">
    <img src={src} alt={alt} width={width} height={height} loading="lazy" />
    {children && <figcaption>{children}</figcaption>}
  </figure>
);

export default Photo;
