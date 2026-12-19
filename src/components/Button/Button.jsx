import React from 'react';
import { useSoundEffects } from '../../utils/soundEffects';

const Button = React.forwardRef((props, ref) => {
  const soundEffects = useSoundEffects();
  
  const handleClick = (e) => {
    soundEffects.ui.click();
    props.onClick?.(e);
  };

  const handleMouseEnter = (e) => {
    soundEffects.ui.hover();
    props.onMouseEnter?.(e);
  };

  return (
    <button
      ref={ref}
      {...props}
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
    >
      {props.children}
    </button>
  );
});

Button.displayName = 'Button';

export default Button;

