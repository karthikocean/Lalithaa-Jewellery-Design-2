import React, { useEffect, useState } from 'react';
import { getTransparentCutoutUrl } from '../../utils/tryOnCutout';

interface CutoutImgProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  /** Strip pure-black or solid ivory studio backdrop automatically */
  removeBackdrop?: boolean;
  stripVelvet?: boolean;
}

export const CutoutImg: React.FC<CutoutImgProps> = ({
  src,
  removeBackdrop = false,
  stripVelvet = false,
  alt,
  ...rest
}) => {
  const [resolvedSrc, setResolvedSrc] = useState(src);

  useEffect(() => {
    setResolvedSrc(src);
    if (!removeBackdrop) return;
    let active = true;
    getTransparentCutoutUrl(src, { stripVelvet }).then((url) => {
      if (active && url) setResolvedSrc(url);
    });
    return () => {
      active = false;
    };
  }, [removeBackdrop, src, stripVelvet]);

  return <img src={resolvedSrc} alt={alt} {...rest} />;
};
